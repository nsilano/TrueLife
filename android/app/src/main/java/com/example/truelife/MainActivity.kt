package com.example.truelife

import android.annotation.SuppressLint
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.graphics.drawable.LayerDrawable
import android.os.Bundle
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import java.io.File

/** Shows the web game, which is packed inside the app by the packGame build step. */
class MainActivity : ComponentActivity() {
    lateinit var web: WebView
        private set
    lateinit var saves: SaveStore
        private set

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        saves = SaveStore(File(filesDir, "saves"))
        val frame = FrameLayout(this)
        setContentView(frame)
        keepClearOfSystemBars(frame)
        openGame(frame)

        onBackPressedDispatcher.addCallback(this) {
            web.evaluateJavascript("window.androidBack ? androidBack() : false") { handled ->
                if (handled != "true") moveTaskToBack(true)
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled") // The only page it can open is the one inside the app.
    private fun openGame(frame: FrameLayout) {
        val files = WebViewAssetLoader.Builder()
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web = WebView(this)
        web.setBackgroundColor(getColor(R.color.background))
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            textZoom = 100 // popups are laid out to fit without scrolling
        }
        web.addJavascriptInterface(saves, "TrueLifeSaves")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                files.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

            /** Android can stop the page to free memory. Open it again from the last save instead of crashing. */
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                frame.removeView(view)
                view.destroy()
                openGame(frame)
                return true
            }
        }
        frame.addView(web, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        web.loadUrl(GAME_URL)
    }

    /** Pads the game away from the status bar, camera cutout, navigation bar and keyboard, and colors those strips to match. */
    private fun keepClearOfSystemBars(frame: FrameLayout) {
        val strips = LayerDrawable(arrayOf(ColorDrawable(getColor(R.color.stats)), ColorDrawable(getColor(R.color.panel))))
        frame.background = strips
        ViewCompat.setOnApplyWindowInsetsListener(frame) { view, insets ->
            val safe = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime(),
            )
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom)
            strips.setLayerInsetBottom(1, (view.height - safe.top).coerceAtLeast(0))
            WindowInsetsCompat.CONSUMED
        }
    }

    override fun onStop() {
        saves.flush()
        super.onStop()
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }

    companion object {
        const val GAME_URL = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}/game/index.html"
    }
}
