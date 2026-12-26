package com.abeernch.mywardrobe

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.view.View
import android.widget.RemoteViews
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId

/** Today's outfit on the home screen. The app draws the pictures ahead of time; this only shows the right one. */
class OutfitWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = show(context, manager, ids)

    companion object {
        fun refresh(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(ComponentName(context, OutfitWidget::class.java))
            if (ids.isNotEmpty()) show(context, manager, ids)
        }

        fun views(context: Context): RemoteViews {
            val files = Files(context)
            val today = LocalDate.now()
            val day = files.day(today)
            val picture = files.dayPicture(today)
            val views = RemoteViews(context.packageName, R.layout.outfit_widget)
            val ready = day != null && picture != null
            views.setViewVisibility(R.id.empty, if (ready) View.GONE else View.VISIBLE)
            views.setViewVisibility(R.id.title, if (ready) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.picture, if (ready) View.VISIBLE else View.GONE)
            if (day != null && picture != null) {
                views.setInt(R.id.back, "setColorFilter", Color.parseColor(day.getString("wall")))
                views.setTextViewText(R.id.title, day.getString("title"))
                views.setImageViewBitmap(R.id.picture, picture)
                views.setContentDescription(R.id.picture, day.getString("name"))
            }
            val open = Intent(context, MainActivity::class.java).putExtra("at", "today").setAction("today")
            views.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(context, 1, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            return views
        }

        private fun show(context: Context, manager: AppWidgetManager, ids: IntArray) {
            manager.updateAppWidget(ids, views(context))

            // Turns the page soon after midnight.
            val again = Intent(context, OutfitWidget::class.java).setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE).putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
            val at = LocalDate.now().plusDays(1).atTime(LocalTime.of(0, 2)).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
            context.getSystemService(AlarmManager::class.java).set(AlarmManager.RTC, at, PendingIntent.getBroadcast(context, 2, again, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
        }
    }
}
