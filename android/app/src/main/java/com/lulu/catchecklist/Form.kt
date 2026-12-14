package com.lulu.catchecklist

import android.app.Activity
import android.app.AlertDialog
import android.app.TimePickerDialog
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.view.Gravity
import android.view.ViewGroup
import android.widget.CompoundButton
import android.widget.LinearLayout
import android.widget.Switch
import android.widget.TextView
import com.lulu.catchecklist.logic.SeoulTime

/** 설정 화면들이 같이 쓰는 작은 부품. */
abstract class FormActivity : Activity() {
    protected fun dp(v: Float) = Ui.dp(this, v)

    protected fun lp(top: Float = 0f, w: Int = ViewGroup.LayoutParams.MATCH_PARENT) =
        LinearLayout.LayoutParams(w, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(top) }

    protected fun card(parent: LinearLayout, title: String): LinearLayout {
        parent.addView(Ui.text(this, title, 20f, Ui.INK), lp(top = 20f))
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14f), dp(10f), dp(14f), dp(14f))
            background = Ui.round(Ui.BTN, dp(20f).toFloat(), dp(1.5f), Ui.LINE)
        }
        parent.addView(box, lp(top = 6f))
        return box
    }

    protected fun hint(s: String) = Ui.text(this, s, 14f, Ui.SOFT).apply { setLineSpacing(0f, 1.15f) }

    protected fun body(s: String, sp: Float = 16f) = Ui.text(this, s, sp, Ui.INK)

    protected fun button(label: String, primary: Boolean = false): TextView = Ui.text(this, label, 15f, if (primary) Color.WHITE else Ui.INK).apply {
        gravity = Gravity.CENTER
        minHeight = dp(42f)
        setPadding(dp(14f), dp(6f), dp(14f), dp(6f))
        background = if (primary) Ui.round(Ui.PINK, dp(21f).toFloat()) else Ui.round(Color.WHITE, dp(21f).toFloat(), dp(1.5f), Ui.LINE)
        isClickable = true
    }

    protected fun hRow(): LinearLayout = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }

    protected fun wrap() = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT)

    protected fun gap(left: Float = 6f) = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(left) }

    protected fun tryStart(vararg intents: Intent) {
        for (i in intents) {
            try { startActivity(i); return } catch (e: ActivityNotFoundException) { } catch (e: SecurityException) { }
        }
    }

    protected fun switchRow(label: String, on: Boolean, onChange: (Boolean) -> Unit): LinearLayout {
        val row = hRow()
        row.addView(body(label, 17f), LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        val sw = Switch(this).apply { isChecked = on }
        sw.setOnCheckedChangeListener { _: CompoundButton, c: Boolean -> onChange(c) }
        row.addView(sw)
        return row
    }

    protected fun pickMinutes(title: String, options: IntArray, onPick: (Int) -> Unit) {
        val labels = options.map { SeoulTime.duration(it) }.toTypedArray()
        AlertDialog.Builder(this).setTitle(title).setItems(labels) { _, which -> onPick(options[which]) }.show()
    }

    protected fun pickTime(minute: Int, allowOff: Boolean, onPick: (Int?) -> Unit) {
        val d = TimePickerDialog(this, { _, h, m -> onPick(h * 60 + m) }, minute / 60, minute % 60, false)
        if (allowOff) d.setButton(AlertDialog.BUTTON_NEUTRAL, "알림 끄기") { _, _ -> onPick(null) }
        d.show()
    }
}
