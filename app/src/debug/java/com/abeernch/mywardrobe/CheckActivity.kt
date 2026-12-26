package com.abeernch.mywardrobe

import android.app.Activity
import android.os.Bundle
import android.util.Log
import android.widget.FrameLayout
import java.io.ByteArrayOutputStream

/** Emulator check only, not in the real app: shows the widget, sends the reminder and tries a backup there and back. */
class CheckActivity : Activity() {
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        val box = FrameLayout(this)
        box.setPadding(120, 400, 120, 0)
        val d = resources.displayMetrics.density
        box.addView(OutfitWidget.views(this).apply(this, box), FrameLayout.LayoutParams((210 * d).toInt(), (250 * d).toInt()))
        setContentView(box)
        Reminder.tell(this)

        val files = Files(this)
        val before = files.load()
        val zip = ByteArrayOutputStream().also { files.writeBackup(it) }.toByteArray()
        val count = files.photos.listFiles()!!.size
        files.photos.listFiles()!!.forEach { it.delete() }
        files.save("{}")
        val bad = files.readBackup("not a zip".byteInputStream())
        val good = files.readBackup(zip.inputStream())
        Log.i("Wardrobe", "CHECK backup ${if (!bad && good && files.load() == before && files.photos.listFiles()!!.size == count) "ok" else "FAILED"}, $count photos, ${zip.size} bytes")
    }
}
