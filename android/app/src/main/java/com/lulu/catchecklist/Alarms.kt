package com.lulu.catchecklist

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import com.lulu.catchecklist.logic.SeoulTime
import com.lulu.catchecklist.logic.Usage

/** 앱이 꺼져 있어도 울리는 알람 (할 일 알림, 지킴이 깨우기). */
object Alarms {
    private const val WATCHDOG_CODE = 7
    private const val WATCHDOG_EVERY = 15 * Usage.MINUTE

    fun canExact(ctx: Context): Boolean {
        if (Build.VERSION.SDK_INT < 31) return true
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        return am.canScheduleExactAlarms()
    }

    private fun set(ctx: Context, at: Long, pi: PendingIntent) {
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        try {
            when {
                Build.VERSION.SDK_INT >= 23 && canExact(ctx) -> am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                Build.VERSION.SDK_INT >= 23 -> am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi)
                else -> am.setExact(AlarmManager.RTC_WAKEUP, at, pi)
            }
        } catch (e: SecurityException) {
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi) else am.set(AlarmManager.RTC_WAKEUP, at, pi)
        }
    }

    private fun reminderPi(ctx: Context, itemId: String, at: Long, snooze: Boolean, create: Boolean): PendingIntent? {
        val i = Intent(ctx, ReminderReceiver::class.java)
            .setAction(if (snooze) "com.lulu.catchecklist.SNOOZE" else "com.lulu.catchecklist.REMIND")
            .putExtra(ReminderReceiver.EXTRA_ID, itemId)
            .putExtra(ReminderReceiver.EXTRA_AT, at)
        val code = Notifier.reminderId(itemId) + if (snooze) 0x20000 else 0
        val flags = if (create) Notifier.piFlags() else Notifier.piFlags() or PendingIntent.FLAG_NO_CREATE
        return PendingIntent.getBroadcast(ctx, code, i, flags)
    }

    private fun cancelReminder(ctx: Context, itemId: String) {
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        reminderPi(ctx, itemId, 0, snooze = false, create = false)?.let { am.cancel(it); it.cancel() }
    }

    /** 할 일 알림을 모두 다시 건다. 오늘 이미 한 일은 내일로 넘긴다. */
    fun scheduleReminders(ctx: Context, now: Long = System.currentTimeMillis()) {
        val store = Store(ctx)
        val items = store.items
        val done = store.doneToday(now)
        val ids = HashSet<String>()
        for (it in items) {
            val minute = SeoulTime.parse(it.time)
            if (minute == null) {
                cancelReminder(ctx, it.id)
                continue
            }
            val at = SeoulTime.nextAt(minute, now, skipToday = done.contains(it.id))
            reminderPi(ctx, it.id, at, snooze = false, create = true)?.let { pi -> set(ctx, at, pi) }
            ids.add(it.id)
        }
        // 지운 할 일의 알람은 끈다
        for (old in store.scheduledIds - ids) cancelReminder(ctx, old)
        store.scheduledIds = ids
    }

    fun snooze(ctx: Context, itemId: String, minutes: Int = 10) {
        val at = System.currentTimeMillis() + minutes * Usage.MINUTE
        reminderPi(ctx, itemId, at, snooze = true, create = true)?.let { set(ctx, at, it) }
    }

    /** 지킴이가 꺼졌을 때 다시 깨우는 알람 (15분마다). */
    fun scheduleWatchdog(ctx: Context) {
        val i = Intent(ctx, WatchdogReceiver::class.java)
        val pi = PendingIntent.getBroadcast(ctx, WATCHDOG_CODE, i, Notifier.piFlags())
        set(ctx, System.currentTimeMillis() + WATCHDOG_EVERY, pi)
    }

    fun cancelWatchdog(ctx: Context) {
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pi = PendingIntent.getBroadcast(ctx, WATCHDOG_CODE, Intent(ctx, WatchdogReceiver::class.java), Notifier.piFlags())
        am.cancel(pi)
    }
}
