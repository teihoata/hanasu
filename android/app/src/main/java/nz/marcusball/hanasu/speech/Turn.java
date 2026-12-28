package nz.marcusball.hanasu.speech;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Hears one answer with whichever engine can: the phone's own speech services first, then the one in
 * the app. A service that fails, can't do Japanese or never answers is changed for the next one there
 * and then, and isn't asked again while the app is running. Plain Java, so it is tested without a phone.
 * Everything here happens on one thread.
 */
final class Turn {
    /** A phone service gets this long to open the microphone. */
    static final long READY_MS = 3000;
    /** And this long to answer once it has been told to stop. */
    static final long ANSWER_MS = 3000;
    /** Quiet after words, which ends the turn. */
    static final long QUIET_MS = 1800;
    static final long LONGEST_MS = 12000;
    /** Time spent on phone services before going straight to the one in the app. */
    static final long PATIENCE_MS = 5000;
    /** The app's own has to load its model the first time, and may be slow on an old phone. */
    static final long INSIDE_MS = 180000;

    interface Clock {
        /** Returns what cancels it. */
        Runnable later(long ms, Runnable task);

        long now();
    }

    interface Out {
        /** Not listening yet. */
        void waiting();

        /** Listening. `again`: something failed after the microphone opened, so say it once more. */
        void ready(boolean again);

        void partial(List<String> guesses);

        /** Told to stop, and working out what was said. */
        void thinking();

        void done(List<String> guesses);

        void error(String code);
    }

    private final List<Engine> engines;
    private final Memory memory;
    private final Clock clock;
    private final Out out;
    private final long began;

    private Engine engine;
    /** Events from an engine that has been replaced are ignored. */
    private int attempt;
    private boolean ready;
    private boolean again;
    private boolean stopping;
    /** The learner tapped stop: nothing else is started after this. */
    private boolean released;
    private boolean over;
    private List<String> partials = Collections.emptyList();
    private String lastError = "failed";
    private Runnable watchdog = () -> {};
    private Runnable quiet = () -> {};

    Turn(List<Engine> engines, Memory memory, Clock clock, Out out) {
        this.engines = new ArrayList<>(engines);
        this.engines.removeIf((e) -> !e.inside() && memory.isBroken(e.id()));
        this.memory = memory;
        this.clock = clock;
        this.out = out;
        this.began = clock.now();
    }

    void start() {
        next();
    }

    /** The learner has let go of the button. */
    void release() {
        if (over) return;
        released = true;
        if (!ready) finish(Collections.emptyList());
        else stop();
    }

    void cancel() {
        if (over) return;
        over = true;
        clear();
        if (engine != null) engine.cancel();
    }

    private void next() {
        if (clock.now() - began > PATIENCE_MS && engines.stream().anyMatch(Engine::inside)) engines.removeIf((e) -> !e.inside());
        if (engines.isEmpty()) {
            over = true;
            out.error(lastError);
            return;
        }
        engine = engines.remove(0);
        ready = false;
        stopping = false;
        partials = Collections.emptyList();
        int mine = ++attempt;
        out.waiting();
        watchdog = clock.later(engine.inside() ? INSIDE_MS : READY_MS, () -> fail("failed", true));
        engine.start(new Engine.Events() {
            private boolean stale() {
                return over || mine != attempt;
            }

            @Override
            public void ready() {
                if (stale() || ready) return;
                ready = true;
                watchdog.run();
                // The app's own stops by itself when the talking does.
                watchdog = clock.later(engine.inside() ? INSIDE_MS : LONGEST_MS, engine.inside() ? () -> fail("failed", true) : Turn.this::stop);
                out.ready(again);
            }

            @Override
            public void speech() {}

            @Override
            public void partial(List<String> guesses) {
                if (stale() || guesses.isEmpty() || guesses.get(0).isEmpty()) return;
                partials = guesses;
                out.partial(guesses);
                if (stopping) return;
                quiet.run();
                quiet = clock.later(QUIET_MS, Turn.this::stop);
            }

            @Override
            public void result(List<String> guesses) {
                if (stale()) return;
                if (guesses.isEmpty()) nothing();
                else if (!engine.inside() && !japanese(guesses)) fail("failed", true);
                else {
                    memory.worked(engine.id());
                    finish(guesses);
                }
            }

            @Override
            public void nothing() {
                if (stale()) return;
                if (engine.inside()) finish(Collections.emptyList());
                // Before it was even listening, or twice running: that is the service, not the learner.
                else if (!ready || memory.missed(engine.id()) >= 2) fail("failed", true);
                else finish(japanese(partials) ? partials : Collections.emptyList());
            }

            @Override
            public void failed(String code, boolean forGood) {
                if (!stale()) fail(code, forGood);
            }
        });
    }

    private void stop() {
        if (over || stopping || !ready) return;
        stopping = true;
        clear();
        out.thinking();
        watchdog = clock.later(engine.inside() ? INSIDE_MS : ANSWER_MS, () -> {
            // Words it showed but never handed over still count; silence from it doesn't.
            if (!partials.isEmpty() && japanese(partials)) {
                engine.cancel();
                finish(partials);
            } else fail("failed", true);
        });
        engine.stop();
    }

    private void fail(String code, boolean forGood) {
        clear();
        engine.cancel();
        lastError = code;
        if (!engine.inside() && forGood) memory.broke(engine.id());
        if (engine.inside()) {
            over = true;
            out.error(code);
        } else if (released) {
            finish(Collections.emptyList());
        } else {
            // Once the microphone was open, what she said is gone.
            if (ready) again = true;
            next();
        }
    }

    private void finish(List<String> guesses) {
        if (over) return;
        over = true;
        clear();
        if (!ready) engine.cancel();
        out.done(guesses);
    }

    private void clear() {
        watchdog.run();
        quiet.run();
    }

    /** Kana, kanji or figures somewhere: a service that has no Japanese answers in Latin letters. */
    static boolean japanese(List<String> guesses) {
        for (String guess : guesses) {
            if (guess.codePoints().anyMatch((c) -> Character.isDigit(c) || isJapanese(c))) return true;
        }
        return false;
    }

    private static boolean isJapanese(int c) {
        Character.UnicodeScript script = Character.UnicodeScript.of(c);
        return script == Character.UnicodeScript.HIRAGANA || script == Character.UnicodeScript.KATAKANA || script == Character.UnicodeScript.HAN;
    }
}
