package nz.marcusball.hanasu.speech;

import android.app.ActivityManager;
import android.content.Context;
import android.content.res.AssetManager;
import com.k2fsa.sherpa.onnx.FeatureConfig;
import com.k2fsa.sherpa.onnx.OfflineModelConfig;
import com.k2fsa.sherpa.onnx.OfflineRecognizer;
import com.k2fsa.sherpa.onnx.OfflineRecognizerConfig;
import com.k2fsa.sherpa.onnx.OfflineStream;
import com.k2fsa.sherpa.onnx.OfflineTransducerModelConfig;
import com.k2fsa.sherpa.onnx.SileroVadModelConfig;
import com.k2fsa.sherpa.onnx.Vad;
import com.k2fsa.sherpa.onnx.VadModelConfig;
import java.io.IOException;
import java.util.Arrays;

/**
 * The recogniser that comes with the app: ReazonSpeech (Apache 2.0) run by sherpa-onnx, with Silero
 * to tell talking from noise. The model is in the app's assets, fetched when the app is built
 * (speech-model.gradle). It is loaded when first needed and takes a few hundred megabytes of memory.
 * Its methods may be slow, so they are kept off the main thread.
 */
final class InsideRecogniser {
    static final int RATE = 16000;
    private static final String FOLDER = "speech/";
    /** Loading with less than this free risks the app being killed. */
    private static final long NEEDED_BYTES = 450L * 1024 * 1024;
    private static final int WINDOW = 512;
    private static final float QUIETEST = 0.05f;

    /** Where the sound comes from: the microphone, or a file when it is being measured. */
    interface Source {
        /** Returns how many samples were put in, or a negative number when there are no more. */
        int read(float[] into);
    }

    /** What the person holding the phone has asked for, from another thread. */
    static final class Control {
        volatile boolean stop;
        volatile boolean cancelled;
    }

    static final class LowMemory extends Exception {}

    private final Context context;
    private OfflineRecognizer recognizer;

    InsideRecogniser(Context context) {
        this.context = context.getApplicationContext();
    }

    /** False for a build that was made without the model. */
    static boolean included(AssetManager assets) {
        try {
            String[] files = assets.list("speech");
            return files != null && Arrays.asList(files).contains("encoder.onnx");
        } catch (IOException e) {
            return false;
        }
    }

    private volatile boolean loaded;

    /** Whether the model is in memory, or there is room to put it there. Quick, unlike loading it. */
    boolean hasRoom() {
        if (loaded) return true;
        ActivityManager.MemoryInfo memory = new ActivityManager.MemoryInfo();
        context.getSystemService(ActivityManager.class).getMemoryInfo(memory);
        return !memory.lowMemory && memory.availMem >= NEEDED_BYTES;
    }

    synchronized void load() throws LowMemory {
        if (recognizer != null) return;
        if (!hasRoom()) throw new LowMemory();

        OfflineTransducerModelConfig transducer = new OfflineTransducerModelConfig();
        transducer.setEncoder(FOLDER + "encoder.onnx");
        transducer.setDecoder(FOLDER + "decoder.onnx");
        transducer.setJoiner(FOLDER + "joiner.onnx");
        OfflineModelConfig model = new OfflineModelConfig();
        model.setTransducer(transducer);
        model.setTokens(FOLDER + "tokens.txt");
        model.setNumThreads(Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors() / 2)));
        FeatureConfig features = new FeatureConfig();
        features.setSampleRate(RATE);
        OfflineRecognizerConfig config = new OfflineRecognizerConfig();
        config.setFeatConfig(features);
        config.setModelConfig(model);
        try {
            recognizer = new OfflineRecognizer(context.getAssets(), config);
            loaded = true;
        } catch (OutOfMemoryError e) {
            throw new LowMemory();
        }
    }

    synchronized void release() {
        if (recognizer != null) recognizer.release();
        recognizer = null;
        loaded = false;
    }

    private Vad vad() {
        SileroVadModelConfig silero = new SileroVadModelConfig();
        silero.setModel(FOLDER + "silero_vad.onnx");
        silero.setThreshold(0.5f);
        silero.setMinSilenceDuration(0.25f);
        silero.setMaxSpeechDuration(20f);
        VadModelConfig config = new VadModelConfig();
        config.setSileroVadModelConfig(silero);
        config.setSampleRate(RATE);
        config.setNumThreads(1);
        return new Vad(context.getAssets(), config);
    }

    /**
     * Takes one answer from the source: until a second and a half of quiet after talking, `stop`, or
     * twelve seconds. Returns the part with the talking in it, or nothing if nobody talked.
     */
    float[] record(Source source, Control control) {
        Vad vad = vad();
        try {
            float[] all = new float[RATE * (int) (Turn.LONGEST_MS / 1000)];
            float[] window = new float[WINDOW];
            int length = 0;
            int held = 0;
            int first = -1;
            int last = 0;
            // Phone microphones are often quiet, and the detector misses quiet talking, so it is given a
            // copy turned up: by ten times at the most, or a silent room would sound like something.
            float loudest = QUIETEST;
            while (!control.stop && !control.cancelled && length < all.length) {
                float[] chunk = new float[WINDOW - held];
                int read = source.read(chunk);
                if (read < 0) break;
                System.arraycopy(chunk, 0, window, held, read);
                held += read;
                int keep = Math.min(read, all.length - length);
                System.arraycopy(chunk, 0, all, length, keep);
                length += keep;
                if (held < WINDOW) continue;
                held = 0;
                loudest = Math.max(loudest * 0.995f, QUIETEST);
                for (float sample : window) loudest = Math.max(loudest, Math.abs(sample));
                float[] louder = new float[WINDOW];
                for (int i = 0; i < WINDOW; i++) louder[i] = window[i] * (0.5f / loudest);
                vad.acceptWaveform(louder);
                if (vad.isSpeechDetected()) {
                    if (first < 0) first = length;
                    last = length;
                }
                while (!vad.empty()) vad.pop();
                if (first >= 0 && length - last > RATE * 3 / 2) break;
            }
            if (first < 0 || control.cancelled) return new float[0];
            // Talking is noticed a moment after it starts.
            return Arrays.copyOfRange(all, Math.max(0, first - RATE / 2), Math.min(length, last + RATE / 2));
        } finally {
            vad.release();
        }
    }

    /** What was said, or an empty string. */
    synchronized String transcribe(float[] sound) throws LowMemory {
        if (sound.length == 0) return "";
        load();
        // It expects a little quiet on both sides of a phrase.
        float[] padded = new float[sound.length + RATE * 3 / 5];
        System.arraycopy(sound, 0, padded, RATE * 3 / 10, sound.length);
        OfflineStream stream = recognizer.createStream();
        try {
            stream.acceptWaveform(padded, RATE);
            recognizer.decode(stream);
            return recognizer.getResult(stream).getText().trim();
        } finally {
            stream.release();
        }
    }
}
