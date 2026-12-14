package com.lulu.catchecklist

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.animation.OvershootInterpolator
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import com.lulu.catchecklist.logic.Item
import com.lulu.catchecklist.logic.Messages
import com.lulu.catchecklist.logic.Palette
import com.lulu.catchecklist.logic.SeoulTime
import java.util.Calendar
import kotlin.random.Random

class MainActivity : Activity() {
    private lateinit var store: Store
    private lateinit var root: FrameLayout
    private lateinit var list: LinearLayout
    private lateinit var meta: TextView
    private lateinit var next: TextView
    private lateinit var setupHint: TextView
    private lateinit var updateBtn: TextView
    private val handler = Handler(Looper.getMainLooper())
    private var shownDay = ""
    private var party: View? = null

    private fun dp(v: Float) = Ui.dp(this, v)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = Store(this)
        lightStatusBar(this)
        build()
        if (!store.introDone) {
            store.introDone = true
            startActivity(Intent(this, ParentActivity::class.java).putExtra(ParentActivity.EXTRA_FIRST, true))
        } else {
            handleUpdateIntent(intent)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleUpdateIntent(intent)
    }

    private fun handleUpdateIntent(i: Intent?) {
        if (i == null || !i.getBooleanExtra(EXTRA_UPDATE, false)) return
        i.removeExtra(EXTRA_UPDATE)
        if (Updater.readyFile(this) == null) return
        AlertDialog.Builder(this)
            .setTitle("새 버전이 있어요")
            .setMessage("지금 설치할까요? 할 일과 도장은 그대로 남아요.")
            .setPositiveButton("설치하기") { _, _ -> Updater.install(this) }
            .setNegativeButton("나중에", null)
            .show()
    }

    override fun onResume() {
        super.onResume()
        render()
        Alarms.scheduleReminders(this)
        WatchService.sync(this)
        Updater.checkAsync(this) { runOnUiThread { if (!isFinishing) showUpdateButton() } }
        handler.postDelayed(dayCheck, 60_000)
    }

    override fun onPause() {
        handler.removeCallbacks(dayCheck)
        super.onPause()
    }

    private val dayCheck = object : Runnable {
        override fun run() {
            if (SeoulTime.dayKey(System.currentTimeMillis()) != shownDay) render()
            handler.postDelayed(this, 60_000)
        }
    }

    // ---------- 화면 만들기 ----------

    private fun build() {
        root = FrameLayout(this)
        val scroll = ScrollView(this).apply { isFillViewport = true }
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(16f), dp(20f), dp(16f), dp(28f))
        }
        val maxW = dp(520f)
        val holder = FrameLayout(this)
        holder.addView(col, FrameLayout.LayoutParams(
            minOf(resources.displayMetrics.widthPixels, maxW), ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER_HORIZONTAL))
        scroll.addView(holder)

        col.addView(CatView(this), LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
            leftMargin = dp(36f); rightMargin = dp(36f)
        })
        val title = Ui.text(this, "오늘의 체크리스트", 34f, Ui.PINK).apply {
            gravity = Gravity.CENTER
            setShadowLayer(0.1f, 0f, dp(2f).toFloat(), 0xFFFFF3E6.toInt())
        }
        secretHold(title)
        col.addView(title, wrapCenter(top = 4f))
        meta = Ui.text(this, "", 17f, Ui.BROWN).apply { gravity = Gravity.CENTER }
        col.addView(meta, wrapCenter(top = 4f))
        next = Ui.text(this, "", 16f, Ui.BROWN).apply { gravity = Gravity.CENTER }
        col.addView(next, wrapCenter(top = 2f))

        list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        col.addView(list, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(14f) })

        val tools = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER }
        val reset = pillButton("처음부터 다시")
        reset.setOnClickListener { confirmReset() }
        val edit = pillButton("할 일 고치기")
        edit.setOnClickListener { startActivity(Intent(this, EditActivity::class.java)) }
        tools.addView(reset, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(48f)).apply { rightMargin = dp(10f) })
        tools.addView(edit, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(48f)))
        col.addView(tools, wrapCenter(top = 22f))

        updateBtn = pillButton("새 버전 설치하기").apply { visibility = View.GONE }
        updateBtn.setOnClickListener { Updater.install(this) }
        val ul = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER }
        ul.addView(updateBtn, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(44f)))
        col.addView(ul, wrapCenter(top = 12f))

        setupHint = Ui.text(this, "", 14f, Ui.SOFT).apply { gravity = Gravity.CENTER }
        col.addView(setupHint, wrapCenter(top = 10f))

        root.addView(scroll, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(root)
    }

    private fun wrapCenter(top: Float) = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(top) }

    private fun pillButton(label: String): TextView = Ui.text(this, label, 16f, Ui.INK).apply {
        gravity = Gravity.CENTER
        setPadding(dp(18f), 0, dp(18f), 0)
        background = Ui.round(Ui.BTN, dp(24f).toFloat(), dp(2f), Ui.LINE)
        isClickable = true
    }

    /** 어른만 아는 문: 제목 글자를 3초 동안 꾹 누르면 비밀번호를 묻는다. 아무 표시도 하지 않는다. */
    @SuppressLint("ClickableViewAccessibility")
    private fun secretHold(v: View) {
        val open = Runnable {
            ParentGate.ask(this, onOk = { startActivity(Intent(this, ParentActivity::class.java)) })
        }
        v.setOnTouchListener { _, e ->
            when (e.actionMasked) {
                MotionEvent.ACTION_DOWN -> handler.postDelayed(open, 3000)
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> handler.removeCallbacks(open)
            }
            true
        }
    }

    private fun showUpdateButton() {
        val ready = Updater.readyFile(this) != null
        updateBtn.visibility = if (ready) View.VISIBLE else View.GONE
    }

    // ---------- 그리기 ----------

    private fun render() {
        val now = System.currentTimeMillis()
        shownDay = SeoulTime.dayKey(now)
        val items = store.items
        val done = store.doneToday(now)
        list.removeAllViews()
        if (items.isEmpty()) {
            list.addView(Ui.text(this, "할 일이 없어요. '할 일 고치기'에서 추가해 주세요.", 17f, Ui.BROWN).apply { gravity = Gravity.CENTER })
        }
        items.forEachIndexed { i, it -> list.addView(row(it, i, done.contains(it.id))) }
        updateMeta(items, done, now)
        val needsSetup = store.watch.enabled && !Monitor.hasUsageAccess(this)
        setupHint.text = if (needsSetup) "고양이가 사용 시간을 보려면 어른이 '사용 정보 접근'을 허용해 줘야 해요" else ""
        setupHint.visibility = if (needsSetup) View.VISIBLE else View.GONE
        showUpdateButton()
        if (items.isNotEmpty() && items.all { done.contains(it.id) } && !store.celebratedToday(now) && party == null) {
            store.markCelebrated(now)
            handler.postDelayed({ showParty() }, 400)
        }
    }

    private fun dateText(now: Long): String {
        val c = Calendar.getInstance(SeoulTime.TZ).apply { timeInMillis = now }
        val dow = arrayOf("일", "월", "화", "수", "목", "금", "토")[c.get(Calendar.DAY_OF_WEEK) - 1]
        return "${c.get(Calendar.MONTH) + 1}월 ${c.get(Calendar.DAY_OF_MONTH)}일 ${dow}요일"
    }

    private fun updateMeta(items: List<Item>, done: Set<String>, now: Long) {
        val n = items.count { done.contains(it.id) }
        val prog = if (items.isNotEmpty() && n == items.size) "다 했어요!" else "${items.size}개 중 ${n}개 했어요"
        meta.text = dateText(now) + " · " + prog
        val nowMin = SeoulTime.minuteOfDay(now)
        val upcoming = items.filter { !done.contains(it.id) }
            .mapNotNull { item -> SeoulTime.parse(item.time)?.let { m -> item to m } }
            .filter { it.second >= nowMin }
            .minByOrNull { it.second }
        next.text = upcoming?.let { "다음 할 일: ${it.first.text} · ${SeoulTime.spoken(it.second)}" } ?: ""
        next.visibility = if (upcoming == null) View.GONE else View.VISIBLE
    }

    private fun row(item: Item, index: Int, isDone: Boolean): View {
        val dark = Palette.dark(item.color)
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(0, dp(5f), 0, dp(5f))
            isClickable = true
            contentDescription = item.text + if (isDone) ", 했어요" else ", 아직 안 했어요"
        }
        row.addView(Ui.text(this, "${index + 1}", 34f, dark).apply {
            gravity = Gravity.CENTER
            setShadowLayer(0.1f, 0f, dp(2f).toFloat(), 0xB3FFFFFF.toInt())
        }, LinearLayout.LayoutParams(dp(38f), ViewGroup.LayoutParams.WRAP_CONTENT))

        val r1 = dp(16f).toFloat(); val r2 = dp(30f).toFloat()
        val pill = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            minimumHeight = dp(60f)
            setPadding(dp(16f), dp(6f), dp(14f), dp(6f))
            background = GradientDrawable().apply {
                setColor(Palette.light(item.color))
                cornerRadii = floatArrayOf(r1, r1, r2, r2, r2, r2, r1, r1)
            }
            elevation = dp(2f).toFloat()
        }
        doodleRes(item.doodle)?.let { res ->
            pill.addView(ImageView(this).apply { setImageResource(res); setColorFilter(dark) },
                LinearLayout.LayoutParams(dp(24f), dp(24f)).apply { rightMargin = dp(6f) })
        }
        pill.addView(Ui.text(this, item.text, 28f, Ui.INK, Ui.gaegu(this)).apply { maxLines = 2 },
            LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        SeoulTime.parse(item.time)?.let { m ->
            pill.addView(Ui.text(this, SeoulTime.spoken(m), 13f, Ui.SOFT))
        }
        row.addView(pill, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply { leftMargin = dp(4f); rightMargin = dp(10f) })

        val stamp = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.WHITE)
                setStroke(dp(2.5f), dark, dp(5f).toFloat(), dp(4f).toFloat())
            }
        }
        val paw = ImageView(this).apply {
            setImageResource(R.drawable.ic_paw)
            setColorFilter(dark)
            rotation = -14f
            visibility = if (isDone) View.VISIBLE else View.INVISIBLE
        }
        stamp.addView(paw, FrameLayout.LayoutParams(dp(42f), dp(42f), Gravity.CENTER))
        row.addView(stamp, LinearLayout.LayoutParams(dp(58f), dp(58f)))
        pill.alpha = if (isDone) 0.75f else 1f

        row.setOnClickListener { toggle(item, row, pill, paw, stamp) }
        return row
    }

    private fun doodleRes(d: String): Int? = when (d) {
        "heart" -> R.drawable.dd_heart
        "cloud" -> R.drawable.dd_cloud
        "moon" -> R.drawable.dd_moon
        "star" -> R.drawable.dd_star
        else -> null
    }

    // ---------- 체크 ----------

    private fun toggle(item: Item, row: View, pill: View, paw: View, stamp: View) {
        val now = System.currentTimeMillis()
        val nowDone = !store.doneToday(now).contains(item.id)
        store.setDone(item.id, nowDone, now)
        Notifier.cancel(this, Notifier.reminderId(item.id))
        if (nowDone) {
            paw.visibility = View.VISIBLE
            paw.scaleX = 0f; paw.scaleY = 0f
            paw.animate().scaleX(1f).scaleY(1f).setDuration(380).setInterpolator(OvershootInterpolator(3f)).start()
            pill.alpha = 0.75f
            buzz()
            burst(stamp)
        } else {
            paw.visibility = View.INVISIBLE
            pill.alpha = 1f
            store.clearCelebrated()
        }
        row.contentDescription = item.text + if (nowDone) ", 했어요" else ", 아직 안 했어요"
        val items = store.items
        val done = store.doneToday(now)
        updateMeta(items, done, now)
        Alarms.scheduleReminders(this)
        if (nowDone && items.isNotEmpty() && items.all { done.contains(it.id) } && !store.celebratedToday(now)) {
            store.markCelebrated(now)
            handler.postDelayed({ showParty() }, 600)
        }
    }

    private fun buzz() {
        if (!store.vibrate) return
        val v = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator ?: return
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                v.vibrate(VibrationEffect.createOneShot(35, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                v.vibrate(35)
            }
        } catch (e: Exception) { }
    }

    /** 도장 자리에서 하트와 발바닥이 퐁퐁 튀어나온다. */
    private fun burst(from: View) {
        val loc = IntArray(2); from.getLocationInWindow(loc)
        val rl = IntArray(2); root.getLocationInWindow(rl)
        val cx = loc[0] - rl[0] + from.width / 2f
        val cy = loc[1] - rl[1] + from.height / 2f
        val size = dp(22f)
        repeat(7) { i ->
            val iv = ImageView(this).apply {
                setImageResource(if (i % 2 == 0) R.drawable.ic_heart else R.drawable.ic_paw)
                if (i % 2 == 1) setColorFilter(0xFFE5709F.toInt())
            }
            root.addView(iv, FrameLayout.LayoutParams(size, size))
            iv.x = cx - size / 2f; iv.y = cy - size / 2f
            val a = Random.nextDouble(0.0, Math.PI * 2)
            val d = dp(50f + Random.nextFloat() * 50f)
            iv.animate().translationXBy((Math.cos(a) * d).toFloat()).translationYBy((Math.sin(a) * d).toFloat())
                .rotation(Random.nextFloat() * 80 - 40).alpha(0f).setDuration(700)
                .withEndAction { root.removeView(iv) }.start()
        }
    }

    private fun confirmReset() {
        AlertDialog.Builder(this)
            .setTitle("처음부터 다시 할까요?")
            .setMessage("오늘 찍은 발바닥 도장을 모두 지워요.")
            .setPositiveButton("지우기") { _, _ ->
                store.clearDone(); store.clearCelebrated(); render(); Alarms.scheduleReminders(this)
            }
            .setNegativeButton("그대로 두기", null)
            .show()
    }

    // ---------- 축하 ----------

    private fun showParty() {
        if (party != null || isFinishing) return
        val layer = FrameLayout(this).apply { setBackgroundColor(0x99000000.toInt()); isClickable = true }
        val confetti = ConfettiView(this)
        layer.addView(confetti, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(22f), dp(12f), dp(22f), dp(24f))
            background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(0xFFF2B873.toInt(), 0xFFE9B47A.toInt())).apply { cornerRadius = dp(32f).toFloat() }
            elevation = dp(12f).toFloat()
        }
        card.addView(CatView(this).apply { happy = true }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
            leftMargin = dp(20f); rightMargin = dp(20f); topMargin = dp(8f)
        })
        card.addView(Ui.text(this, "다 했다!", 36f, Ui.PINK).apply { gravity = Gravity.CENTER }, wrapCenter(6f))
        card.addView(Ui.text(this, Messages.call(store.childName) + "오늘 할 일을 모두 끝냈어.\n정말 최고야!", 19f, Ui.INK).apply { gravity = Gravity.CENTER }, wrapCenter(4f))
        val ok = pillButton("고마워!").apply { background = Ui.round(Color.WHITE, dp(24f).toFloat(), dp(2f), 0xFFF3C2CF.toInt()) }
        card.addView(ok, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(50f)).apply { topMargin = dp(16f) })
        val w = minOf(resources.displayMetrics.widthPixels - dp(40f), dp(380f))
        layer.addView(card, FrameLayout.LayoutParams(w, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER))
        root.addView(layer, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        party = layer
        card.scaleX = 0.6f; card.scaleY = 0.6f; card.alpha = 0f
        card.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(450).setInterpolator(OvershootInterpolator(2f)).start()
        confetti.start()
        buzz()
        SoundPlayer.play(this, SoundPlayer.Kind.PARTY)
        Notifier.cancel(this, Notifier.ID_PARTY)
        ok.setOnClickListener {
            confetti.stop()
            root.removeView(layer)
            party = null
        }
    }

    companion object {
        const val EXTRA_UPDATE = "update"

        fun lightStatusBar(a: Activity) {
            if (Build.VERSION.SDK_INT >= 23) {
                @Suppress("DEPRECATION")
                a.window.decorView.systemUiVisibility = a.window.decorView.systemUiVisibility or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
            }
        }
    }
}
