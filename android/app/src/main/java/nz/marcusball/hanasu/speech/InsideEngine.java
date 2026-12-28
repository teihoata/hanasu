package nz.marcusball.hanasu.speech;

import android.annotation.SuppressLint;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Handler;
import android.os.SystemClock;
import java.util.Collections;
import java.util.concurrent.ExecutorService;

/** The microphone read by the app itself, and heard by its own recogniser. */
final class InsideEngine implements Engine {
    static final String ID = "inside";

    private final InsideRecogniser recogniser;
    /** One thread, so a new turn waits for the last one to let go of the microphone. */
    private final ExecutorService worker;
    private final Handler main;
    private final InsideRecogniser.Control control = new InsideRecogniser.Control();

    InsideEngine(InsideRecogniser recogniser, ExecutorService worker, Handler main) {
        this.recogniser = recogniser;
        this.worker = worker;
        this.main = main;
    }

    @Override
    public String id() {
        return ID;
    }

    @Override
    public boolean inside() {
        return true;
    }

    @Override
    public void start(Events events) {
        android.util.Log.i("HanasuSpeech", "Using the app's own recogniser");
        worker.execute(() -> hear(events));
    }

    @Override
    public void stop() {
        control.stop = true;
    }

    @Override
    public void cancel() {
        control.cancelled = true;
    }

    /** A microphone that has given nothing for this long has stopped working. */
    private static final long STALLED_MS = 3000;

    /** Waits for sound without blocking, so stop and cancel are always heard. */
    private int read(AudioRecord microphone, float[] into) {
        long began = SystemClock.elapsedRealtime();
        while (!control.stop && !control.cancelled) {
            int read = microphone.read(into, 0, into.length, AudioRecord.READ_NON_BLOCKING);
            if (read > 0) return read;
            if (read < 0 || SystemClock.elapsedRealtime() - began > STALLED_MS) return -1;
            SystemClock.sleep(10);
        }
        return 0;
    }

    // The plugin asks for the microphone before it gets this far.
    @SuppressLint("MissingPermission")
    private void hear(Events events) {
        if (control.cancelled) return;
        AudioRecord microphone = null;
        try {
            // Asked now, so the learner isn't listened to and then told there was no room. The model
            // itself loads while she talks, or has already (SpeechPlugin.warm).
            if (!recogniser.hasRoom()) throw new InsideRecogniser.LowMemory();
            int size = AudioRecord.getMinBufferSize(InsideRecogniser.RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_FLOAT);
            microphone = new AudioRecord(
                MediaRecorder.AudioSource.VOICE_RECOGNITION,
                InsideRecogniser.RATE,
                AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_FLOAT,
                Math.max(size, InsideRecogniser.RATE * 4)
            );
            if (microphone.getState() == AudioRecord.STATE_INITIALIZED) microphone.startRecording();
            if (microphone.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) {
                main.post(() -> events.failed("no-microphone", false));
                return;
            }
            main.post(events::ready);
            AudioRecord open = microphone;
            float[] sound = recogniser.record((into) -> read(open, into), control);
            microphone.stop();
            if (control.cancelled) return;
            String text = recogniser.transcribe(sound);
            main.post(() -> events.result(text.isEmpty() ? Collections.emptyList() : Collections.singletonList(text)));
        } catch (InsideRecogniser.LowMemory e) {
            main.post(() -> events.failed("memory", false));
        } catch (RuntimeException | UnsatisfiedLinkError e) {
            android.util.Log.e("HanasuSpeech", "The app's recogniser failed", e);
            main.post(() -> events.failed("failed", false));
        } finally {
            if (microphone != null) microphone.release();
        }
    }
}
