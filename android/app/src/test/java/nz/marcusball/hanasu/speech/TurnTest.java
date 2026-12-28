package nz.marcusball.hanasu.speech;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import org.junit.Test;

/** The phones there are: none with a service, one that fails, one that works, one with no Japanese. */
public class TurnTest {
    private static final class Time implements Turn.Clock {
        long now;
        private final List<Object[]> waiting = new ArrayList<>();

        @Override
        public Runnable later(long ms, Runnable task) {
            Object[] entry = { now + ms, task };
            waiting.add(entry);
            return () -> waiting.remove(entry);
        }

        @Override
        public long now() {
            return now;
        }

        void pass(long ms) {
            long end = now + ms;
            while (true) {
                Object[] next = null;
                for (Object[] entry : waiting) {
                    if ((long) entry[0] <= end && (next == null || (long) entry[0] < (long) next[0])) next = entry;
                }
                if (next == null) break;
                waiting.remove(next);
                now = (long) next[0];
                ((Runnable) next[1]).run();
            }
            now = end;
        }
    }

    private static final class Fake implements Engine {
        final String id;
        final boolean inside;
        Events events;
        int started;
        boolean stopped;
        boolean cancelled;

        Fake(String id, boolean inside) {
            this.id = id;
            this.inside = inside;
        }

        @Override
        public String id() {
            return id;
        }

        @Override
        public boolean inside() {
            return inside;
        }

        @Override
        public void start(Events events) {
            this.events = events;
            started++;
        }

        @Override
        public void stop() {
            stopped = true;
        }

        @Override
        public void cancel() {
            cancelled = true;
        }
    }

    private static final class Screen implements Turn.Out {
        final List<String> said = new ArrayList<>();
        List<String> heard;
        String error;

        @Override
        public void waiting() {
            said.add("wait");
        }

        @Override
        public void ready(boolean again) {
            said.add(again ? "again" : "ready");
        }

        @Override
        public void partial(List<String> guesses) {}

        @Override
        public void thinking() {}

        @Override
        public void done(List<String> guesses) {
            heard = guesses;
        }

        @Override
        public void error(String code) {
            error = code;
        }
    }

    private final Time time = new Time();
    private final Memory memory = new Memory();
    private final Screen screen = new Screen();
    private final Fake phone = new Fake("oppo", false);
    private final Fake google = new Fake("google", false);
    private final Fake app = new Fake("inside", true);

    private Turn start(Engine... engines) {
        Turn turn = new Turn(Arrays.asList(engines), memory, time, screen);
        turn.start();
        return turn;
    }

    private static List<String> words(String... words) {
        return Arrays.asList(words);
    }

    private void appHears(String text) {
        app.events.ready();
        app.events.result(words(text));
        assertEquals(words(text), screen.heard);
    }

    @Test
    public void aPhoneWithNoServiceUsesTheApps() {
        start(app);
        appHears("お願いします");
    }

    @Test
    public void aServiceThatWorksIsUsed() {
        start(phone, app);
        phone.events.ready();
        phone.events.result(words("お願いします"));
        assertEquals(words("お願いします"), screen.heard);
        assertEquals(0, app.started);
    }

    @Test
    public void oneThatFailsAtOnceCostsNothingAndIsNotAskedAgain() {
        start(phone, app);
        phone.events.failed("failed", true);
        appHears("はい");
        assertEquals(words("wait", "wait", "ready"), screen.said);

        start(phone, app);
        assertEquals(1, phone.started);
    }

    @Test
    public void theNextServiceIsTriedBeforeTheApps() {
        start(phone, google, app);
        phone.events.failed("failed", true);
        google.events.ready();
        google.events.result(words("はい"));
        assertEquals(words("はい"), screen.heard);
    }

    @Test
    public void oneThatFailsAfterSheSpokeAsksForItOnceMore() {
        start(phone, app);
        phone.events.ready();
        phone.events.speech();
        phone.events.failed("failed", true);
        appHears("はい");
        assertEquals(words("wait", "ready", "wait", "again"), screen.said);
    }

    @Test
    public void oneThatNeverAnswersIsGivenUpOn() {
        start(phone, app);
        time.pass(Turn.READY_MS);
        assertTrue(phone.cancelled);
        appHears("はい");
    }

    @Test
    public void oneThatListensAndThenSaysNothingAtAllIsGivenUpOn() {
        start(phone, app);
        phone.events.ready();
        time.pass(Turn.LONGEST_MS);
        assertTrue(phone.stopped);
        time.pass(Turn.ANSWER_MS);
        appHears("はい");
        assertTrue(memory.isBroken("oppo"));
    }

    @Test
    public void severalThatNeverAnswerDoNotMakeHerWaitForAll() {
        Fake third = new Fake("third", false);
        start(phone, google, third, app);
        time.pass(Turn.READY_MS * 2);
        assertEquals(0, third.started);
        assertEquals(1, app.started);
    }

    @Test
    public void oneWithNoJapaneseIsGivenUpOn() {
        start(phone, app);
        phone.events.ready();
        phone.events.result(words("onegai shimasu"));
        assertTrue(memory.isBroken("oppo"));
        appHears("お願いします");
    }

    @Test
    public void matchingNothingOnceIsHersAndTwiceIsTheServices() {
        start(phone, app);
        phone.events.ready();
        phone.events.nothing();
        assertEquals(Collections.emptyList(), screen.heard);
        assertEquals(0, app.started);

        screen.heard = null;
        start(phone, app);
        phone.events.ready();
        phone.events.nothing();
        appHears("はい");
    }

    @Test
    public void lettingGoBeforeItIsListeningHearsNothing() {
        Turn turn = start(phone, app);
        turn.release();
        assertEquals(Collections.emptyList(), screen.heard);
        assertTrue(phone.cancelled);
    }

    @Test
    public void nothingElseStartsAfterSheTapsStop() {
        Turn turn = start(phone, app);
        phone.events.ready();
        turn.release();
        phone.events.failed("failed", true);
        assertEquals(Collections.emptyList(), screen.heard);
        assertEquals(0, app.started);
    }

    @Test
    public void quietAfterWordsEndsTheTurn() {
        start(phone, app);
        phone.events.ready();
        phone.events.partial(words("はい"));
        time.pass(Turn.QUIET_MS);
        assertTrue(phone.stopped);
        time.pass(Turn.ANSWER_MS);
        assertEquals(words("はい"), screen.heard);
    }

    @Test
    public void whatTheAppsOwnCantDoIsReported() {
        start(app);
        app.events.failed("memory", false);
        assertEquals("memory", screen.error);
    }

    @Test
    public void eventsFromAServiceGivenUpOnAreIgnored() {
        start(phone, app);
        time.pass(Turn.READY_MS);
        phone.events.result(words("いいえ"));
        appHears("はい");
    }
}
