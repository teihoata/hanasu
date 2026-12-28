package nz.marcusball.hanasu.speech;

import android.Manifest;
import android.content.ComponentCallbacks2;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.speech.RecognitionService;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Speech checking for the web app on Android (src/web/game/voice.ts). `listen` hears one answer and
 * resolves once, with `matches`; `partial` and `state` events come while it does. Which engine hears
 * it is decided in Turn.
 */
@CapacitorPlugin(name = "HanasuSpeech", permissions = @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }))
public class SpeechPlugin extends Plugin implements ComponentCallbacks2 {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final ExecutorService loader = Executors.newSingleThreadExecutor();
    private final Memory memory = new Memory();
    private InsideRecogniser inside;
    private Turn turn;
    private PluginCall current;

    @Override
    public void load() {
        inside = new InsideRecogniser(getContext());
        getContext().registerComponentCallbacks(this);
    }

    /** `engine`: "phone", "inside" or "none", as things stand. */
    @PluginMethod
    public void status(PluginCall call) {
        boolean offline = call.getBoolean("offline", false);
        main.post(() -> {
            String engine = "none";
            if (getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_MICROPHONE)) {
                boolean phone = phones().stream().anyMatch((e) -> !memory.isBroken(e.id()));
                boolean own = InsideRecogniser.included(getContext().getAssets());
                if (phone && !(offline && own)) engine = "phone";
                else if (own) engine = "inside";
            }
            // A screen with a microphone is up, and this is who will hear it.
            if (engine.equals("inside")) warm();
            call.resolve(new JSObject().put("engine", engine));
        });
    }

    @PluginMethod
    public void listen(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) requestPermissionForAlias("microphone", call, "permitted");
        else begin(call);
    }

    @PermissionCallback
    private void permitted(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) call.reject("The microphone is off", "denied");
        else begin(call);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        main.post(() -> {
            if (turn != null) turn.release();
            call.resolve();
        });
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        main.post(() -> {
            drop();
            call.resolve();
        });
    }

    /** Loads the model on its own thread, so the microphone needn't wait for it. */
    private void warm() {
        if (loader.isShutdown()) return;
        loader.execute(() -> {
            try {
                inside.load();
            } catch (InsideRecogniser.LowMemory | RuntimeException | UnsatisfiedLinkError e) {
                // Listening tries again, and says what is wrong.
                android.util.Log.w("HanasuSpeech", "Couldn't load the recogniser yet", e);
            }
        });
    }

    private void drop() {
        if (turn != null) turn.cancel();
        if (current != null) current.resolve(new JSObject().put("matches", new JSArray()));
        turn = null;
        current = null;
    }

    private void begin(PluginCall call) {
        boolean offline = call.getBoolean("offline", false);
        main.post(() -> {
            drop();
            current = call;
            boolean own = InsideRecogniser.included(getContext().getAssets());
            List<Engine> engines = new ArrayList<>();
            // With no connection a phone service would likely fail after she has spoken.
            if (!(offline && own)) engines.addAll(phones());
            if (own) engines.add(new InsideEngine(inside, worker, main));
            // Nothing else to try first: load while she talks.
            if (own && engines.size() == 1) warm();
            turn = new Turn(engines, memory, clock, out(call));
            turn.start();
        });
    }

    /** The phone's chosen service first, then every other one installed. */
    private List<Engine> phones() {
        Context context = getContext();
        List<ComponentName> installed = new ArrayList<>();
        for (ResolveInfo found : context.getPackageManager().queryIntentServices(new Intent(RecognitionService.SERVICE_INTERFACE), 0)) {
            installed.add(new ComponentName(found.serviceInfo.packageName, found.serviceInfo.name));
        }
        ComponentName chosen = null;
        try {
            String setting = Settings.Secure.getString(context.getContentResolver(), "voice_recognition_service");
            if (setting != null) chosen = ComponentName.unflattenFromString(setting);
        } catch (SecurityException ignored) {
            // Newer Androids may keep it to themselves.
        }
        List<Engine> engines = new ArrayList<>();
        if (chosen != null && installed.remove(chosen)) engines.add(new PhoneEngine(context, chosen));
        // The choice can't be read, or points elsewhere: let the phone pick.
        else if (SpeechRecognizer.isRecognitionAvailable(context)) engines.add(new PhoneEngine(context, null));
        for (ComponentName service : installed) engines.add(new PhoneEngine(context, service));
        return engines;
    }

    private final Turn.Clock clock = new Turn.Clock() {
        @Override
        public Runnable later(long ms, Runnable task) {
            main.postDelayed(task, ms);
            return () -> main.removeCallbacks(task);
        }

        @Override
        public long now() {
            return SystemClock.elapsedRealtime();
        }
    };

    private Turn.Out out(PluginCall call) {
        return new Turn.Out() {
            @Override
            public void waiting() {
                state("wait");
            }

            @Override
            public void ready(boolean again) {
                state(again ? "again" : "ready");
            }

            @Override
            public void thinking() {
                state("thinking");
            }

            @Override
            public void partial(List<String> guesses) {
                notifyListeners("partial", new JSObject().put("matches", new JSArray(guesses)));
            }

            @Override
            public void done(List<String> guesses) {
                over();
                call.resolve(new JSObject().put("matches", new JSArray(guesses)));
            }

            @Override
            public void error(String code) {
                over();
                call.reject("Speech checking failed", code);
            }

            private void state(String state) {
                notifyListeners("state", new JSObject().put("state", state));
            }

            private void over() {
                turn = null;
                current = null;
            }
        };
    }

    @Override
    protected void handleOnPause() {
        main.post(this::drop);
    }

    @Override
    protected void handleOnDestroy() {
        getContext().unregisterComponentCallbacks(this);
        loader.execute(inside::release);
        loader.shutdown();
        worker.shutdown();
    }

    /** The model is large: it goes when the phone wants memory back and the app isn't on screen. */
    @Override
    public void onTrimMemory(int level) {
        if (level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND && !loader.isShutdown()) loader.execute(inside::release);
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {}

    @Override
    public void onLowMemory() {}
}
