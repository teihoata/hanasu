package nz.marcusball.hanasu.speech;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Log;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** One speech service installed on the phone, asked for Japanese. Used on the main thread only. */
final class PhoneEngine implements Engine {
    private static final String TAG = "HanasuSpeech";
    private final Context context;
    /** Null for whichever the phone itself would pick. */
    private final ComponentName service;
    private SpeechRecognizer recognizer;

    PhoneEngine(Context context, ComponentName service) {
        this.context = context;
        this.service = service;
    }

    @Override
    public String id() {
        return service == null ? "default" : service.flattenToShortString();
    }

    @Override
    public boolean inside() {
        return false;
    }

    @Override
    public void start(Events events) {
        // Only which service and what went wrong are logged, never what was said.
        Log.i(TAG, "Asking " + id());
        try {
            recognizer = service == null ? SpeechRecognizer.createSpeechRecognizer(context) : SpeechRecognizer.createSpeechRecognizer(context, service);
            recognizer.setRecognitionListener(listener(events));
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ja-JP")
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "ja-JP")
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.getPackageName());
            recognizer.startListening(intent);
        } catch (RuntimeException e) {
            // Some phones' services refuse other apps by throwing.
            events.failed("failed", true);
        }
    }

    @Override
    public void stop() {
        try {
            if (recognizer != null) recognizer.stopListening();
        } catch (RuntimeException ignored) {
            // The wait for an answer deals with it.
        }
    }

    @Override
    public void cancel() {
        SpeechRecognizer gone = recognizer;
        recognizer = null;
        if (gone == null) return;
        try {
            gone.setRecognitionListener(null);
            gone.cancel();
            gone.destroy();
        } catch (RuntimeException ignored) {
            // It is being thrown away anyway.
        }
    }

    private static List<String> guesses(Bundle bundle) {
        ArrayList<String> found = bundle == null ? null : bundle.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (found == null) return Collections.emptyList();
        found.removeIf((text) -> text == null || text.isEmpty());
        return found;
    }

    private RecognitionListener listener(Events events) {
        return new RecognitionListener() {
            @Override
            public void onReadyForSpeech(Bundle params) {
                events.ready();
            }

            @Override
            public void onBeginningOfSpeech() {
                events.speech();
            }

            @Override
            public void onPartialResults(Bundle partial) {
                events.partial(guesses(partial));
            }

            @Override
            public void onResults(Bundle results) {
                List<String> found = guesses(results);
                cancel();
                events.result(found);
            }

            @Override
            public void onError(int error) {
                Log.i(TAG, id() + " answered with error " + error);
                cancel();
                if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) events.nothing();
                // A busy service may be fine the next time.
                else events.failed("failed", error != SpeechRecognizer.ERROR_RECOGNIZER_BUSY && error != 10 /* ERROR_TOO_MANY_REQUESTS */);
            }

            @Override
            public void onRmsChanged(float rmsdB) {}

            @Override
            public void onBufferReceived(byte[] buffer) {}

            @Override
            public void onEndOfSpeech() {}

            @Override
            public void onEvent(int eventType, Bundle params) {}
        };
    }
}
