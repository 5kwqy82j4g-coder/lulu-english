package com.lulu.catchecklist.logic

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class LogicTest {
    private val M = Usage.MINUTE
    private fun start(t: Long, pkg: String, cls: String = "Main") = UseEvent(t, UseEvent.Kind.START, pkg, "$pkg/$cls")
    private fun stop(t: Long, pkg: String, cls: String = "Main") = UseEvent(t, UseEvent.Kind.STOP, pkg, "$pkg/$cls")

    @Test fun intervalsPairStartStop() {
        val iv = Usage.intervals(listOf(start(0, "a"), stop(10 * M, "a"), start(12 * M, "b"), stop(20 * M, "b")), 100 * M)
        assertEquals(2, iv.size)
        assertEquals(10 * M, iv[0].length)
        assertEquals("b", iv[1].pkg)
    }

    @Test fun newStartClosesOtherOpenScreen() {
        // a 의 멈춤 기록이 빠져도 b 가 열린 순간 닫힌다
        val iv = Usage.intervals(listOf(start(0, "a"), start(5 * M, "b"), stop(9 * M, "b")), 100 * M)
        assertEquals(listOf(5 * M, 4 * M), iv.map { it.length })
    }

    @Test fun screenOffClosesEverything() {
        val iv = Usage.intervals(listOf(start(0, "a"), UseEvent(7 * M, UseEvent.Kind.ALL_STOP)), 100 * M)
        assertEquals(7 * M, iv.single().length)
    }

    @Test fun openScreenRunsUntilNow() {
        val iv = Usage.intervals(listOf(start(3 * M, "a")), 10 * M)
        assertEquals(7 * M, iv.single().length)
    }

    @Test fun totalClipsToRange() {
        val merged = Usage.merge(listOf(Interval(0, 10 * M), Interval(5 * M, 20 * M), Interval(30 * M, 40 * M)))
        assertEquals(2, merged.size)
        assertEquals(20 * M, Usage.total(merged, 5 * M, 35 * M))
    }

    @Test fun sessionContinuesOverShortBreak() {
        val list = listOf(Interval(0, 20 * M), Interval(22 * M, 40 * M))
        val s = Usage.session(list, 40 * M, Rules.BREAK_GAP)
        assertTrue(s.active)
        assertEquals(40 * M, s.length)
    }

    @Test fun sessionRestartsAfterLongBreak() {
        val list = listOf(Interval(0, 20 * M), Interval(30 * M, 40 * M))
        val s = Usage.session(list, 40 * M, Rules.BREAK_GAP)
        assertEquals(30 * M, s.start)
        assertEquals(10 * M, s.length)
    }

    @Test fun sessionInactiveWhenIdle() {
        val s = Usage.session(listOf(Interval(0, 20 * M)), 30 * M, Rules.BREAK_GAP)
        assertFalse(s.active)
    }

    private val noNight = WatchSettings(nightOn = false)

    @Test fun continuousAlertOncePerSessionThenRepeats() {
        val s = noNight.copy(dailyOn = false, continuousMin = 30)
        val sess = Usage.Session(true, 0, 31 * M)
        val d1 = Rules.evaluate(31 * M, 600, "d", 0, sess, s, AlertState(day = "d"))
        assertEquals(AlertKind.CONTINUOUS, d1.alert?.kind)
        val d2 = Rules.evaluate(33 * M, 600, "d", 0, sess.copy(length = 33 * M), s, d1.state)
        assertNull(d2.alert)
        val d3 = Rules.evaluate(41 * M, 600, "d", 0, sess.copy(length = 41 * M), s, d2.state)
        assertNotNull(d3.alert)
    }

    @Test fun noAlertWhenNotUsing() {
        val d = Rules.evaluate(0, 22 * 60, "d", 999 * M, Usage.Session(false, 0, 0), WatchSettings(), AlertState())
        assertNull(d.alert)
    }

    @Test fun dailyAlertStepsEvery30Minutes() {
        val s = noNight.copy(continuousOn = false, dailyMin = 120)
        val sess = Usage.Session(true, 0, M)
        val d1 = Rules.evaluate(0, 600, "d", 121 * M, sess, s, AlertState(day = "d"))
        assertEquals(AlertKind.DAILY, d1.alert?.kind)
        assertNull(Rules.evaluate(0, 600, "d", 140 * M, sess, s, d1.state).alert)
        assertNotNull(Rules.evaluate(0, 600, "d", 151 * M, sess, s, d1.state).alert)
        // 날짜가 바뀌면 다시 센다
        assertEquals(0, Rules.evaluate(0, 600, "e", 10 * M, sess, s, d1.state).state.dailyLevel)
    }

    @Test fun nightWindowWrapsMidnight() {
        assertTrue(Rules.inWindow(22 * 60, 21 * 60, 7 * 60))
        assertTrue(Rules.inWindow(3 * 60, 21 * 60, 7 * 60))
        assertFalse(Rules.inWindow(12 * 60, 21 * 60, 7 * 60))
        assertFalse(Rules.inWindow(7 * 60, 21 * 60, 7 * 60))
    }

    @Test fun nightWinsAndOthersAreMarked() {
        val sess = Usage.Session(true, 0, 40 * M)
        val d = Rules.evaluate(40 * M, 22 * 60, "d", 200 * M, sess, WatchSettings(), AlertState(day = "d"))
        assertEquals(AlertKind.NIGHT, d.alert?.kind)
        assertNull(Rules.evaluate(41 * M, 22 * 60, "d", 201 * M, sess.copy(length = 41 * M), WatchSettings(), d.state).alert)
    }

    @Test fun koreanCallParticle() {
        assertEquals("하늘아, ", Messages.call("하늘"))
        assertEquals("민지야, ", Messages.call("민지"))
        assertEquals("Amy야, ", Messages.call("Amy"))
        assertEquals("", Messages.call("  "))
    }

    @Test fun seoulTimeHelpers() {
        // 2026-12-14 00:30 KST = 2026-12-13 15:30 UTC
        val t = 1_797_175_800_000L
        assertEquals("2026-12-14", SeoulTime.dayKey(t))
        assertEquals(30, SeoulTime.minuteOfDay(t))
        val at = SeoulTime.nextAt(20 * 60, t, skipToday = false)
        assertEquals(20 * 60, SeoulTime.minuteOfDay(at))
        assertEquals("2026-12-14", SeoulTime.dayKey(at))
        assertEquals("2026-12-15", SeoulTime.dayKey(SeoulTime.nextAt(20 * 60, t, skipToday = true)))
        assertEquals("오후 8:05", SeoulTime.spoken(20 * 60 + 5))
        assertEquals(20 * 60 + 5, SeoulTime.parse("20:05"))
        assertNull(SeoulTime.parse("24:00"))
        assertEquals("1시간 5분", SeoulTime.duration(65))
    }

    @Test fun messagesUseNameAndMinutes() {
        val (title, body) = Messages.alert(Alert(AlertKind.DAILY, 125), "하늘", kotlin.random.Random(1))
        assertTrue(title.isNotEmpty())
        assertTrue(body.startsWith("하늘아, "))
        assertTrue(body.contains("2시간 5분"))
    }
}
