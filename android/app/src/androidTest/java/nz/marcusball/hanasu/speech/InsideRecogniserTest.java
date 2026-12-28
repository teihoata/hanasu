package nz.marcusball.hanasu.speech;

import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.content.res.AssetManager;
import android.os.Bundle;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.DataInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Arrays;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Plays recordings into the app's recogniser the way the microphone would, and prints what it heard
 * and how long it took, as `HEARD<tab>file<tab>milliseconds<tab>text` lines for scripts/speech/score.ts.
 * Make the recordings first: npx tsx scripts/speech/sample.ts android/app/src/androidTest/assets/lines
 */
@RunWith(AndroidJUnit4.class)
public class InsideRecogniserTest {
    @Test
    public void hearsTheRecordings() throws Exception {
        Context app = InstrumentationRegistry.getInstrumentation().getTargetContext();
        AssetManager files = InstrumentationRegistry.getInstrumentation().getContext().getAssets();
        String[] names = files.list("lines");
        assertTrue("No recordings: see the comment above", names != null && names.length > 1);
        InsideRecogniser recogniser = new InsideRecogniser(app);
        long began = System.nanoTime();
        recogniser.load();
        report("LOADED\t" + (System.nanoTime() - began) / 1_000_000);
        Arrays.sort(names);
        for (String name : names) {
            if (!name.endsWith(".wav")) continue;
            float[] sound = read(files.open("lines/" + name));
            float[] talking = recogniser.record(source(sound), new InsideRecogniser.Control());
            long start = System.nanoTime();
            String text = recogniser.transcribe(talking);
            report("HEARD\t" + name.replace(".wav", "") + "\t" + (System.nanoTime() - start) / 1_000_000 + "\t" + text);
            // The same, said a tenth as loud.
            for (int i = 0; i < sound.length; i++) sound[i] /= 10;
            report("QUIET\t" + name.replace(".wav", "") + "\t" + recogniser.transcribe(recogniser.record(source(sound), new InsideRecogniser.Control())));
        }
        // Silence and hiss are not words.
        float[] quiet = new float[InsideRecogniser.RATE * 3];
        report("SILENCE\t" + recogniser.transcribe(recogniser.record(source(quiet), new InsideRecogniser.Control())));
        java.util.Random random = new java.util.Random(1);
        for (int i = 0; i < quiet.length; i++) quiet[i] = (float) random.nextGaussian() * 0.05f;
        report("HISS\t" + recogniser.transcribe(recogniser.record(source(quiet), new InsideRecogniser.Control())));
    }

    private static void report(String line) {
        Bundle status = new Bundle();
        status.putString("stream", line + "\n");
        InstrumentationRegistry.getInstrumentation().sendStatus(0, status);
    }

    /** With a second of quiet before and after, as there is round somebody talking. */
    private static InsideRecogniser.Source source(float[] sound) {
        float[] whole = new float[sound.length + InsideRecogniser.RATE * 3];
        System.arraycopy(sound, 0, whole, InsideRecogniser.RATE, sound.length);
        int[] at = { 0 };
        return (into) -> {
            if (at[0] >= whole.length) return -1;
            int count = Math.min(into.length, whole.length - at[0]);
            System.arraycopy(whole, at[0], into, 0, count);
            at[0] += count;
            return count;
        };
    }

    /** 16-bit mono WAV at 16 kHz, as sample.ts writes it. */
    private static float[] read(InputStream file) throws IOException {
        try (DataInputStream in = new DataInputStream(file)) {
            byte[] header = new byte[12];
            in.readFully(header);
            while (true) {
                byte[] chunk = new byte[8];
                in.readFully(chunk);
                int size = ByteBuffer.wrap(chunk, 4, 4).order(ByteOrder.LITTLE_ENDIAN).getInt();
                byte[] body = new byte[size + (size & 1)];
                in.readFully(body);
                if (!new String(chunk, 0, 4).equals("data")) continue;
                ByteBuffer samples = ByteBuffer.wrap(body, 0, size).order(ByteOrder.LITTLE_ENDIAN);
                float[] sound = new float[size / 2];
                for (int i = 0; i < sound.length; i++) sound[i] = samples.getShort() / 32768f;
                return sound;
            }
        }
    }
}
