package com.abeernch.mywardrobe

import android.Manifest
import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.ZoneId

/** The reminder the night before, with tomorrow's outfit. */
class Reminder : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == SHOW) tell(context)
        schedule(context)
    }

    companion object {
        private const val SHOW = "com.abeernch.mywardrobe.SHOW"
        private const val CHANNEL = "tomorrow"
        private fun prefs(c: Context) = c.getSharedPreferences("reminder", Context.MODE_PRIVATE)
        private fun alarm(c: Context) = PendingIntent.getBroadcast(c, 3, Intent(c, Reminder::class.java).setAction(SHOW), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)

        fun set(context: Context, on: Boolean, hour: Int, minute: Int) {
            prefs(context).edit().putBoolean("on", on).putInt("h", hour).putInt("m", minute).apply()
            schedule(context)
        }

        fun schedule(context: Context) {
            val p = prefs(context)
            val alarms = context.getSystemService(AlarmManager::class.java)
            alarms.cancel(alarm(context))
            if (!p.getBoolean("on", false)) return
            val now = LocalDateTime.now()
            var next = LocalDate.now().atTime(LocalTime.of(p.getInt("h", 21), p.getInt("m", 0)))
            if (!next.isAfter(now)) next = next.plusDays(1)
            alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(), alarm(context))
        }

        fun tell(context: Context) {
            if (Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
            val files = Files(context)
            val tomorrow = LocalDate.now().plusDays(1)
            val day = files.day(tomorrow)
            val manager = context.getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(NotificationChannel(CHANNEL, "Tomorrow's outfit", NotificationManager.IMPORTANCE_DEFAULT))
            val iron = day?.optString("iron").orEmpty()
            val text = if (day == null) "Open the app to choose something for tomorrow." else day.getString("name") + if (iron.isEmpty()) "" else ". Needs ironing: $iron."
            val open = Intent(context, MainActivity::class.java).putExtra("at", "tomorrow").setAction("tomorrow")
            val note = Notification.Builder(context, CHANNEL)
                .setSmallIcon(R.drawable.ic_note)
                .setColor(context.getColor(R.color.deep))
                .setContentTitle(if (day == null) "Tomorrow" else "Tomorrow, " + day.getString("title"))
                .setContentText(text)
                .setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(context, 4, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            val picture = day?.let { files.dayPictureOnWall(tomorrow, it.getString("wall")) }
            if (picture != null) note.setStyle(Notification.BigPictureStyle().bigPicture(picture).setSummaryText(text))
            else note.setStyle(Notification.BigTextStyle().bigText(text))
            manager.notify(1, note.build())
        }
    }
}
