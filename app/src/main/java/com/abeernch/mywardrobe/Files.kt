package com.abeernch.mywardrobe

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.InputStream
import java.io.OutputStream
import java.time.LocalDate
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

/** Everything the app keeps on the phone: one state file, the added photos, and the next days' pictures. */
class Files(private val context: Context) {
    private val state = File(context.filesDir, "state.json")
    val photos = File(context.filesDir, "photos").apply { mkdirs() }
    private val days = File(context.filesDir, "days").apply { mkdirs() }

    @Synchronized fun load(): String = if (state.exists()) state.readText() else ""

    /** Written beside the old file first, so a crash half way never loses the log. */
    @Synchronized fun save(json: String) {
        val next = File(context.filesDir, "state.next")
        next.writeText(json)
        if (!next.renameTo(state)) { next.copyTo(state, overwrite = true); next.delete() }
    }

    fun photo(name: String): File? = if (SAFE.matches(name)) File(photos, name) else null

    // ---- the next days, for the widget and the reminder ----
    fun saveDay(date: String, png: ByteArray?) {
        if (!DATE.matches(date)) return
        val f = File(days, "$date.png")
        if (png == null) f.delete() else f.writeBytes(png)
    }
    fun saveDays(json: String) {
        File(days, "days.json").writeText(json)
        val today = LocalDate.now().toString()
        days.listFiles { f -> f.name.endsWith(".png") && f.name.removeSuffix(".png") < today }?.forEach { it.delete() }
    }
    fun day(date: LocalDate): JSONObject? = runCatching {
        val all = JSONArray(File(days, "days.json").readText())
        (0 until all.length()).map { all.getJSONObject(it) }.firstOrNull { it.getString("date") == date.toString() }
    }.getOrNull()
    fun dayPicture(date: LocalDate): Bitmap? = File(days, "$date.png").takeIf { it.exists() }?.let { BitmapFactory.decodeFile(it.path) }
    fun dayPictureOnWall(date: LocalDate, wall: String): Bitmap? = dayPicture(date)?.let { p ->
        Bitmap.createBitmap(p.width * 2, p.height, Bitmap.Config.ARGB_8888).also { b ->
            Canvas(b).apply { drawColor(Color.parseColor(wall)); drawBitmap(p, p.width / 2f, 0f, null) }
        }
    }

    // ---- backup: one zip with the state file and the added photos ----
    fun writeBackup(out: OutputStream) = ZipOutputStream(out).use { zip ->
        zip.putNextEntry(ZipEntry("state.json")); zip.write(load().toByteArray()); zip.closeEntry()
        photos.listFiles()?.forEach { f -> zip.putNextEntry(ZipEntry("photos/${f.name}")); f.inputStream().use { it.copyTo(zip) }; zip.closeEntry() }
    }
    /** Reads the whole backup before touching anything, so a wrong or damaged file changes nothing. */
    fun readBackup(input: InputStream): Boolean {
        val temp = File(context.cacheDir, "restore").apply { deleteRecursively(); mkdirs() }
        var json: String? = null
        ZipInputStream(input).use { zip ->
            while (true) {
                val e = zip.nextEntry ?: break
                val name = e.name.removePrefix("photos/")
                if (e.name == "state.json") json = zip.readBytes().decodeToString()
                else if (e.name.startsWith("photos/") && SAFE.matches(name)) File(temp, name).outputStream().use { zip.copyTo(it) }
            }
        }
        val found = json?.takeIf { runCatching { JSONObject(it).has("log") }.getOrDefault(false) } ?: return false
        temp.listFiles()?.forEach { it.copyTo(File(photos, it.name), overwrite = true) }
        temp.deleteRecursively()
        save(found)
        return true
    }

    private companion object {
        val SAFE = Regex("[A-Za-z0-9-]{1,40}\\.webp")
        val DATE = Regex("\\d{4}-\\d{2}-\\d{2}")
    }
}
