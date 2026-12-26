package com.abeernch.mywardrobe

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Base64
import android.util.Log
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.File
import java.time.LocalDate
import kotlin.concurrent.thread

/** One screen that shows the app's own pages (in assets/web) and gives them the few things only the phone can do. */
class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private lateinit var files: Files
    private var shot: File? = null
    private var startAt = ""
    private var ready = false
    private var bars = ""

    private val pick = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri -> usePhoto(uri) }
    private val camera = registerForActivityResult(ActivityResultContracts.TakePicture()) { taken -> usePhoto(if (taken) shot?.let { Uri.fromFile(it) } else null) }
    private val notify = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (ok) applyReminder() else tell("reminder", false) }
    private val export = registerForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) { uri ->
        if (uri == null) tell("backup", "") else thread {
            val ok = runCatching { contentResolver.openOutputStream(uri)!!.use { files.writeBackup(it) } }.isSuccess
            tell("backup", if (ok) "Backup saved." else "The backup could not be saved there. Try another folder.")
        }
    }
    private val restore = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) tell("backup", "") else thread {
            val ok = runCatching { contentResolver.openInputStream(uri)!!.use { files.readBackup(it) } }.getOrDefault(false)
            tell("backup", if (ok) "ok" else "That file is not a My Wardrobe backup. Nothing was changed.")
        }
    }
    private var wanted = Triple(false, 21, 0)

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge(SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT), SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT))
        super.onCreate(savedInstanceState)
        files = Files(this)
        startAt = intent.getStringExtra("at").orEmpty()
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)

        web = WebView(this)
        web.setBackgroundColor(getColor(R.color.wall))
        web.overScrollMode = WebView.OVER_SCROLL_NEVER
        web.isVerticalScrollBarEnabled = false
        web.settings.apply { javaScriptEnabled = true; domStorageEnabled = true; allowFileAccess = false; allowContentAccess = false; setSupportZoom(false) }
        web.addJavascriptInterface(Phone(), "Android")
        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(m: ConsoleMessage): Boolean { Log.i("Wardrobe", "${m.messageLevel()} ${m.message()} ${m.sourceId()}:${m.lineNumber()}"); return true }
        }
        val loader = WebViewAssetLoader.Builder().addPathHandler("/") { path -> serve(path) }.build()
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? = loader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = request.url.host != HOST
            override fun onPageFinished(view: WebView, url: String) { ready = true; run(bars) }
        }
        val holder = FrameLayout(this)
        holder.setBackgroundColor(getColor(R.color.wall))
        holder.addView(web)
        setContentView(holder)

        // The page draws behind the status bar; it is told how much room to leave. The keyboard pushes the page up.
        ViewCompat.setOnApplyWindowInsetsListener(holder) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val keys = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom
            v.setPadding(b.left, 0, b.right, keys)
            val d = resources.displayMetrics.density
            bars = "document.documentElement.style.setProperty('--top','${b.top / d}px');document.documentElement.style.setProperty('--bottom','${if (keys > 0) 0f else b.bottom / d}px')"
            if (ready) run(bars)
            WindowInsetsCompat.CONSUMED
        }
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = web.evaluateJavascript("window.goBack ? goBack() : false") { if (it != "true") moveTaskToBack(true) }
        })
        web.loadUrl("https://$HOST/index.html")
        Reminder.schedule(this)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        val at = intent.getStringExtra("at") ?: return
        run("window.openAt && openAt(${JSONObject.quote(at)})")
    }
    private var paused = false
    override fun onPause() { super.onPause(); paused = true }
    override fun onResume() { super.onResume(); if (paused && ready) run("window.woke && woke()"); paused = false }

    private fun run(js: String) { if (js.isNotEmpty()) runOnUiThread { web.evaluateJavascript(js, null) } }
    private fun tell(name: String, value: Any?) = run("fromPhone(${JSONObject.quote(name)}, ${when (value) { null -> "null"; is Boolean -> value.toString(); else -> JSONObject.quote(value.toString()) }})")

    private fun serve(path: String): WebResourceResponse? = runCatching {
        val type = when (path.substringAfterLast('.')) {
            "html" -> "text/html"; "css" -> "text/css"; "js", "mjs" -> "text/javascript"; "json" -> "application/json"; "webp" -> "image/webp"
            "jpg" -> "image/jpeg"; "woff2" -> "font/woff2"; "wasm" -> "application/wasm"; else -> "application/octet-stream"
        }
        val stream = when {
            path.startsWith("photos/") -> files.photo(path.removePrefix("photos/"))!!.inputStream()
            path.startsWith("shot/") -> File(cacheDir, "shot/" + File(path).name).inputStream()
            else -> assets.open("web/$path")
        }
        WebResourceResponse(type, if (type.startsWith("text") || type.endsWith("json")) "utf-8" else null, stream)
    }.getOrNull()

    /** Turns the chosen photo upright, brings it down to a sensible size and hands the page its address. */
    private fun usePhoto(uri: Uri?) {
        if (uri == null) return tell("photo", null)
        thread {
            val name = runCatching {
                val source = if (uri.scheme == "file") ImageDecoder.createSource(File(uri.path!!)) else ImageDecoder.createSource(contentResolver, uri)
                val picture = ImageDecoder.decodeBitmap(source) { d, info, _ ->
                    d.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                    val k = 1600f / maxOf(info.size.width, info.size.height)
                    if (k < 1) d.setTargetSize((info.size.width * k).toInt(), (info.size.height * k).toInt())
                }
                val folder = File(cacheDir, "shot").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
                File(folder, "p${System.currentTimeMillis()}.jpg").also { f -> f.outputStream().use { picture.compress(Bitmap.CompressFormat.JPEG, 93, it) } }.name
            }.onFailure { Log.w("Wardrobe", "photo", it) }.getOrNull()
            tell("photo", name?.let { "/shot/$it" })
        }
    }

    private fun applyReminder() { val (on, h, m) = wanted; Reminder.set(this, on, h, m); tell("reminder", true) }

    /** What the pages can ask of the phone. Called from a background thread. */
    inner class Phone {
        @JavascriptInterface fun load() = files.load()
        @JavascriptInterface fun save(json: String) = files.save(json)
        @JavascriptInterface fun savePhoto(name: String, data: String) { files.photo(name)?.writeBytes(Base64.decode(data, Base64.DEFAULT)) }
        @JavascriptInterface fun saveDay(date: String, data: String) = files.saveDay(date, if (data.isEmpty()) null else Base64.decode(data, Base64.DEFAULT))
        @JavascriptInterface fun setDays(json: String) { files.saveDays(json); OutfitWidget.refresh(this@MainActivity) }
        @JavascriptInterface fun version() = BuildConfig.VERSION_NAME
        @JavascriptInterface fun startAt() = startAt.also { startAt = "" }
        @JavascriptInterface fun choosePhoto() = runOnUiThread { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
        @JavascriptInterface fun takePhoto() = runOnUiThread {
            val f = File(File(cacheDir, "shot").apply { mkdirs() }, "camera.jpg"); shot = f
            runCatching { camera.launch(FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)) }.onFailure { tell("photo", null) }
        }
        @JavascriptInterface fun setReminder(on: Boolean, h: Int, m: Int) = runOnUiThread {
            wanted = Triple(on, h, m)
            if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) notify.launch(Manifest.permission.POST_NOTIFICATIONS)
            else applyReminder()
        }
        @JavascriptInterface fun exportBackup() = runOnUiThread { export.launch("my-wardrobe-${LocalDate.now()}.zip") }
        @JavascriptInterface fun importBackup() = runOnUiThread { restore.launch(arrayOf("application/zip", "application/octet-stream", "application/x-zip-compressed")) }
    }

    private companion object { const val HOST = WebViewAssetLoader.DEFAULT_DOMAIN }
}
