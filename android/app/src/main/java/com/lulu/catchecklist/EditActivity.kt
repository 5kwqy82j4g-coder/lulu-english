package com.lulu.catchecklist

import android.app.AlertDialog
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.text.Editable
import android.text.InputFilter
import android.text.InputType
import android.text.TextWatcher
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import com.lulu.catchecklist.logic.Item
import com.lulu.catchecklist.logic.Palette
import com.lulu.catchecklist.logic.SeoulTime

/** 아이가 직접 고치는 화면: 할 일 목록, 이름, 도장 진동. */
class EditActivity : FormActivity() {
    private lateinit var store: Store
    private lateinit var itemsBox: LinearLayout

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

        val top = hRow()
        top.addView(Ui.text(this, "할 일 고치기", 28f, Ui.PINK), LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        val done = button("다 됐어요", primary = true)
        done.setOnClickListener { finish() }
        top.addView(done)
        col.addView(top)

        itemsBox = card(col, "내 할 일")
        buildItems()
        buildMe(card(col, "나"))
    }

    override fun onPause() {
        super.onPause()
        Alarms.scheduleReminders(this)
    }

    private fun buildMe(box: LinearLayout) {
        box.addView(body("내 이름 (고양이가 불러 줘요)", 16f))
        val name = EditText(this).apply {
            setText(store.childName)
            hint = "비워 두면 이름 없이 말해요"
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            typeface = Ui.jua(this@EditActivity)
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
    }

    // ---------- 할 일 목록 ----------

    private fun saveItems(list: List<Item>, rebuild: Boolean = true) {
        store.items = list
        Alarms.scheduleReminders(this)
        if (rebuild) buildItems()
    }

    private fun buildItems() {
        itemsBox.removeAllViews()
        itemsBox.addView(hint("글자를 누르면 고칠 수 있어요. 알림 시간을 정하면 고양이가 그 시간에 알려 줘요."))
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
            typeface = Ui.jua(this@EditActivity)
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
        r2.addView(time, gap())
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

}
