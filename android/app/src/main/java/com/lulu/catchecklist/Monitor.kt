package com.lulu.catchecklist

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.PowerManager
import android.os.Process
import com.lulu.catchecklist.logic.Interval
import com.lulu.catchecklist.logic.Messages
import com.lulu.catchecklist.logic.Rules
import com.lulu.catchecklist.logic.SeoulTime
import com.lulu.catchecklist.logic.Usage
import com.lulu.catchecklist.logic.UseEvent

/** 기기 사용 기록을 읽어 오늘 사용 시간과 지금 이어서 쓴 시간을 계산하고, 조건이 되면 고양이 알림을 보낸다. */
object Monitor {

    data class Snapshot(
        val todayMs: Long,
        val session: Usage.Session,
        val apps: List<Pair<String, Long>>,
    )

    fun hasUsageAccess(ctx: Context): Boolean {
        val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
        val mode = if (Build.VERSION.SDK_INT >= 29) {
            ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
        } else {
            legacyCheckOp(ops, ctx)
        }
        return if (mode == AppOpsManager.MODE_DEFAULT) {
            ctx.checkCallingOrSelfPermission(android.Manifest.permission.PACKAGE_USAGE_STATS) == PackageManager.PERMISSION_GRANTED
        } else {
            mode == AppOpsManager.MODE_ALLOWED
        }
    }

    @Suppress("DEPRECATION")
    private fun legacyCheckOp(ops: AppOpsManager, ctx: Context): Int =
        ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)

    fun isScreenOn(ctx: Context): Boolean {
        val pm = ctx.getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isInteractive
    }

    private fun readEvents(ctx: Context, from: Long, to: Long): List<UseEvent> {
        val usm = ctx.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val out = ArrayList<UseEvent>()
        val events = usm.queryEvents(from, to) ?: return out
        val e = UsageEvents.Event()
        while (events.hasNextEvent()) {
            events.getNextEvent(e)
            val pkg = e.packageName ?: continue
            val key = pkg + "/" + (e.className ?: "")
            when (e.eventType) {
                1 -> out.add(UseEvent(e.timeStamp, UseEvent.Kind.START, pkg, key))      // ACTIVITY_RESUMED / MOVE_TO_FOREGROUND
                2, 23 -> out.add(UseEvent(e.timeStamp, UseEvent.Kind.STOP, pkg, key))   // ACTIVITY_PAUSED / MOVE_TO_BACKGROUND, ACTIVITY_STOPPED
                16, 26 -> out.add(UseEvent(e.timeStamp, UseEvent.Kind.ALL_STOP))        // SCREEN_NON_INTERACTIVE, DEVICE_SHUTDOWN
            }
        }
        return out
    }

    /** 오늘 사용 기록 계산. 사용 정보 접근이 없으면 null. */
    fun snapshot(ctx: Context, now: Long = System.currentTimeMillis()): Snapshot? {
        if (!hasUsageAccess(ctx)) return null
        val dayStart = SeoulTime.startOfDay(now)
        // 자정 전에 시작한 사용도 이어서 셀 수 있게 3시간 앞부터 읽는다
        val from = dayStart - 3 * 60 * Usage.MINUTE
        val list: List<Interval> = try {
            Usage.intervals(readEvents(ctx, from, now), now)
        } catch (e: Exception) {
            return null
        }
        val merged = Usage.merge(list)
        val today = Usage.total(merged, dayStart, now)
        val session = Usage.session(list, now, Rules.BREAK_GAP)
        val apps = Usage.perApp(list, dayStart, now)
        return Snapshot(today, session, apps)
    }

    /** 조건을 확인하고 필요하면 알림을 보낸다. 오늘 사용 시간(분)을 돌려준다. */
    fun check(ctx: Context, now: Long = System.currentTimeMillis()): Int? {
        val store = Store(ctx)
        val settings = store.watch
        if (!settings.enabled) return null
        val snap = snapshot(ctx, now) ?: return null
        val screenOn = isScreenOn(ctx)
        val session = if (screenOn) snap.session else snap.session.copy(active = false)
        val d = Rules.evaluate(
            now, SeoulTime.minuteOfDay(now), SeoulTime.dayKey(now),
            snap.todayMs, session, settings, store.alertState,
        )
        store.alertState = d.state
        d.alert?.let {
            val (title, body) = Messages.alert(it, store.childName)
            Notifier.alert(ctx, title, body)
        }
        return (snap.todayMs / Usage.MINUTE).toInt()
    }

    fun appLabel(ctx: Context, pkg: String): String = try {
        val pm = ctx.packageManager
        pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
    } catch (e: Exception) {
        pkg
    }
}
