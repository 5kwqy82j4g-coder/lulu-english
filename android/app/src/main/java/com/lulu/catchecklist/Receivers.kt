package com.lulu.catchecklist

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.widget.Toast
import com.lulu.catchecklist.logic.Messages
import com.lulu.catchecklist.logic.Usage

/** 정해 둔 시간에 할 일 알림을 띄운다. */
class ReminderReceiver : BroadcastReceiver() {
    companion object {
        const val EXTRA_ID = "id"
        const val EXTRA_AT = "at"
        private const val LATE_LIMIT = 60 * Usage.MINUTE
    }

    override fun onReceive(ctx: Context, intent: Intent) {
        val id = intent.getStringExtra(EXTRA_ID) ?: return
        val at = intent.getLongExtra(EXTRA_AT, 0L)
        val action = intent.action
        val app = ctx.applicationContext
        // 고양이 소리가 끝날 때까지 기다리도록 잠깐 붙잡아 둔다
        val pending = goAsync()
        Thread {
            try {
                val now = System.currentTimeMillis()
                val store = Store(app)
                val item = store.items.firstOrNull { it.id == id }
                // 기기가 꺼져 있다가 1시간 넘게 늦었으면 울리지 않는다
                if (item != null && !store.doneToday(now).contains(id) && (at == 0L || now - at < LATE_LIMIT)) {
                    val (title, body) = Messages.reminder(item, store.childName)
                    Notifier.reminder(app, item, title, body)
                }
                if (action != "com.lulu.catchecklist.SNOOZE") Alarms.scheduleReminders(app, now + 1000)
                SoundPlayer.awaitQuiet()
            } catch (e: Exception) {
            } finally {
                pending.finish()
            }
        }.start()
    }
}

/** 알림의 "했어요!" / "10분 뒤에" 버튼. */
class ActionReceiver : BroadcastReceiver() {
    companion object {
        const val ACTION_DONE = "com.lulu.catchecklist.DONE"
        const val ACTION_SNOOZE = "com.lulu.catchecklist.LATER"
        const val EXTRA_ID = "id"
    }

    override fun onReceive(ctx: Context, intent: Intent) {
        val id = intent.getStringExtra(EXTRA_ID) ?: return
        Notifier.cancel(ctx, Notifier.reminderId(id))
        val store = Store(ctx)
        when (intent.action) {
            ACTION_DONE -> {
                store.setDone(id, true)
                Alarms.scheduleReminders(ctx)
                val items = store.items
                val done = store.doneToday()
                if (items.isNotEmpty() && items.all { done.contains(it.id) } && !store.celebratedToday()) {
                    val (t, b) = Messages.allDone(store.childName)
                    Notifier.party(ctx, t, b)
                    val pending = goAsync()
                    Thread { try { SoundPlayer.awaitQuiet() } finally { pending.finish() } }.start()
                } else {
                    Toast.makeText(ctx, "발바닥 도장 꾹!", Toast.LENGTH_SHORT).show()
                }
            }
            ACTION_SNOOZE -> {
                Alarms.snooze(ctx, id)
                Toast.makeText(ctx, "10분 뒤에 다시 알려 줄게냥", Toast.LENGTH_SHORT).show()
            }
        }
    }
}

/** 15분마다 지킴이가 살아 있는지 보고, 사용 시간도 한 번 확인한다. */
class WatchdogReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        val store = Store(ctx)
        if (!store.watch.enabled) return
        Alarms.scheduleWatchdog(ctx)
        val started = WatchService.start(ctx)
        if (!started && Monitor.isScreenOn(ctx)) {
            val pending = goAsync()
            Thread {
                try { Monitor.check(ctx); SoundPlayer.awaitQuiet() } catch (e: Exception) { } finally { pending.finish() }
            }.start()
        }
    }
}

/** 기기를 켜거나 앱을 업데이트하거나 시간이 바뀌면 알람과 지킴이를 다시 건다. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        Alarms.scheduleReminders(ctx)
        if (Store(ctx).watch.enabled) {
            Alarms.scheduleWatchdog(ctx)
            WatchService.start(ctx)
        }
    }
}
