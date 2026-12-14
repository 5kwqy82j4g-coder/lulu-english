package com.lulu.catchecklist.logic

/** 기기 사용 기록에서 읽은 사건 하나 (안드로이드 API와 무관한 형태). */
data class UseEvent(val time: Long, val kind: Kind, val pkg: String = "", val key: String = "") {
    enum class Kind { START, STOP, ALL_STOP }
}

data class Interval(val start: Long, val end: Long, val pkg: String = "") {
    val length: Long get() = end - start
}

object Usage {
    const val MINUTE = 60_000L

    /**
     * 화면 하나만 앞에 있다고 보고 앱별 사용 구간을 만든다.
     * 새 화면이 열리면 열려 있던 다른 화면은 그 시각에 닫힌 것으로 본다.
     * 끝까지 닫히지 않은 화면은 [openEnd] 까지 쓴 것으로 본다.
     */
    fun intervals(events: List<UseEvent>, openEnd: Long): List<Interval> {
        val out = ArrayList<Interval>()
        val open = LinkedHashMap<String, Pair<Long, String>>()
        fun closeAll(t: Long, except: String? = null) {
            val it = open.entries.iterator()
            while (it.hasNext()) {
                val e = it.next()
                if (e.key == except) continue
                if (t > e.value.first) out.add(Interval(e.value.first, t, e.value.second))
                it.remove()
            }
        }
        for (e in events.sortedBy { it.time }) {
            when (e.kind) {
                UseEvent.Kind.START -> {
                    closeAll(e.time, except = e.key)
                    if (!open.containsKey(e.key)) open[e.key] = e.time to e.pkg
                }
                UseEvent.Kind.STOP -> {
                    val o = open.remove(e.key)
                    if (o != null && e.time > o.first) out.add(Interval(o.first, e.time, o.second))
                }
                UseEvent.Kind.ALL_STOP -> closeAll(e.time)
            }
        }
        closeAll(openEnd)
        return out.sortedBy { it.start }
    }

    /** 겹치거나 [gap] 이하로 떨어진 구간을 하나로 합친다. */
    fun merge(list: List<Interval>, gap: Long = 0L): List<Interval> {
        val sorted = list.filter { it.end > it.start }.sortedBy { it.start }
        val out = ArrayList<Interval>()
        for (iv in sorted) {
            val last = out.lastOrNull()
            if (last != null && iv.start - last.end <= gap) {
                out[out.size - 1] = Interval(last.start, maxOf(last.end, iv.end))
            } else {
                out.add(Interval(iv.start, iv.end))
            }
        }
        return out
    }

    /** [from, to) 안에 들어간 시간의 합. */
    fun total(merged: List<Interval>, from: Long, to: Long): Long {
        var sum = 0L
        for (iv in merged) {
            val s = maxOf(iv.start, from)
            val e = minOf(iv.end, to)
            if (e > s) sum += e - s
        }
        return sum
    }

    /** 앱별 사용 시간 (긴 순서). */
    fun perApp(list: List<Interval>, from: Long, to: Long): List<Pair<String, Long>> {
        val map = HashMap<String, Long>()
        for (iv in list) {
            val s = maxOf(iv.start, from)
            val e = minOf(iv.end, to)
            if (e > s) map[iv.pkg] = (map[iv.pkg] ?: 0L) + (e - s)
        }
        return map.entries.map { it.key to it.value }.sortedByDescending { it.second }
    }

    data class Session(val active: Boolean, val start: Long, val length: Long)

    /**
     * 지금 이어서 쓰고 있는 시간. [breakGap] 이상 쉬면 새로 센다.
     * 마지막 사용이 [activeSlack] 보다 오래 전이면 지금은 안 쓰는 것으로 본다.
     */
    fun session(list: List<Interval>, now: Long, breakGap: Long, activeSlack: Long = 90_000L): Session {
        val sessions = merge(list, breakGap)
        val last = sessions.lastOrNull() ?: return Session(false, 0L, 0L)
        val active = last.end >= now - activeSlack
        return if (active) Session(true, last.start, now - last.start) else Session(false, last.start, 0L)
    }
}
