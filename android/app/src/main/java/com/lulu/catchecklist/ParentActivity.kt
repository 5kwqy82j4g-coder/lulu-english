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

/** 어른 설정: 권한, 오늘 사용 시간, 알림 조건, 소리, 업데이트, 비밀번호. 비밀번호를 넣어야 열린다. */
class ParentActivity : FormActivity() {
    companion object {
        const val EXTRA_FIRST = "first"
        private const val REQ_NOTIF = 1
    }

    private lateinit var store: Store
    private lateinit var permBox: LinearLayout
    private lateinit var usageBox: LinearLayout
    private lateinit var watchBox: LinearLayout
    private lateinit var soundBox: LinearLayout
    private lateinit var updateBox: LinearLayout
    private var built = false


    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        store = Store(this)
        MainActivity.lightStatusBar(this)
        if (ParentGate.isUnlocked()) build()
        else ParentGate.ask(this, onOk = { build(); refresh() }, onCancel = { finish() })
    }

    private fun build() {
        built = true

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
        done.setOnClickListener { ParentGate.lock(); finish() }
        top.addView(done)
        col.addView(top)
        if (intent.getBooleanExtra(EXTRA_FIRST, false)) {
            col.addView(hint("처음 한 번만 아래 '권한' 칸의 버튼을 위에서부터 눌러 허용해 주세요. 이 화면은 아이에게 보이지 않아요. 다시 열 때는 체크리스트 맨 위 '오늘의 체크리스트' 글자를 3초 동안 꾹 누르고 비밀번호를 넣어요."), lp(top = 8f))
        }

        permBox = card(col, "권한")
        usageBox = card(col, "오늘 사용 시간")
        watchBox = card(col, "고양이 알림 조건")
        soundBox = card(col, "소리")
        updateBox = card(col, "앱 업데이트")
        buildMore(card(col, "그 밖에"))
        buildWatch()
        buildSound()
        buildUpdate()
    }

    override fun onResume() {
        super.onResume()
        if (built) refresh()
    }

    private fun refresh() {
        buildPerms()
        buildUsage()
        if (::updateBox.isInitialized) buildUpdate()
    }

    override fun onPause() {
        super.onPause()
        Alarms.scheduleReminders(this)
        WatchService.sync(this)
    }

    // ---------- 작은 부품 ----------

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
            box.addView(hint("사용 시간 알림, 할 일 알림, 다 했을 때 축하 소리가 각각 따로 나요. 영상이나 음악이 나오고 있으면 잠깐 작게 줄이고 울려요."), lp(top = 4f))
            box.addView(switchRow("무음·진동 모드에서도 크게 울리기", store.loudSound) { store.loudSound = it; buildSound() }, lp(top = 12f))
            box.addView(hint(if (store.loudSound)
                "알람 소리로 울려요. 소리 크기는 기기의 '알람' 음량을 따라요. 방해 금지 모드에서 알람을 허용해 두면 그때도 울려요."
            else
                "기기의 '알림' 음량을 따라요. 무음이나 진동 모드, 방해 금지 모드에서는 소리 없이 진동만 해요."), lp(top = 4f))
            val r = hRow()
            val a = button("사용 시간 소리")
            a.setOnClickListener { listen(SoundPlayer.Kind.ALERT) }
            val b = button("할 일 소리")
            b.setOnClickListener { listen(SoundPlayer.Kind.REMIND) }
            val c = button("축하 소리")
            c.setOnClickListener { listen(SoundPlayer.Kind.PARTY) }
            r.addView(a, wrap())
            r.addView(b, gap())
            r.addView(c, gap())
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

    // ---------- 그 밖에 ----------

    private fun buildMore(box: LinearLayout) {
        val pin = button("비밀번호 바꾸기")
        pin.setOnClickListener { ParentGate.change(this) }
        box.addView(pin, lp(w = ViewGroup.LayoutParams.WRAP_CONTENT))
        box.addView(hint("할 일 목록, 아이 이름, 도장 진동은 아이가 체크리스트의 '할 일 고치기'에서 직접 바꿀 수 있어요."), lp(top = 10f))
        val info = "사용 기록과 설정은 이 기기 안에만 저장돼요. 인터넷은 새 버전이 있는지 확인하고 받을 때만 써요."
        box.addView(hint(info), lp(top = 10f))
    }

    // ---------- 업데이트 ----------

    private fun buildUpdate() {
        val box = updateBox
        box.removeAllViews()
        box.addView(body("지금 버전: " + Updater.currentName(this), 16f))
        val st = Updater.status(this)
        box.addView(hint(st), lp(top = 2f))
        val r = hRow()
        val check = button("지금 확인")
        check.setOnClickListener {
            check.isEnabled = false
            check.text = "확인하는 중..."
            Updater.checkAsync(this, force = true) { runOnUiThread { if (!isFinishing) buildUpdate() } }
        }
        r.addView(check, wrap())
        if (Updater.readyFile(this) != null) {
            val inst = button("새 버전 설치", primary = true)
            inst.setOnClickListener { Updater.install(this) }
            r.addView(inst, gap())
        }
        box.addView(r, lp(top = 8f))
        if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
            val allow = button("이 앱의 업데이트 설치 허용")
            allow.setOnClickListener {
                tryStart(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")), appDetails())
            }
            box.addView(allow, lp(top = 8f, w = ViewGroup.LayoutParams.WRAP_CONTENT))
            box.addView(hint("새 버전을 설치하려면 '이 출처 허용'을 켜 주세요. 패밀리 링크를 쓰면 부모님 폰의 패밀리 링크 앱에서 허용해야 할 수 있어요."), lp(top = 4f))
        }
        box.addView(hint("하루에 한 번 새 버전을 확인해서, 있으면 미리 받아 두고 알림으로 알려 줘요. 설치 버튼은 한 번 눌러야 해요. 설정과 기록은 그대로 남아요."), lp(top = 8f))
    }
}
