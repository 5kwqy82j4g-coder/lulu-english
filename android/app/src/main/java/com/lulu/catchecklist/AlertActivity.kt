package com.lulu.catchecklist

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.LinearLayout

/** 고양이 알림을 누르면 열리는 큰 고양이 화면. */
class AlertActivity : Activity() {
    companion object {
        const val EXTRA_TITLE = "title"
        const val EXTRA_BODY = "body"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        MainActivity.lightStatusBar(this)
        val dp = { v: Float -> Ui.dp(this, v) }
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(28f), dp(28f), dp(28f), dp(28f))
            setBackgroundColor(Ui.BG)
        }
        val cat = CatView(this)
        col.addView(cat, LinearLayout.LayoutParams(minOf(resources.displayMetrics.widthPixels - dp(80f), dp(360f)), ViewGroup.LayoutParams.WRAP_CONTENT))
        col.addView(Ui.text(this, intent.getStringExtra(EXTRA_TITLE) ?: "고양이가 왔다냥", 32f, Ui.PINK).apply { gravity = Gravity.CENTER },
            LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(18f) })
        col.addView(Ui.text(this, intent.getStringExtra(EXTRA_BODY) ?: "", 21f, Ui.INK).apply { gravity = Gravity.CENTER; setLineSpacing(0f, 1.2f) },
            LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(10f) })
        val ok = Ui.text(this, "알았어!", 22f, Color.WHITE).apply {
            gravity = Gravity.CENTER
            setPadding(dp(36f), 0, dp(36f), 0)
            background = Ui.round(Ui.PINK, dp(30f).toFloat())
            isClickable = true
            setOnClickListener { finish() }
        }
        col.addView(ok, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(60f)).apply { topMargin = dp(28f) })
        setContentView(col)

        // 고양이가 통통 튄다
        ObjectAnimator.ofFloat(cat, "translationY", 0f, -dp(16f).toFloat(), 0f).apply {
            duration = 900
            repeatCount = ValueAnimator.INFINITE
            start()
        }
    }
}
