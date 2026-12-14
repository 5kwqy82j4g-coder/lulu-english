package com.lulu.catchecklist.logic

/** 어른이 정하는 지켜보기 조건. 시간 값은 분 단위, 밤 시간은 하루의 몇 번째 분. */
data class WatchSettings(
    val enabled: Boolean = true,
    val continuousOn: Boolean = true,
    val continuousMin: Int = 30,
    val dailyOn: Boolean = true,
    val dailyMin: Int = 120,
    val nightOn: Boolean = true,
    val nightStart: Int = 21 * 60,
    val nightEnd: Int = 7 * 60,
)

/** 이미 보낸 알림을 기억해서 같은 알림이 계속 울리지 않게 한다. */
data class AlertState(
    val day: String = "",
    val dailyLevel: Int = 0,
    val contSession: Long = 0L,
    val contLastAt: Long = 0L,
    val nightLastAt: Long = 0L,
)

enum class AlertKind { NIGHT, CONTINUOUS, DAILY }

data class Alert(val kind: AlertKind, val minutes: Int)

data class Decision(val alert: Alert?, val state: AlertState)

object Rules {
    const val BREAK_GAP = 5 * Usage.MINUTE
    const val CONT_REPEAT = 10 * Usage.MINUTE
    const val NIGHT_REPEAT = 15 * Usage.MINUTE
    const val DAILY_STEP = 30 * Usage.MINUTE

    /** start~end (분) 안에 있는지. 자정을 넘는 구간(21:00~07:00)도 된다. */
    fun inWindow(minuteOfDay: Int, start: Int, end: Int): Boolean =
        if (start == end) false
        else if (start < end) minuteOfDay in start until end
        else minuteOfDay >= start || minuteOfDay < end

    fun evaluate(
        now: Long,
        minuteOfDay: Int,
        day: String,
        todayTotal: Long,
        session: Usage.Session,
        s: WatchSettings,
        old: AlertState,
    ): Decision {
        var st = if (old.day != day) old.copy(day = day, dailyLevel = 0) else old
        if (!s.enabled || !session.active) return Decision(null, st)

        val due = ArrayList<Alert>()

        if (s.nightOn && inWindow(minuteOfDay, s.nightStart, s.nightEnd) && now - st.nightLastAt >= NIGHT_REPEAT) {
            due.add(Alert(AlertKind.NIGHT, (session.length / Usage.MINUTE).toInt()))
            st = st.copy(nightLastAt = now)
        }

        val contLimit = s.continuousMin * Usage.MINUTE
        if (s.continuousOn && s.continuousMin > 0 && session.length >= contLimit) {
            val newSession = st.contSession != session.start
            if (newSession || now - st.contLastAt >= CONT_REPEAT) {
                due.add(Alert(AlertKind.CONTINUOUS, (session.length / Usage.MINUTE).toInt()))
                st = st.copy(contSession = session.start, contLastAt = now)
            }
        }

        val dayLimit = s.dailyMin * Usage.MINUTE
        if (s.dailyOn && s.dailyMin > 0 && todayTotal >= dayLimit) {
            val level = 1 + ((todayTotal - dayLimit) / DAILY_STEP).toInt()
            if (level > st.dailyLevel) {
                due.add(Alert(AlertKind.DAILY, (todayTotal / Usage.MINUTE).toInt()))
                st = st.copy(dailyLevel = level)
            }
        }

        // 한 번에 하나만 보낸다. 나머지는 보낸 것으로 쳐서 바로 다시 울리지 않게 한다.
        return Decision(due.firstOrNull(), st)
    }
}
