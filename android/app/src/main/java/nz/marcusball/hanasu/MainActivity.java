package nz.marcusball.hanasu;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import nz.marcusball.hanasu.speech.SpeechPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SpeechPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
