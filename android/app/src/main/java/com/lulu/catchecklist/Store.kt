package com.lulu.catchecklist

import android.content.Context
import android.content.SharedPreferences
import com.lulu.catchecklist.logic.AlertState
import com.lulu.catchecklist.logic.Item
import com.lulu.catchecklist.logic.Palette
import com.lulu.catchecklist.logic.SeoulTime
import com.lulu.catchecklist.logic.WatchSettings
import org.json.JSONArray
import org.json.JSONObject

/** 모든 기록은 이 기기 안(SharedPreferences)에만 저장한다. */
class Store(context: Context) {
    private val p: SharedPreferences = context.applicationContext.getSharedPreferences("cat", Context.MODE_PRIVATE)

    // ---- 할 일 ----
    var items: List<Item>
        get() {
            val raw = p.getString("items", null) ?: return Palette.DEFAULT_ITEMS
            return try {
                val a = JSONArray(raw)
                (0 until a.length()).map { i ->
                    val o = a.getJSONObject(i)
                    Item(
                        id = o.getString("id"),
                        text = o.optString("t"),
                        color = o.optString("c").takeIf { Palette.COLORS.containsKey(it) } ?: "pink",
                        doodle = o.optString("d").takeIf { Palette.DOODLES.containsKey(it) } ?: "none",
                        time = o.optString("a").takeIf { SeoulTime.parse(it) != null } ?: "",
                    )
                }
            } catch (e: Exception) {
                Palette.DEFAULT_ITEMS
            }
        }
        set(v) {
            val a = JSONArray()
            v.forEach { a.put(JSONObject().put("id", it.id).put("t", it.text).put("c", it.color).put("d", it.doodle).put("a", it.time)) }
            p.edit().putString("items", a.toString()).apply()
        }

    /** 오늘 한 일 id. 한국 날짜가 바뀌면 비운다. */
    fun doneToday(now: Long = System.currentTimeMillis()): Set<String> {
        val today = SeoulTime.dayKey(now)
        if (p.getString("doneDay", "") != today) {
            p.edit().putString("doneDay", today).putStringSet("done", emptySet()).apply()
            return emptySet()
        }
        return HashSet(p.getStringSet("done", emptySet()) ?: emptySet())
    }

    fun setDone(id: String, done: Boolean, now: Long = System.currentTimeMillis()) {
        val s = HashSet(doneToday(now))
        if (done) s.add(id) else s.remove(id)
        p.edit().putString("doneDay", SeoulTime.dayKey(now)).putStringSet("done", s).apply()
    }

    fun clearDone(now: Long = System.currentTimeMillis()) {
        p.edit().putString("doneDay", SeoulTime.dayKey(now)).putStringSet("done", emptySet()).apply()
    }

    /** 오늘 축하를 이미 했는지 (한 번만 축하). */
    fun celebratedToday(now: Long = System.currentTimeMillis()) = p.getString("partyDay", "") == SeoulTime.dayKey(now)
    fun markCelebrated(now: Long = System.currentTimeMillis()) = p.edit().putString("partyDay", SeoulTime.dayKey(now)).apply()
    fun clearCelebrated() = p.edit().remove("partyDay").apply()

    var childName: String
        get() = p.getString("name", "") ?: ""
        set(v) = p.edit().putString("name", v.trim().take(10)).apply()

    var introDone: Boolean
        get() = p.getBoolean("intro", false)
        set(v) = p.edit().putBoolean("intro", v).apply()

    var vibrate: Boolean
        get() = p.getBoolean("vibrate", true)
        set(v) = p.edit().putBoolean("vibrate", v).apply()

    // ---- 어른 비밀번호 (숫자를 그대로 두지 않고 소금 친 해시만 저장) ----
    var pinHash: String
        get() = p.getString("pin.h", "") ?: ""
        set(v) = p.edit().putString("pin.h", v).apply()
    var pinSalt: String
        get() = p.getString("pin.s", "") ?: ""
        set(v) = p.edit().putString("pin.s", v).apply()
    var pinFails: Int
        get() = p.getInt("pin.f", 0)
        set(v) = p.edit().putInt("pin.f", v).apply()
    var pinLockUntil: Long
        get() = p.getLong("pin.l", 0L)
        set(v) = p.edit().putLong("pin.l", v).apply()

    // ---- 업데이트 ----
    var updLastCheck: Long
        get() = p.getLong("u.last", 0L)
        set(v) = p.edit().putLong("u.last", v).apply()
    var updMsg: String
        get() = p.getString("u.msg", "") ?: ""
        set(v) = p.edit().putString("u.msg", v).apply()
    var updReadyCode: Long
        get() = p.getLong("u.code", 0L)
        set(v) = p.edit().putLong("u.code", v).apply()
    var updReadyName: String
        get() = p.getString("u.name", "") ?: ""
        set(v) = p.edit().putString("u.name", v).apply()
    var updNotifiedCode: Long
        get() = p.getLong("u.noti", 0L)
        set(v) = p.edit().putLong("u.noti", v).apply()

    /** 알림이 올 때 고양이 소리를 낼지. */
    var sound: Boolean
        get() = p.getBoolean("sound", true)
        set(v) = p.edit().putBoolean("sound", v).apply()

    /** 알람 소리로 크게 울릴지 (무음·진동 모드에서도 들림). */
    var loudSound: Boolean
        get() = p.getBoolean("soundLoud", false)
        set(v) = p.edit().putBoolean("soundLoud", v).apply()

    // ---- 지켜보기 조건 ----
    var watch: WatchSettings
        get() {
            val d = WatchSettings()
            return WatchSettings(
                enabled = p.getBoolean("w.on", d.enabled),
                continuousOn = p.getBoolean("w.cOn", d.continuousOn),
                continuousMin = p.getInt("w.cMin", d.continuousMin),
                dailyOn = p.getBoolean("w.dOn", d.dailyOn),
                dailyMin = p.getInt("w.dMin", d.dailyMin),
                nightOn = p.getBoolean("w.nOn", d.nightOn),
                nightStart = p.getInt("w.nStart", d.nightStart),
                nightEnd = p.getInt("w.nEnd", d.nightEnd),
            )
        }
        set(s) {
            p.edit().putBoolean("w.on", s.enabled)
                .putBoolean("w.cOn", s.continuousOn).putInt("w.cMin", s.continuousMin)
                .putBoolean("w.dOn", s.dailyOn).putInt("w.dMin", s.dailyMin)
                .putBoolean("w.nOn", s.nightOn).putInt("w.nStart", s.nightStart).putInt("w.nEnd", s.nightEnd)
                .apply()
        }

    var alertState: AlertState
        get() = AlertState(
            day = p.getString("a.day", "") ?: "",
            dailyLevel = p.getInt("a.level", 0),
            contSession = p.getLong("a.cSess", 0L),
            contLastAt = p.getLong("a.cLast", 0L),
            nightLastAt = p.getLong("a.nLast", 0L),
        )
        set(s) {
            p.edit().putString("a.day", s.day).putInt("a.level", s.dailyLevel)
                .putLong("a.cSess", s.contSession).putLong("a.cLast", s.contLastAt).putLong("a.nLast", s.nightLastAt)
                .apply()
        }

    /** 알람을 걸어 둔 할 일 id (지운 할 일의 알람을 끄려고 기억). */
    var scheduledIds: Set<String>
        get() = HashSet(p.getStringSet("sched", emptySet()) ?: emptySet())
        set(v) = p.edit().putStringSet("sched", HashSet(v)).apply()

    fun newId(): String = "i" + System.currentTimeMillis().toString(36)
}
