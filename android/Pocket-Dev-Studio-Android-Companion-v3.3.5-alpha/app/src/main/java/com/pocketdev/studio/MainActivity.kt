package com.pocketdev.studio

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import java.util.concurrent.Executors

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private lateinit var runtime: CodexRuntime
    private val executor = Executors.newCachedThreadPool()
    private val trustedHost = "appassets.androidplatform.net"
    private val appPath = "/assets/pocket-dev-studio-web/"
    private val appOrigin = "https://$trustedHost"
    private val appUrl = "$appOrigin$appPath"
    private lateinit var assetLoader: WebViewAssetLoader
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
        runtime = CodexRuntime(this) { event -> sendEvent(event) }
        assetLoader = WebViewAssetLoader.Builder()
            .setDomain(trustedHost)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.allowFileAccess = false
        webView.settings.allowContentAccess = false
        webView.settings.javaScriptCanOpenWindowsAutomatically = false
        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                // WebView expects exactly one active callback. Finish an older request
                // before showing another Android document picker.
                fileChooserCallback?.onReceiveValue(null)
                fileChooserCallback = filePathCallback

                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = chooseMimeType(fileChooserParams.acceptTypes)
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, fileChooserParams.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }

                return try {
                    startActivityForResult(intent, REQUEST_OPEN_DOCUMENT)
                    true
                } catch (_: Exception) {
                    fileChooserCallback = null
                    filePathCallback.onReceiveValue(null)
                    false
                }
            }
        }

        installMainFrameBridge()
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
                    ?: super.shouldInterceptRequest(view, request)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                val isTrustedAppPage = uri.scheme == "https" &&
                    uri.host == trustedHost &&
                    uri.path.orEmpty().startsWith(appPath)
                if (isTrustedAppPage) return false

                // Only hand ordinary external links to Android. Custom schemes are
                // blocked to avoid accidental intent launches from untrusted content.
                if (uri.scheme !in setOf("https", "http", "mailto", "tel")) return true
                return try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri))
                    true
                } catch (_: Exception) {
                    true
                }
            }
        }
        setContentView(webView)
        if (savedInstanceState != null) {
            val restored = webView.restoreState(savedInstanceState)
            if (restored == null) webView.loadUrl(appUrl)
        } else {
            webView.loadUrl(appUrl)
        }
    }

    private fun chooseMimeType(acceptTypes: Array<String>?): String {
        val accepted = acceptTypes.orEmpty()
            .flatMap { it.split(',') }
            .map { it.trim().lowercase() }
            .filter { it.isNotEmpty() && '/' in it }
        if (accepted.isEmpty() || accepted.any { it == "*/*" }) return "*/*"
        // ACTION_OPEN_DOCUMENT supports one MIME selector reliably; use */* for
        // mixed accept lists and let the app validate the selected file contents.
        return if (accepted.size == 1) accepted.first() else "*/*"
    }

    @Deprecated("Activity result API retained for compatibility with the existing minimal Activity")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQUEST_OPEN_DOCUMENT) return

        val callback = fileChooserCallback ?: return
        fileChooserCallback = null
        if (resultCode != RESULT_OK || data == null) {
            callback.onReceiveValue(null)
            return
        }

        val selected = mutableListOf<Uri>()
        data.clipData?.let { clip ->
            for (index in 0 until clip.itemCount) {
                clip.getItemAt(index).uri?.let(selected::add)
            }
        }
        if (selected.isEmpty()) data.data?.let(selected::add)
        callback.onReceiveValue(selected.distinct().takeIf { it.isNotEmpty() }?.toTypedArray())
    }

    private fun installMainFrameBridge() {
        check(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            "Este WebView não oferece ponte segura de mensagens; atualize Android System WebView."
        }
        WebViewCompat.addWebMessageListener(webView, "PDSBridge", setOf(appOrigin)) { view, message, sourceOrigin, isMainFrame, replyProxy ->
            val currentUri = runCatching { Uri.parse(view.url.orEmpty()) }.getOrNull()
            val isTrustedDocument = currentUri?.scheme == "https" &&
                currentUri.host == trustedHost &&
                currentUri.path.orEmpty().startsWith(appPath)
            if (!isMainFrame || sourceOrigin.host != trustedHost || !isTrustedDocument) return@addWebMessageListener

            val request = try { JSONObject(message.data ?: "{}") } catch (_: Exception) { return@addWebMessageListener }
            val requestId = request.optString("id")
            val method = request.optString("method")
            val payload = request.optJSONObject("payload") ?: JSONObject()
            executor.execute {
                val response = try {
                    JSONObject().put("ok", true).put("data", runtime.invoke(method, payload))
                } catch (error: Exception) {
                    JSONObject().put("ok", false).put("error", error.message ?: "Falha no companion Android.")
                }
                runOnUiThread {
                    replyProxy.postMessage(JSONObject().put("id", requestId).put("payload", response).toString())
                }
            }
        }
        WebViewCompat.addDocumentStartJavaScript(
            webView,
            "window.PDSBridge.onmessage=function(event){try{var r=JSON.parse(event.data);window.PDSNativeCallbacks&&window.PDSNativeCallbacks.resolve(r.id,r.payload);}catch(e){console.error('Resposta nativa inválida',e);}};window.PocketDevNative={invoke:function(id,method,payload){window.PDSBridge.postMessage(JSON.stringify({id:id,method:method,payload:payload||{}}));}};",
            setOf(appOrigin)
        )
    }

    private fun sendEvent(event: JSONObject) {
        runOnUiThread {
            val quoted = JSONObject.quote(event.toString())
            webView.evaluateJavascript("window.PDSNativeCallbacks && window.PDSNativeCallbacks.event($quoted);", null)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        fileChooserCallback?.onReceiveValue(null)
        fileChooserCallback = null
        runtime.close()
        executor.shutdownNow()
        webView.destroy()
        super.onDestroy()
    }

    private companion object {
        const val REQUEST_OPEN_DOCUMENT = 4107
    }
}
