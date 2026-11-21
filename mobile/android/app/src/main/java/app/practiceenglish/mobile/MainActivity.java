package app.practiceenglish.mobile;

import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WebView webView = getBridge().getWebView();
        if (webView == null) {
            return;
        }

        // Đảm bảo HttpOnly Refresh Cookie hoạt động ổn định trong WebView.
        // Quyền Microphone (RECORD_AUDIO) đã được BridgeWebChromeClient của Capacitor 7 xử lý sẵn.
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);
    }
}
