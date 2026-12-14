package com.lulu.catchecklist

import android.app.Activity
import android.app.AlertDialog
import android.os.SystemClock
import android.text.InputFilter
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Toast
import java.security.MessageDigest
import java.security.SecureRandom

/** 어른 설정 앞의 비밀번호 문. 한 번 열면 15분 동안 다시 묻지 않는다 (앱이 꺼지면 다시 묻는다). */
object ParentGate {
    private const val WINDOW = 15 * 60_000L
    private const val MAX_FAILS = 5
    private const val LOCK_MS = 60_000L
    private var unlockedAt = 0L

    fun isUnlocked() = unlockedAt != 0L && SystemClock.elapsedRealtime() - unlockedAt < WINDOW
    fun lock() { unlockedAt = 0L }
    private fun unlock() { unlockedAt = SystemClock.elapsedRealtime() }

    fun hasPin(store: Store) = store.pinHash.isNotEmpty() && store.pinSalt.isNotEmpty()

    fun ask(a: Activity, onOk: () -> Unit, onCancel: () -> Unit = {}) {
        val store = Store(a)
        if (!hasPin(store)) create(a, "어른 비밀번호 만들기", onOk, onCancel) else enter(a, store, onOk, onCancel)
    }

    fun change(a: Activity) = create(a, "새 비밀번호", { Toast.makeText(a, "비밀번호를 바꿨어요", Toast.LENGTH_SHORT).show() }, {})

    private fun field(a: Activity, hint: String) = EditText(a).apply {
        this.hint = hint
        inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_VARIATION_PASSWORD
        filters = arrayOf(InputFilter.LengthFilter(6))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 22f)
        gravity = Gravity.CENTER
        isSingleLine = true
    }

    private fun boxOf(a: Activity, vararg fields: EditText) = LinearLayout(a).apply {
        orientation = LinearLayout.VERTICAL
        val pad = Ui.dp(a, 20f)
        setPadding(pad, Ui.dp(a, 8f), pad, 0)
        fields.forEach { addView(it) }
    }

    private fun create(a: Activity, title: String, onOk: () -> Unit, onCancel: () -> Unit) {
        val f1 = field(a, "숫자 4~6자리")
        val f2 = field(a, "한 번 더")
        val d = AlertDialog.Builder(a)
            .setTitle(title)
            .setMessage("어른 설정을 열 때 쓸 비밀번호예요. 아이에게는 알려 주지 마세요.")
            .setView(boxOf(a, f1, f2))
            .setPositiveButton("저장", null)
            .setNegativeButton("취소") { _, _ -> onCancel() }
            .setOnCancelListener { onCancel() }
            .create()
        d.setOnShowListener {
            d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                val p1 = f1.text.toString()
                val p2 = f2.text.toString()
                when {
                    p1.length < 4 -> f1.error = "4자리 이상 넣어 주세요"
                    p1 != p2 -> f2.error = "두 번 넣은 숫자가 달라요"
                    else -> {
                        val store = Store(a)
                        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }.joinToString("") { "%02x".format(it) }
                        store.pinSalt = salt
                        store.pinHash = hash(salt, p1)
                        store.pinFails = 0
                        store.pinLockUntil = 0L
                        unlock()
                        d.dismiss()
                        onOk()
                    }
                }
            }
        }
        d.show()
    }

    private fun enter(a: Activity, store: Store, onOk: () -> Unit, onCancel: () -> Unit) {
        val wait = store.pinLockUntil - System.currentTimeMillis()
        if (wait > 0 && wait <= LOCK_MS) {
            Toast.makeText(a, "잠시 뒤에 다시 해 주세요", Toast.LENGTH_SHORT).show()
            onCancel()
            return
        }
        val f = field(a, "비밀번호")
        val d = AlertDialog.Builder(a)
            .setTitle("어른 비밀번호")
            .setView(boxOf(a, f))
            .setPositiveButton("열기", null)
            .setNegativeButton("닫기") { _, _ -> onCancel() }
            .setOnCancelListener { onCancel() }
            .create()
        d.setOnShowListener {
            d.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener {
                if (hash(store.pinSalt, f.text.toString()) == store.pinHash) {
                    store.pinFails = 0
                    unlock()
                    d.dismiss()
                    onOk()
                } else {
                    val fails = store.pinFails + 1
                    f.setText("")
                    if (fails >= MAX_FAILS) {
                        store.pinFails = 0
                        store.pinLockUntil = System.currentTimeMillis() + LOCK_MS
                        d.dismiss()
                        Toast.makeText(a, "1분 뒤에 다시 해 주세요", Toast.LENGTH_SHORT).show()
                        onCancel()
                    } else {
                        store.pinFails = fails
                        f.error = "비밀번호가 달라요"
                    }
                }
            }
        }
        d.show()
    }

    private fun hash(salt: String, pin: String): String =
        MessageDigest.getInstance("SHA-256").digest((salt + ":" + pin).toByteArray()).joinToString("") { "%02x".format(it) }
}
