package xyz.chatboxapp.chatbox;

import android.os.Bundle;
import android.util.Log;
import android.webkit.WebView;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebViewClient;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    
    private static final String TAG = "ChatboxDebug";
    
    @Override
    public void onCreate(Bundle savedInstanceState) {
        Log.d(TAG, "=== STEP 1: MainActivity onCreate START ===");
        Toast.makeText(this, "Step 1: onCreate", Toast.LENGTH_SHORT).show();
        
        try {
            Log.d(TAG, "STEP 2: Registering Capacitor plugins...");
            
            // 注册所有 Capacitor 插件
            registerPlugin(com.capacitorjs.plugins.app.AppPlugin.class);
            Log.d(TAG, "  - AppPlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.browser.BrowserPlugin.class);
            Log.d(TAG, "  - BrowserPlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.device.DevicePlugin.class);
            Log.d(TAG, "  - DevicePlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.filesystem.FilesystemPlugin.class);
            Log.d(TAG, "  - FilesystemPlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.keyboard.KeyboardPlugin.class);
            Log.d(TAG, "  - KeyboardPlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.share.SharePlugin.class);
            Log.d(TAG, "  - SharePlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.splashscreen.SplashScreenPlugin.class);
            Log.d(TAG, "  - SplashScreenPlugin registered");
            
            registerPlugin(com.capacitorjs.plugins.toast.ToastPlugin.class);
            Log.d(TAG, "  - ToastPlugin registered");
            
            registerPlugin(com.capacitor.community.sqlite.SQLitePlugin.class);
            Log.d(TAG, "  - SQLitePlugin registered");
            
            Log.d(TAG, "STEP 3: All plugins registered, calling super.onCreate()");
            
        } catch (Exception e) {
            Log.e(TAG, "ERROR in plugin registration: " + e.getMessage(), e);
            Toast.makeText(this, "ERROR: Plugin registration failed - " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
        
        try {
            super.onCreate(savedInstanceState);
            Log.d(TAG, "STEP 4: super.onCreate() completed");
        } catch (Exception e) {
            Log.e(TAG, "ERROR in super.onCreate: " + e.getMessage(), e);
            Toast.makeText(this, "ERROR: super.onCreate failed - " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
        
        Log.d(TAG, "=== STEP 5: MainActivity onCreate END ===");
    }
    
    @Override
    public void onStart() {
        Log.d(TAG, "STEP 6: onStart");
        super.onStart();
        Log.d(TAG, "STEP 7: onStart completed");
    }
    
    @Override
    public void onResume() {
        Log.d(TAG, "STEP 8: onResume");
        super.onResume();
        Log.d(TAG, "STEP 9: onResume completed");
    }
    
    @Override
    public void onPageLoaded(WebView webView) {
        Log.d(TAG, "=== STEP 10: onPageLoaded - WebView page loaded successfully ===");
        Toast.makeText(this, "Step 10: Page Loaded", Toast.LENGTH_SHORT).show();
        super.onPageLoaded(webView);
    }
    
    @Override
    public void onPageError(WebView webView, int errorCode, String description, String failingUrl) {
        Log.e(TAG, "=== PAGE ERROR ===");
        Log.e(TAG, "  Error Code: " + errorCode);
        Log.e(TAG, "  Description: " + description);
        Log.e(TAG, "  URL: " + failingUrl);
        Toast.makeText(this, "Page Error: " + description, Toast.LENGTH_LONG).show();
        super.onPageError(webView, errorCode, description, failingUrl);
    }
    
    @Override
    protected void onPostCreate(Bundle savedInstanceState) {
        Log.d(TAG, "STEP 11: onPostCreate");
        super.onPostCreate(savedInstanceState);
        Log.d(TAG, "STEP 12: onPostCreate completed");
    }
}
