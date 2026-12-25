package com.lulu.catchecklist.logic

import java.util.Calendar
import java.util.TimeZone
import kotlin.random.Random

/** 할 일 하나. time 은 "HH:mm" 이거나 빈 문자열(알림 없음). */
data class Item(
    val id: String,
    val text: String,
    val color: String = "pink",
    val doodle: String = "none",
    val time: String = "",
)

object Palette {
    /** 이름 → (밝은 색, 진한 색, 한글 이름). 웹 체크리스트와 같은 색. */
    val COLORS: LinkedHashMap<String, Triple<Long, Long, String>> = linkedMapOf(
        "pink" to Triple(0xFFF9B6D0, 0xFFE5709F, "분홍"),
        "yellow" to Triple(0xFFF8E08E, 0xFFD9A91F, "노랑"),
        "green" to Triple(0xFFBFE6A8, 0xFF5AA944, "초록"),
        "blue" to Triple(0xFFB0D8F6, 0xFF4A98D8, "파랑"),
        "purple" to Triple(0xFFD4BDF4, 0xFF8D68D6, "보라"),
        "orange" to Triple(0xFFFCC596, 0xFFE9802F, "주황"),
    )
    val DOODLES: LinkedHashMap<String, String> = linkedMapOf(
        "heart" to "하트", "cloud" to "구름", "moon" to "달", "star" to "별", "none" to "그림 없음",
    )

    fun light(c: String): Int = (COLORS[c] ?: COLORS.getValue("pink")).first.toInt()
    fun dark(c: String): Int = (COLORS[c] ?: COLORS.getValue("pink")).second.toInt()
    fun next(c: String): String { val k = COLORS.keys.toList(); return k[(k.indexOf(c) + 1).mod(k.size)] }
    fun nextDoodle(d: String): String { val k = DOODLES.keys.toList(); return k[(k.indexOf(d) + 1).mod(k.size)] }

    val DEFAULT_ITEMS = listOf(
        Item("d0", "훈련하기", "pink", "heart"),
        Item("d1", "놀기", "pink", "heart"),
        Item("d2", "저녁 먹기", "yellow", "heart"),
        Item("d3", "씻기", "green", "cloud"),
        Item("d4", "잘 준비하기", "blue", "none"),
        Item("d5", "자기", "purple", "moon"),
    )
    const val MAX_ITEMS = 12
}

/** 한국 시간 기준 날짜·시각 계산. */
object SeoulTime {
    val TZ: TimeZone = TimeZone.getTimeZone("Asia/Seoul")

    private fun cal(ms: Long): Calendar = Calendar.getInstance(TZ).apply { timeInMillis = ms }

    fun dayKey(ms: Long): String {
        val c = cal(ms)
        return String.format("%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH))
    }

    fun startOfDay(ms: Long): Long = cal(ms).apply {
        set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
    }.timeInMillis

    fun minuteOfDay(ms: Long): Int { val c = cal(ms); return c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE) }

    fun parse(hhmm: String): Int? {
        val m = Regex("^(\\d{1,2}):(\\d{2})$").find(hhmm) ?: return null
        val h = m.groupValues[1].toInt(); val mi = m.groupValues[2].toInt()
        return if (h in 0..23 && mi in 0..59) h * 60 + mi else null
    }

    fun format(minute: Int): String = String.format("%02d:%02d", minute / 60, minute % 60)

    /** 오후 8:00 같은 말. */
    fun spoken(minute: Int): String {
        val h = minute / 60; val m = minute % 60
        val h12 = if (h % 12 == 0) 12 else h % 12
        return (if (h < 12) "오전 " else "오후 ") + h12 + ":" + String.format("%02d", m)
    }

    /** 오늘 그 시각(지났거나 [skipToday] 면 내일)의 밀리초. */
    fun nextAt(minute: Int, now: Long, skipToday: Boolean): Long {
        val today = startOfDay(now) + minute * Usage.MINUTE
        if (!skipToday && today > now) return today
        // 내일 같은 시각 (서머타임이 없는 시간대라 하루 = 24시간)
        return startOfDay(now + 24 * 60 * Usage.MINUTE) + minute * Usage.MINUTE
    }

    fun duration(min: Int): String {
        val h = min / 60; val m = min % 60
        return when {
            h == 0 -> "${m}분"
            m == 0 -> "${h}시간"
            else -> "${h}시간 ${m}분"
        }
    }
}

/** 고양이 알림 문구. */
object Messages {
    /** "지원아, " / "민지야, " / "" */
    fun call(name: String): String {
        val n = name.trim()
        if (n.isEmpty()) return ""
        val ch = n.last()
        val p = if (ch in '가'..'힣' && (ch - '가') % 28 != 0) "아" else "야"
        return "$n$p, "
    }

    fun alert(a: Alert, name: String, rnd: Random = Random.Default): Pair<String, String> {
        val c = call(name)
        return when (a.kind) {
            AlertKind.CONTINUOUS -> listOf(
                "잠깐 쉬어 갈까냥?" to "${c}화면을 ${SeoulTime.duration(a.minutes)} 동안 계속 봤어. 창밖을 보면서 눈을 쉬어 주자!",
                "눈이 피곤하다냥" to "${c}${SeoulTime.duration(a.minutes)}째 보고 있어. 고양이처럼 쭉 기지개 켜고 물 한 잔 마시자!",
                "고양이가 놀자고 한다냥" to "${c}화면은 잠깐 내려놓고 고양이랑 스트레칭 하자. 벌써 ${SeoulTime.duration(a.minutes)}이나 됐어!",
            ).random(rnd)
            AlertKind.DAILY -> listOf(
                "오늘 화면 시간 다 됐다냥" to "${c}오늘 벌써 ${SeoulTime.duration(a.minutes)} 했어. 이제 화면은 쉬게 해 주자!",
                "오늘은 여기까지 어때냥?" to "${c}오늘 ${SeoulTime.duration(a.minutes)} 썼어. 고양이도 이제 다른 놀이가 하고 싶대!",
            ).random(rnd)
            AlertKind.NIGHT -> listOf(
                "벌써 밤이다냥" to "${c}고양이는 이제 잘 준비를 해. 화면 끄고 같이 꿈나라 가자!",
                "달님이 떴다냥" to "${c}밤에는 눈도 쉬어야 해. 화면은 내일 또 만나자!",
            ).random(rnd)
        }
    }

    fun reminder(item: Item, name: String): Pair<String, String> =
        "${item.text} 할 시간이다냥!" to "${call(name)}다 하면 발바닥 도장 꾹 찍어 줘!"

    fun allDone(name: String): Pair<String, String> =
        "오늘 할 일 다 했다냥!" to "${call(name)}정말 최고야! 고양이가 꾹꾹이 해 줄게."
}
