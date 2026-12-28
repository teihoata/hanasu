package nz.marcusball.hanasu.speech;

import java.util.List;

/** One thing that can hear one answer: a speech service on the phone, or the recogniser in the app. */
interface Engine {
    /** Says which one it is, so that one that failed is left alone. */
    String id();

    /** True for the recogniser that comes with the app. */
    boolean inside();

    void start(Events events);

    /** The learner has finished: hand over what was heard. */
    void stop();

    /** Throw it away. Nothing is reported after this. */
    void cancel();

    interface Events {
        /** The microphone is open. */
        void ready();

        /** Somebody is talking. */
        void speech();

        void partial(List<String> guesses);

        /** Best first. */
        void result(List<String> guesses);

        /** It listened and matched nothing, or heard nothing. */
        void nothing();

        /** It can't do this. `code` is what the app is told if nothing else can either. */
        void failed(String code, boolean forGood);
    }
}
