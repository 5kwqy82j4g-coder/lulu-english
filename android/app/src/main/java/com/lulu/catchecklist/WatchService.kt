package com.lulu.catchecklist

import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import com.lulu.catchecklist.logic.SeoulTime

/**
 * 화면이 켜져 있는 동안 1분마다 사용 시간을 확인하는 서비스.
 * 화면이 꺼지면 확인을 멈춰서 배터리를 거의 쓰지 않는다.
 */
class WatchService : Service() {
    companion object {
        private const val TICK = 60_000L

        /** 지킴이를 켠다. 시스템이 막으면 false. */
        fun start(ctx: Context): Boolean = try {
            ContextCompat.startForegroundService(ctx, Intent(ctx, WatchService::class.java))
            true
        } catch (e: Exception) {
            false
        }

        fun stop(ctx: Context) {
            ctx.stopService(Intent(ctx, WatchService::class.java))
        }

        /** 설정에 맞게 켜거나 끈다. */
        fun sync(ctx: Context) {
            if (Store(ctx).watch.enabled) {
                Alarms.scheduleWatchdog(ctx)
                start(ctx)
            } else {
                Alarms.cancelWatchdog(ctx)
                stop(ctx)
            }
        }
    }

    private lateinit var thread: HandlerThread
    private lateinit var handler: Handler
    private var lastText = ""
    private var ticking = false

    private val tick = object : Runnable {
        override fun run() {
            check()
            if (ticking) handler.postDelayed(this, TICK)
        }
    }

    private val screen = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            when (i.action) {
                Intent.ACTION_SCREEN_OFF -> stopTicking()
                Intent.ACTION_SCREEN_ON, Intent.ACTION_USER_PRESENT -> startTicking()
            }
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        thread = HandlerThread("cat-watch").also { it.start() }
        handler = Handler(thread.looper)
        goForeground("오늘 사용 시간을 세는 중이에요")
        val f = IntentFilter().apply {
            addAction(Intent.ACTION_SCREEN_ON)
            addAction(Intent.ACTION_SCREEN_OFF)
            addAction(Intent.ACTION_USER_PRESENT)
        }
        registerReceiver(screen, f)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!Store(this).watch.enabled) {
            stopSelf()
            return START_NOT_STICKY
        }
        goForeground(lastText.ifEmpty { "오늘 사용 시간을 세는 중이에요" })
        if (Monitor.isScreenOn(this)) startTicking()
        return START_STICKY
    }

    private fun goForeground(text: String) {
        val n = Notifier.watching(this, text)
        if (Build.VERSION.SDK_INT >= 34) {
            ServiceCompat.startForeground(this, Notifier.ID_WATCH, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        } else {
            startForeground(Notifier.ID_WATCH, n)
        }
    }

    private fun startTicking() {
        handler.removeCallbacks(tick)
        ticking = true
        handler.post(tick)
    }

    private fun stopTicking() {
        ticking = false
        handler.removeCallbacks(tick)
    }

    private fun check() {
        val minutes = try { Monitor.check(this) } catch (e: Exception) { null }
        Updater.checkAsync(this)
        val text = when {
            !Monitor.hasUsageAccess(this) -> "사용 시간을 보려면 '사용 정보 접근'을 허용해야 해요"
            minutes != null -> "오늘 화면 시간 " + SeoulTime.duration(minutes)
            else -> "오늘 사용 시간을 세는 중이에요"
        }
        if (text != lastText) {
            lastText = text
            try {
                NotificationManagerCompat.from(this).notify(Notifier.ID_WATCH, Notifier.watching(this, text))
            } catch (e: SecurityException) { }
        }
    }

    override fun onDestroy() {
        stopTicking()
        try { unregisterReceiver(screen) } catch (e: Exception) { }
        thread.quitSafely()
        super.onDestroy()
    }
}
