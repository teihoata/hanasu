package nz.marcusball.hanasu.speech;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Which phone services have let the learner down since the app started. */
final class Memory {
    private final Set<String> broken = new HashSet<>();
    private final Map<String, Integer> misses = new HashMap<>();

    boolean isBroken(String id) {
        return broken.contains(id);
    }

    void broke(String id) {
        broken.add(id);
    }

    /** Returns how many times running it has matched nothing. */
    int missed(String id) {
        return misses.merge(id, 1, Integer::sum);
    }

    void worked(String id) {
        misses.remove(id);
    }
}
