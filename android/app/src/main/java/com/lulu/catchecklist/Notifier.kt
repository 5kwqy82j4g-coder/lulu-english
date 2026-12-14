package com.lulu.catchecklist

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.lulu.catchecklist.logic.Item

object Notifier {
    // 소리는 앱이 직접 내므로 채널은 소리 없이 진동만 (예전 채널 cat_alert, cat_remind는 지운다)
    const val CH_ALERT = "cat_alert2"
    const val CH_REMIND = "cat_remind2"
    private val OLD_CHANNELS = listOf("cat_alert", "cat_remind")
    private const val DEFAULTS = NotificationCompat.DEFAULT_VIBRATE or NotificationCompat.DEFAULT_LIGHTS
    const val CH_WATCH = "cat_watch"
    const val CH_UPDATE = "cat_update"
    const val ID_UPDATE = 12

    const val ID_WATCH = 1
    const val ID_ALERT = 10
    const val ID_PARTY = 11
    fun reminderId(itemId: String) = 1000 + (itemId.hashCode() and 0xffff)

    private const val PINK = 0xFFE5709F.toInt()

    fun piFlags(update: Boolean = true): Int {
        var f = if (update) PendingIntent.FLAG_UPDATE_CURRENT else 0
        if (Build.VERSION.SDK_INT >= 23) f = f or PendingIntent.FLAG_IMMUTABLE
        return f
    }

    fun ensureChannels(ctx: Context) {
        if (Build.VERSION.SDK_INT < 26) return
        val nm = ctx.getSystemService(NotificationManager::class.java)
        OLD_CHANNELS.forEach { try { nm.deleteNotificationChannel(it) } catch (e: Exception) { } }
        nm.createNotificationChannel(NotificationChannel(CH_ALERT, "고양이 알림 (사용 시간)", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "오래 쓰거나 밤에 쓸 때 고양이가 알려 줘요. 소리는 앱의 어른 설정에서 정해요."
            enableVibration(true)
            setSound(null, null)
        })
        nm.createNotificationChannel(NotificationChannel(CH_REMIND, "할 일 알림", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "정해 둔 시간에 할 일을 알려 줘요. 소리는 앱의 어른 설정에서 정해요."
            enableVibration(true)
            setSound(null, null)
        })
        nm.createNotificationChannel(NotificationChannel(CH_UPDATE, "앱 업데이트", NotificationManager.IMPORTANCE_DEFAULT).apply {
            description = "고양이 체크리스트 새 버전이 있을 때 알려 줘요"
            setSound(null, null)
        })
        nm.createNotificationChannel(NotificationChannel(CH_WATCH, "고양이 지킴이", NotificationManager.IMPORTANCE_MIN).apply {
            description = "사용 시간을 지켜보는 동안 보이는 조용한 알림"
            setShowBadge(false)
        })
    }

    private var catBitmap: Bitmap? = null
    private fun cat(ctx: Context): Bitmap? {
        if (catBitmap == null) catBitmap = try { BitmapFactory.decodeResource(ctx.resources, R.drawable.cat_face) } catch (e: Throwable) { null }
        return catBitmap
    }

    private fun post(ctx: Context, id: Int, n: Notification) {
        try {
            NotificationManagerCompat.from(ctx).notify(id, n)
        } catch (e: SecurityException) {
            // 알림 권한이 없으면 조용히 넘어간다 (어른 설정에서 안내)
        }
    }

    fun cancel(ctx: Context, id: Int) = NotificationManagerCompat.from(ctx).cancel(id)

    /** 사용 시간 알림. 누르면 큰 고양이 화면이 열린다. */
    fun alert(ctx: Context, title: String, body: String) {
        ensureChannels(ctx)
        val open = Intent(ctx, AlertActivity::class.java)
            .putExtra(AlertActivity.EXTRA_TITLE, title)
            .putExtra(AlertActivity.EXTRA_BODY, body)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val pi = PendingIntent.getActivity(ctx, 10, open, piFlags())
        val n = NotificationCompat.Builder(ctx, CH_ALERT)
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setLargeIcon(cat(ctx))
            .setColor(PINK)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setDefaults(DEFAULTS)
            .setSound(null)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        post(ctx, ID_ALERT, n)
        if (enabled(ctx)) SoundPlayer.play(ctx, SoundPlayer.Kind.ALERT)
    }

    fun reminder(ctx: Context, item: Item, title: String, body: String) {
        ensureChannels(ctx)
        val id = reminderId(item.id)
        val open = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val pi = PendingIntent.getActivity(ctx, id, open, piFlags())
        val done = PendingIntent.getBroadcast(ctx, id, Intent(ctx, ActionReceiver::class.java)
            .setAction(ActionReceiver.ACTION_DONE).putExtra(ActionReceiver.EXTRA_ID, item.id), piFlags())
        val later = PendingIntent.getBroadcast(ctx, id + 0x10000, Intent(ctx, ActionReceiver::class.java)
            .setAction(ActionReceiver.ACTION_SNOOZE).putExtra(ActionReceiver.EXTRA_ID, item.id), piFlags())
        val n = NotificationCompat.Builder(ctx, CH_REMIND)
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setLargeIcon(cat(ctx))
            .setColor(PINK)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setDefaults(DEFAULTS)
            .setSound(null)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .addAction(0, "했어요!", done)
            .addAction(0, "10분 뒤에", later)
            .build()
        post(ctx, id, n)
        if (enabled(ctx)) SoundPlayer.play(ctx, SoundPlayer.Kind.REMIND)
    }

    fun party(ctx: Context, title: String, body: String) {
        ensureChannels(ctx)
        val open = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val n = NotificationCompat.Builder(ctx, CH_REMIND)
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setLargeIcon(cat(ctx))
            .setColor(PINK)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setSound(null)
            .setContentIntent(PendingIntent.getActivity(ctx, ID_PARTY, open, piFlags()))
            .build()
        post(ctx, ID_PARTY, n)
        if (enabled(ctx)) SoundPlayer.play(ctx, SoundPlayer.Kind.PARTY)
    }

    /** 새 버전을 받아 두었을 때. 누르면 체크리스트가 열리고 설치할지 묻는다. */
    fun update(ctx: Context, versionName: String) {
        ensureChannels(ctx)
        val open = Intent(ctx, MainActivity::class.java)
            .putExtra(MainActivity.EXTRA_UPDATE, true)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val n = NotificationCompat.Builder(ctx, CH_UPDATE)
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setLargeIcon(cat(ctx))
            .setColor(PINK)
            .setContentTitle("고양이 체크리스트 새 버전이 있어요")
            .setContentText("눌러서 설치해 주세요. 설정과 기록은 그대로예요." + if (versionName.isNotEmpty()) " ($versionName)" else "")
            .setSound(null)
            .setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(ctx, ID_UPDATE, open, piFlags()))
            .build()
        post(ctx, ID_UPDATE, n)
    }

    /** 지켜보는 동안 떠 있는 조용한 알림. */
    fun watching(ctx: Context, text: String): Notification {
        ensureChannels(ctx)
        val open = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        return NotificationCompat.Builder(ctx, CH_WATCH)
            .setSmallIcon(R.drawable.ic_stat_paw)
            .setColor(PINK)
            .setContentTitle("고양이가 같이 있어요")
            .setContentText(text)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setPriority(NotificationCompat.PRIORITY_MIN)
            .setContentIntent(PendingIntent.getActivity(ctx, ID_WATCH, open, piFlags()))
            .build()
    }

    fun enabled(ctx: Context) = NotificationManagerCompat.from(ctx).areNotificationsEnabled()
}
