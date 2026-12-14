package com.lulu.catchecklist

import android.Manifest
import android.app.Activity
import android.app.AlertDialog
import android.app.TimePickerDialog
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.text.Editable
import android.text.InputFilter
import android.text.InputType
import android.text.TextWatcher
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.CompoundButton
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import com.lulu.catchecklist.logic.Alert
import com.lulu.catchecklist.logic.AlertKind
import com.lulu.catchecklist.logic.Item
import com.lulu.catchecklist.logic.Messages
import com.lulu.catchecklist.logic.Palette
import com.lulu.catchecklist.logic.SeoulTime
import com.lulu.catchecklist.logic.Usage
import com.lulu.catchecklist.logic.WatchSettings

/** 어른 설정: 권한, 오늘 사용 시간, 알림 조건, 할 일 목록. */
class ParentActivity : Activity() {
    companion object {
        const val EXTRA_FIRST = "first"
        private const val REQ_NOTIF = 1
    }

    private lateinit var store: Store
    private lateinit var permBox: LinearLayout
    private lateinit var usageBox: LinearLayout
    private lateinit var watchBox: LinearLayout
    private lateinit var soundBox: LinearLayout
    private lateinit var itemsBox: LinearLayout

    private fun dp(v: Float) = Ui.dp(this, v)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = Store(this)
        MainActivity.lightStatusBar(this)

        val scroll = ScrollView(this)
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16f), dp(16f), dp(16f), dp(32f))
        }
        scroll.addView(col)
        setContentView(scroll)

        val top = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        top.addView(Ui.text(this, "어른 설정", 28f, Ui.PINK), LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        val done = button("완료", primary = true)
        done.setOnClickListener { finish() }
        top.addView(done)
        col.addView(top)
        if (intent.getBooleanExtra(EXTRA_FIRST, false)) {
            col.addView(hint("처음 한 번만 아래 '권한' 칸의 버튼을 위에서부터 눌러 허용해 주세요. 이 화면은 체크리스트의 '어른 설정 (꾹)' 버튼을 1초 넘게 누르면 다시 열려요."), lp(top = 8f))
        }

        permBox = card(col, "권한")
        usageBox = card(col, "오늘 사용 시간")
        watchBox = card(col, "고양이 알림 조건")
        soundBox = card(col, "소리")
        itemsBox = card(col, "할 일 목록")
        buildMore(card(col, "그 밖에"))
        buildWatch()
        buildSound()
        buildItems()
    }

    override fun onResume() {
        super.onResume()
        buildPerms()
        buildUsage()
    }

    override fun onPause() {
        super.onPause()
        Alarms.scheduleReminders(this)
        WatchService.sync(this)
    }

    // ---------- 작은 부품 ----------

    private fun lp(top: Float = 0f, w: Int = ViewGroup.LayoutParams.MATCH_PARENT) =
        LinearLayout.LayoutParams(w, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(top) }

    private fun card(parent: LinearLayout, title: String): LinearLayout {
        parent.addView(Ui.text(this, title, 20f, Ui.INK), lp(top = 20f))
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14f), dp(10f), dp(14f), dp(14f))
            background = Ui.round(Ui.BTN, dp(20f).toFloat(), dp(1.5f), Ui.LINE)
        }
        parent.addView(box, lp(top = 6f))
        return box
    }

    private fun hint(s: String) = Ui.text(this, s, 14f, Ui.SOFT).apply { setLineSpacing(0f, 1.15f) }

    private fun body(s: String, sp: Float = 16f) = Ui.text(this, s, sp, Ui.INK)

    private fun button(label: String, primary: Boolean = false): TextView = Ui.text(this, label, 15f, if (primary) Color.WHITE else Ui.INK).apply {
        gravity = Gravity.CENTER
        minHeight = dp(42f)
        setPadding(dp(14f), dp(6f), dp(14f), dp(6f))
        background = if (primary) Ui.round(Ui.PINK, dp(21f).toFloat()) else Ui.round(Color.WHITE, dp(21f).toFloat(), dp(1.5f), Ui.LINE)
        isClickable = true
    }

    private fun hRow(): LinearLayout = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }

    private fun wrap() = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT)

    private fun tryStart(vararg intents: Intent) {
        for (i in intents) {
            try { startActivity(i); return } catch (e: ActivityNotFoundException) { } catch (e: SecurityException) { }
        }
    }

    private fun appDetails() = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))

    // ---------- 권한 ----------

    private fun notifGranted(): Boolean {
        val runtime = Build.VERSION.SDK_INT < 33 ||
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        return runtime && Notifier.enabled(this)
    }

    private fun batteryFree(): Boolean {
        if (Build.VERSION.SDK_INT < 23) return true
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(packageName)
    }

    private fun buildPerms() {
        permBox.removeAllViews()
        permRow("1. 알림 보내기", "고양이 알림과 할 일 알림을 띄워요", notifGranted()) {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), REQ_NOTIF)
            } else if (Build.VERSION.SDK_INT >= 26) {
                tryStart(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName), appDetails())
            } else {
                tryStart(appDetails())
            }
        }
        permRow("2. 사용 정보 접근", "목록에서 '고양이 체크리스트'를 찾아 켜 주세요. 사용 시간을 보려면 꼭 필요해요", Monitor.hasUsageAccess(this)) {
            tryStart(
                Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, Uri.parse("package:$packageName")),
                Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS),
                appDetails(),
            )
        }
        if (Build.VERSION.SDK_INT >= 23) {
            permRow("3. 배터리 최적화 제외", "꺼진 화면에서도 알람과 지켜보기가 멈추지 않게 해요", batteryFree()) {
                @Suppress("BatteryLife")
                val req = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))
                tryStart(req, Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS), appDetails())
            }
        }
        if (Build.VERSION.SDK_INT in 31..32) {
            permRow("4. 정확한 알람", "할 일 알림이 제시간에 울리게 해요", Alarms.canExact(this)) {
                tryStart(Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:$packageName")), appDetails())
            }
        }
        if (Build.MANUFACTURER.equals("samsung", ignoreCase = true)) {
            permBox.addView(hint("삼성 기기라면: 설정 > 배터리 > 백그라운드 사용 제한 > '절전 예외 앱'에 고양이 체크리스트를 넣어 주세요."), lp(top = 10f))
        }
    }

    private fun permRow(title: String, desc: String, ok: Boolean, action: () -> Unit) {
        val row = hRow()
        val texts = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        texts.addView(body(title, 17f))
        texts.addView(hint(desc))
        row.addView(texts, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply { rightMargin = dp(8f) })
        if (ok) {
            row.addView(Ui.text(this, "허용됨", 15f, 0xFF3E8E2E.toInt()))
        } else {
            val b = button("허용하기", primary = true)
            b.setOnClickListener { action() }
            row.addView(b)
        }
        permBox.addView(row, lp(top = 8f))
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_NOTIF) {
            buildPerms()
            if (!notifGranted() && Build.VERSION.SDK_INT >= 33 && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) {
                tryStart(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName), appDetails())
            }
        }
    }

    // ---------- 오늘 사용 시간 ----------

    private fun buildUsage() {
        usageBox.removeAllViews()
        if (!Monitor.hasUsageAccess(this)) {
            usageBox.addView(hint("'사용 정보 접근'을 허용하면 오늘 얼마나 썼는지 여기서 볼 수 있어요."))
            return
        }
        usageBox.addView(hint("계산하는 중..."))
        Thread {
            val snap = try { Monitor.snapshot(this) } catch (e: Exception) { null }
            val labels = snap?.apps?.take(5)?.map { Monitor.appLabel(this, it.first) to it.second }
            runOnUiThread {
                if (isFinishing) return@runOnUiThread
                usageBox.removeAllViews()
                if (snap == null) {
                    usageBox.addView(hint("기록을 읽지 못했어요."))
                    return@runOnUiThread
                }
                val total = (snap.todayMs / Usage.MINUTE).toInt()
                usageBox.addView(body("오늘 화면 시간: " + SeoulTime.duration(total), 19f))
                if (snap.session.active) {
                    usageBox.addView(body("지금 이어서 쓴 시간: " + SeoulTime.duration((snap.session.length / Usage.MINUTE).toInt())), lp(top = 2f))
                }
                if (!labels.isNullOrEmpty()) {
                    usageBox.addView(hint("많이 쓴 앱"), lp(top = 8f))
                    for ((name, ms) in labels) {
                        val m = (ms / Usage.MINUTE).toInt()
                        if (m < 1) continue
                        usageBox.addView(body("· $name  " + SeoulTime.duration(m), 15f))
                    }
                }
                usageBox.addView(hint("이 기기에서 쓴 시간만 세요. 홈 화면에 있던 시간도 들어가요."), lp(top = 8f))
            }
        }.start()
    }

    // ---------- 알림 조건 ----------

    private fun saveWatch(s: WatchSettings) {
        store.watch = s
        WatchService.sync(this)
    }

    private fun switchRow(label: String, on: Boolean, onChange: (Boolean) -> Unit): LinearLayout {
        val row = hRow()
        row.addView(body(label, 17f), LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        val sw = Switch(this).apply { isChecked = on }
        sw.setOnCheckedChangeListener { _: CompoundButton, c: Boolean -> onChange(c) }
        row.addView(sw)
        return row
    }

    private fun pickMinutes(title: String, options: IntArray, onPick: (Int) -> Unit) {
        val labels = options.map { SeoulTime.duration(it) }.toTypedArray()
        AlertDialog.Builder(this).setTitle(title).setItems(labels) { _, which -> onPick(options[which]) }.show()
    }

    private fun pickTime(minute: Int, allowOff: Boolean, onPick: (Int?) -> Unit) {
        val d = TimePickerDialog(this, { _, h, m -> onPick(h * 60 + m) }, minute / 60, minute % 60, false)
        if (allowOff) d.setButton(AlertDialog.BUTTON_NEUTRAL, "알림 끄기") { _, _ -> onPick(null) }
        d.show()
    }

    private fun buildWatch() {
        watchBox.removeAllViews()
        val s = store.watch
        watchBox.addView(switchRow("사용 시간 지켜보기", s.enabled) { saveWatch(store.watch.copy(enabled = it)); buildWatch() })
        if (!s.enabled) {
            watchBox.addView(hint("꺼 두면 사용 시간 알림이 오지 않아요. 할 일 알림은 그대로 울려요."), lp(top = 4f))
            return
        }
        watchBox.addView(hint("켜 두면 알림 줄에 작은 고양이 알림이 계속 떠 있어요. 그래야 앱이 꺼져도 뒤에서 지켜볼 수 있어요."), lp(top = 2f))

        // 계속 쓰는 시간
        watchBox.addView(switchRow("계속 쓰는 시간", s.continuousOn) { saveWatch(store.watch.copy(continuousOn = it)); buildWatch() }, lp(top = 14f))
        if (s.continuousOn) {
            val r = hRow()
            val b = button(SeoulTime.duration(s.continuousMin) + " 넘으면")
            b.setOnClickListener {
                pickMinutes("몇 분 넘게 계속 쓰면 알릴까요?", intArrayOf(10, 15, 20, 30, 40, 45, 60, 90, 120)) {
                    saveWatch(store.watch.copy(continuousMin = it)); buildWatch()
                }
            }
            r.addView(b, wrap())
            watchBox.addView(r, lp(top = 4f))
            watchBox.addView(hint("5분 넘게 쉬면 처음부터 다시 세요. 계속 쓰면 10분마다 다시 알려요."), lp(top = 4f))
        }

        // 하루 총 사용
        watchBox.addView(switchRow("하루 총 사용 시간", s.dailyOn) { saveWatch(store.watch.copy(dailyOn = it)); buildWatch() }, lp(top = 14f))
        if (s.dailyOn) {
            val r = hRow()
            val b = button(SeoulTime.duration(s.dailyMin) + " 넘으면")
            b.setOnClickListener {
                pickMinutes("하루에 얼마나 넘게 쓰면 알릴까요?", intArrayOf(30, 60, 90, 120, 150, 180, 240, 300)) {
                    saveWatch(store.watch.copy(dailyMin = it)); buildWatch()
                }
            }
            r.addView(b, wrap())
            watchBox.addView(r, lp(top = 4f))
            watchBox.addView(hint("넘은 뒤에도 30분 더 쓸 때마다 다시 알려요. 한국 시간 자정에 새로 세요."), lp(top = 4f))
        }

        // 밤 시간
        watchBox.addView(switchRow("밤에 쓸 때", s.nightOn) { saveWatch(store.watch.copy(nightOn = it)); buildWatch() }, lp(top = 14f))
        if (s.nightOn) {
            val r = hRow()
            val from = button(SeoulTime.spoken(s.nightStart) + "부터")
            from.setOnClickListener { pickTime(s.nightStart, false) { m -> if (m != null) { saveWatch(store.watch.copy(nightStart = m)); buildWatch() } } }
            val to = button(SeoulTime.spoken(s.nightEnd) + "까지")
            to.setOnClickListener { pickTime(s.nightEnd, false) { m -> if (m != null) { saveWatch(store.watch.copy(nightEnd = m)); buildWatch() } } }
            r.addView(from, wrap())
            r.addView(to, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(8f) })
            watchBox.addView(r, lp(top = 4f))
            watchBox.addView(hint("이 시간에 화면을 쓰면 15분마다 알려요."), lp(top = 4f))
        }

        val test = button("고양이 알림 미리 보기")
        test.setOnClickListener {
            val (t, b) = Messages.alert(Alert(AlertKind.CONTINUOUS, s.continuousMin), store.childName)
            Notifier.alert(this, t, b)
        }
        watchBox.addView(test, lp(top = 16f, w = ViewGroup.LayoutParams.WRAP_CONTENT))
    }

    // ---------- 소리 ----------

    private fun buildSound() {
        val box = soundBox
        box.removeAllViews()
        box.addView(switchRow("알림에 고양이 소리", store.sound) { store.sound = it; buildSound() })
        if (store.sound) {
            box.addView(hint("사용 시간 알림은 \"야옹 야옹\", 할 일 알림은 \"띠링띠링 미야\", 다 하면 축하 소리가 나요. 영상이나 음악이 나오고 있으면 잠깐 작게 줄이고 울려요."), lp(top = 4f))
            box.addView(switchRow("무음·진동 모드에서도 크게 울리기", store.loudSound) { store.loudSound = it; buildSound() }, lp(top = 12f))
            box.addView(hint(if (store.loudSound)
                "알람 소리로 울려요. 소리 크기는 기기의 '알람' 음량을 따라요. 방해 금지 모드에서 알람을 허용해 두면 그때도 울려요."
            else
                "기기의 '알림' 음량을 따라요. 무음이나 진동 모드, 방해 금지 모드에서는 소리 없이 진동만 해요."), lp(top = 4f))
            val r = hRow()
            val a = button("야옹 들어 보기")
            a.setOnClickListener { listen(SoundPlayer.Kind.ALERT) }
            val b = button("할 일 소리")
            b.setOnClickListener { listen(SoundPlayer.Kind.REMIND) }
            val c = button("축하 소리")
            c.setOnClickListener { listen(SoundPlayer.Kind.PARTY) }
            r.addView(a, wrap())
            r.addView(b, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(6f) })
            r.addView(c, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(6f) })
            box.addView(r, lp(top = 10f))
        } else {
            box.addView(hint("소리 없이 진동과 알림만 보여요."), lp(top = 4f))
        }
    }

    private fun listen(kind: SoundPlayer.Kind) {
        if (!SoundPlayer.willSound(this, store)) {
            Toast.makeText(this, "지금 무음·진동 모드이거나 알림 음량이 0이라서 소리가 안 나요. '크게 울리기'를 켜면 들려요.", Toast.LENGTH_LONG).show()
        }
        SoundPlayer.play(this, kind, force = true)
    }

    // ---------- 할 일 목록 ----------

    private fun saveItems(list: List<Item>, rebuild: Boolean = true) {
        store.items = list
        Alarms.scheduleReminders(this)
        if (rebuild) buildItems()
    }

    private fun buildItems() {
        itemsBox.removeAllViews()
        itemsBox.addView(hint("이름을 누르면 고칠 수 있어요. 알림 시간을 정하면 앱이 꺼져 있어도 그 시간에 알려 줘요."))
        val items = store.items
        items.forEachIndexed { i, item -> itemsBox.addView(itemEditor(items, i, item), lp(top = 12f)) }
        if (items.size < Palette.MAX_ITEMS) {
            val add = button("+ 할 일 추가")
            add.setOnClickListener {
                val cur = store.items
                val color = Palette.next(cur.lastOrNull()?.color ?: "purple")
                saveItems(cur + Item(store.newId(), "새 할 일", color, "heart"))
            }
            itemsBox.addView(add, lp(top = 14f, w = ViewGroup.LayoutParams.WRAP_CONTENT))
        } else {
            itemsBox.addView(hint("할 일은 ${Palette.MAX_ITEMS}개까지 넣을 수 있어요."), lp(top = 12f))
        }
    }

    private fun itemEditor(items: List<Item>, index: Int, item: Item): View {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(10f), dp(8f), dp(10f), dp(10f))
            background = Ui.round(Palette.light(item.color), dp(16f).toFloat())
        }
        val r1 = hRow()
        r1.addView(Ui.text(this, "${index + 1}", 22f, Palette.dark(item.color)), LinearLayout.LayoutParams(dp(26f), ViewGroup.LayoutParams.WRAP_CONTENT))
        val edit = EditText(this).apply {
            setText(item.text)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
            typeface = Ui.jua(this@ParentActivity)
            setTextColor(Ui.INK)
            filters = arrayOf(InputFilter.LengthFilter(20))
            inputType = InputType.TYPE_CLASS_TEXT
            isSingleLine = true
            background = Ui.round(Color.WHITE, dp(10f).toFloat())
            setPadding(dp(10f), dp(8f), dp(10f), dp(8f))
        }
        edit.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
            override fun afterTextChanged(s: Editable?) {
                val t = s?.toString()?.trim().orEmpty()
                if (t.isEmpty()) return
                saveItems(store.items.map { if (it.id == item.id) it.copy(text = t) else it }, rebuild = false)
            }
        })
        r1.addView(edit, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        box.addView(r1)

        val r2 = hRow()
        val swatch = View(this).apply {
            background = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(Palette.dark(item.color)); setStroke(dp(2f), Color.WHITE) }
            contentDescription = "색 바꾸기: " + (Palette.COLORS[item.color]?.third ?: "")
            isClickable = true
            setOnClickListener { saveItems(store.items.map { if (it.id == item.id) it.copy(color = Palette.next(it.color)) else it }) }
        }
        r2.addView(swatch, LinearLayout.LayoutParams(dp(34f), dp(34f)).apply { rightMargin = dp(6f) })
        val doodle = button(Palette.DOODLES[item.doodle] ?: "그림 없음")
        doodle.setOnClickListener { saveItems(store.items.map { if (it.id == item.id) it.copy(doodle = Palette.nextDoodle(it.doodle)) else it }) }
        r2.addView(doodle, wrap())
        val minute = SeoulTime.parse(item.time)
        val time = button(if (minute == null) "알림 없음" else "알림 " + SeoulTime.spoken(minute))
        time.setOnClickListener {
            pickTime(minute ?: (20 * 60), allowOff = true) { m ->
                saveItems(store.items.map { if (it.id == item.id) it.copy(time = if (m == null) "" else SeoulTime.format(m)) else it })
            }
        }
        r2.addView(time, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(6f) })
        box.addView(r2, lp(top = 8f))

        val r3 = hRow()
        val up = button("▲ 위로")
        up.isEnabled = index > 0; up.alpha = if (index > 0) 1f else 0.4f
        up.setOnClickListener { move(index, -1) }
        val down = button("▼ 아래로")
        down.isEnabled = index < items.size - 1; down.alpha = if (index < items.size - 1) 1f else 0.4f
        down.setOnClickListener { move(index, 1) }
        val del = button("삭제")
        del.setTextColor(0xFFC0392B.toInt())
        del.setOnClickListener {
            AlertDialog.Builder(this)
                .setTitle("'${item.text}'을(를) 지울까요?")
                .setPositiveButton("지우기") { _, _ -> saveItems(store.items.filter { it.id != item.id }) }
                .setNegativeButton("그대로 두기", null)
                .show()
        }
        r3.addView(up, wrap())
        r3.addView(down, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(6f) })
        r3.addView(View(this), LinearLayout.LayoutParams(0, 1, 1f))
        r3.addView(del, wrap())
        box.addView(r3, lp(top = 8f))
        return box
    }

    private fun move(index: Int, by: Int) {
        val list = store.items.toMutableList()
        val j = index + by
        if (j !in list.indices) return
        val t = list[index]; list[index] = list[j]; list[j] = t
        saveItems(list)
    }

    // ---------- 그 밖에 ----------

    private fun buildMore(box: LinearLayout) {
        box.addView(body("아이 이름 (알림에서 불러 줘요)", 16f))
        val name = EditText(this).apply {
            setText(store.childName)
            hint = "비워 두면 이름 없이 말해요"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            typeface = Ui.jua(this@ParentActivity)
            filters = arrayOf(InputFilter.LengthFilter(10))
            isSingleLine = true
            background = Ui.round(Color.WHITE, dp(10f).toFloat(), dp(1.5f), Ui.LINE)
            setPadding(dp(10f), dp(8f), dp(10f), dp(8f))
        }
        name.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
            override fun afterTextChanged(s: Editable?) { store.childName = s?.toString().orEmpty() }
        })
        box.addView(name, lp(top = 4f))
        box.addView(switchRow("도장 찍을 때 진동", store.vibrate) { store.vibrate = it }, lp(top = 12f))
        val info = "기록과 설정은 이 기기 안에만 저장돼요. 이 앱은 인터넷을 쓰지 않아서 밖으로 보내는 정보가 없어요.\n" +
            "버전 " + try { packageManager.getPackageInfo(packageName, 0).versionName } catch (e: Exception) { "" }
        box.addView(hint(info), lp(top = 12f))
    }
}
