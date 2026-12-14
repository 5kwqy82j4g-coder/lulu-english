package com.lulu.catchecklist

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.util.TypedValue
import android.view.View
import android.widget.TextView
import kotlin.random.Random

object Ui {
    private var jua: Typeface? = null
    private var gaegu: Typeface? = null
    private fun load(ctx: Context, file: String): Typeface =
        try { Typeface.createFromAsset(ctx.assets, file) } catch (e: Exception) { Typeface.DEFAULT_BOLD }

    fun jua(ctx: Context): Typeface {
        val t = jua ?: load(ctx, "fonts/jua.ttf")
        jua = t
        return t
    }

    fun gaegu(ctx: Context): Typeface {
        val t = gaegu ?: load(ctx, "fonts/gaegu.ttf")
        gaegu = t
        return t
    }

    fun dp(ctx: Context, v: Float): Int = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, ctx.resources.displayMetrics).toInt()

    fun round(color: Int, radiusPx: Float, stroke: Int = 0, strokeColor: Int = Color.TRANSPARENT): GradientDrawable =
        GradientDrawable().apply {
            setColor(color)
            cornerRadius = radiusPx
            if (stroke > 0) setStroke(stroke, strokeColor)
        }

    fun text(ctx: Context, s: String, sp: Float, color: Int, font: Typeface = jua(ctx)): TextView = TextView(ctx).apply {
        text = s
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sp)
        setTextColor(color)
        typeface = font
    }

    const val INK = 0xFF3A2622.toInt()
    const val SOFT = 0xFF8A5A4A.toInt()
    const val BG = 0xFFFFE6EA.toInt()
    const val PINK = 0xFFD9548A.toInt()
    const val BTN = 0xFFFFF8F4.toInt()
    const val LINE = 0xFFEFC9C9.toInt()
    const val WOOD = 0xFFF2B873.toInt()
    const val BROWN = 0xFF6B3F22.toInt()
}

/** 웹 체크리스트의 고양이 얼굴을 그대로 그린다. 가끔 눈을 깜빡이고, happy 면 웃는 눈. */
class CatView(ctx: Context) : View(ctx) {
    var happy = false
        set(v) { field = v; invalidate() }
    private var blink = false
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val path = Path()
    private val rect = RectF()
    private val blinker = object : Runnable {
        override fun run() {
            blink = true; invalidate()
            postDelayed({ blink = false; invalidate() }, 160)
            postDelayed(this, 2500L + Random.nextLong(3000))
        }
    }

    override fun onAttachedToWindow() { super.onAttachedToWindow(); postDelayed(blinker, 2000) }
    override fun onDetachedFromWindow() { removeCallbacks(blinker); super.onDetachedFromWindow() }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val w = MeasureSpec.getSize(widthMeasureSpec)
        setMeasuredDimension(w, (w * 190f / 400f).toInt())
    }

    private fun fill(c: Int) { p.style = Paint.Style.FILL; p.color = c; p.alpha = Color.alpha(c) }
    private fun stroke(c: Int, w: Float) { p.style = Paint.Style.STROKE; p.color = c; p.strokeWidth = w; p.strokeCap = Paint.Cap.ROUND }

    override fun onDraw(c: Canvas) {
        val s = width / 400f
        c.save()
        c.scale(s, s)
        c.translate(0f, 6f)
        // 머리 위 리본 줄
        stroke(0xFFA97BD6.toInt(), 11f); path.reset(); path.moveTo(180f, 62f); path.quadTo(200f, -6f, 220f, 62f); c.drawPath(path, p)
        // 귀
        fill(0xFFF2B873.toInt()); path.reset(); path.moveTo(30f, 96f); path.lineTo(58f, 14f); path.quadTo(66f, 0f, 80f, 10f); path.lineTo(150f, 62f); path.close(); c.drawPath(path, p)
        path.reset(); path.moveTo(370f, 96f); path.lineTo(342f, 14f); path.quadTo(334f, 0f, 320f, 10f); path.lineTo(250f, 62f); path.close(); c.drawPath(path, p)
        fill(0xFFF7CFB0.toInt()); path.reset(); path.moveTo(58f, 76f); path.lineTo(70f, 30f); path.lineTo(116f, 62f); path.close(); c.drawPath(path, p)
        path.reset(); path.moveTo(342f, 76f); path.lineTo(330f, 30f); path.lineTo(284f, 62f); path.close(); c.drawPath(path, p)
        // 얼굴
        fill(0xFFF2B873.toInt()); rect.set(0f, 58f, 400f, 180f); c.drawRoundRect(rect, 34f, 34f, p)
        // 이마 줄무늬
        fill(0xFFE5894A.toInt())
        rect.set(171f, 58f, 184f, 96f); c.drawRoundRect(rect, 6.5f, 6.5f, p)
        rect.set(193.5f, 58f, 206.5f, 104f); c.drawRoundRect(rect, 6.5f, 6.5f, p)
        rect.set(216f, 58f, 229f, 96f); c.drawRoundRect(rect, 6.5f, 6.5f, p)
        // 볼
        fill(0x8CF59BB3.toInt()); rect.set(72f, 135f, 112f, 157f); c.drawOval(rect, p); rect.set(288f, 135f, 328f, 157f); c.drawOval(rect, p)
        // 눈
        if (happy || blink) {
            stroke(0xFF2B211D.toInt(), 10f)
            path.reset(); path.moveTo(112f, 120f); path.quadTo(138f, if (happy) 88f else 120f, 164f, 120f); c.drawPath(path, p)
            path.reset(); path.moveTo(236f, 120f); path.quadTo(262f, if (happy) 88f else 120f, 288f, 120f); c.drawPath(path, p)
        } else {
            fill(0xFF2B211D.toInt()); c.drawCircle(138f, 114f, 27f, p); c.drawCircle(262f, 114f, 27f, p)
            fill(Color.WHITE); c.drawCircle(148f, 104f, 8.5f, p); c.drawCircle(272f, 104f, 8.5f, p)
        }
        // 코와 입
        fill(0xFF3A2622.toInt()); path.reset(); path.moveTo(187f, 136f); path.quadTo(200f, 128f, 213f, 136f); path.quadTo(207f, 151f, 200f, 153f); path.quadTo(193f, 151f, 187f, 136f); path.close(); c.drawPath(path, p)
        stroke(0xFF3A2622.toInt(), 4.5f)
        path.reset(); path.moveTo(200f, 152f); path.quadTo(194f, 166f, 182f, 161f); c.drawPath(path, p)
        path.reset(); path.moveTo(200f, 152f); path.quadTo(206f, 166f, 218f, 161f); c.drawPath(path, p)
        // 수염
        stroke(0xFF3A2622.toInt(), 7f)
        c.drawLine(104f, 142f, 26f, 128f, p); c.drawLine(104f, 156f, 24f, 162f, p)
        c.drawLine(296f, 142f, 374f, 128f, p); c.drawLine(296f, 156f, 376f, 162f, p)
        c.restore()
    }
}

/** 축하할 때 떨어지는 발바닥과 하트. */
class ConfettiView(ctx: Context) : View(ctx) {
    private class Bit(var x: Float, var y: Float, val speed: Float, val spin: Float, var rot: Float, val color: Int, val heart: Boolean, val size: Float)
    private val bits = ArrayList<Bit>()
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val path = Path()
    private val colors = intArrayOf(0xFFE5709F.toInt(), 0xFF8D68D6.toInt(), 0xFF4A98D8.toInt(), 0xFFE9802F.toInt(), 0xFFFF7FA8.toInt())
    private var anim: ValueAnimator? = null
    private var last = 0L

    fun start() {
        post {
            bits.clear()
            val d = resources.displayMetrics.density
            repeat(34) { i ->
                bits.add(Bit(Random.nextFloat() * width, -Random.nextFloat() * height, (120 + Random.nextFloat() * 160) * d,
                    Random.nextFloat() * 240 - 120, Random.nextFloat() * 360, colors[i % colors.size], i % 2 == 0, (14 + Random.nextFloat() * 12) * d))
            }
            last = System.nanoTime()
            anim?.cancel()
            anim = ValueAnimator.ofFloat(0f, 1f).apply {
                duration = 6000
                repeatCount = ValueAnimator.INFINITE
                addUpdateListener { step() }
                start()
            }
        }
    }

    fun stop() { anim?.cancel(); anim = null }
    override fun onDetachedFromWindow() { stop(); super.onDetachedFromWindow() }

    private fun step() {
        val now = System.nanoTime()
        val dt = ((now - last) / 1e9f).coerceAtMost(0.05f)
        last = now
        for (b in bits) {
            b.y += b.speed * dt
            b.rot += b.spin * dt
            if (b.y > height + b.size) { b.y = -b.size; b.x = Random.nextFloat() * width }
        }
        invalidate()
    }

    override fun onDraw(c: Canvas) {
        for (b in bits) {
            p.color = b.color
            c.save()
            c.translate(b.x, b.y)
            c.rotate(b.rot)
            val s = b.size / 40f
            c.scale(s, s)
            path.reset()
            if (b.heart) {
                path.moveTo(20f, 34f)
                path.cubicTo(6f, 26f, 2f, 18f, 6f, 11f)
                path.cubicTo(10f, 5f, 18f, 6f, 20f, 12f)
                path.cubicTo(22f, 6f, 30f, 5f, 34f, 11f)
                path.cubicTo(38f, 18f, 34f, 26f, 20f, 34f)
                path.close()
                c.translate(-20f, -20f)
                c.drawPath(path, p)
            } else {
                c.translate(-20f, -20f)
                c.drawOval(10.5f, 18f, 29.5f, 34f, p)
                c.drawOval(5f, 11.5f, 13f, 21.5f, p)
                c.drawOval(11.5f, 4.8f, 19.5f, 15.2f, p)
                c.drawOval(20.5f, 4.8f, 28.5f, 15.2f, p)
                c.drawOval(27f, 11.5f, 35f, 21.5f, p)
            }
            c.restore()
        }
    }
}
