package com.lulu.catchecklist

import android.app.Activity
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.widget.Toast
import androidx.core.content.pm.PackageInfoCompat
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.atomic.AtomicBoolean

/**
 * 새 버전 확인과 설치.
 * GitHub 공개 릴리스(태그 cat-android)의 설명에 적힌 versionCode, sha256 과
 * cat-checklist.apk 파일만 본다. 사용 기록은 보내지 않는다 (요청은 GET 한 번).
 */
object Updater {
    private const val API = "https://api.github.com/repos/5kwqy82j4g-coder/lulu-english/releases/tags/cat-android"
    private const val DOWNLOAD_PREFIX = "https://github.com/5kwqy82j4g-coder/lulu-english/releases/download/cat-android/"
    private const val ASSET = "cat-checklist.apk"
    private const val INTERVAL = 12 * 60 * 60_000L
    private const val MAX_BYTES = 40L * 1024 * 1024
    private val running = AtomicBoolean(false)

    fun currentCode(ctx: Context): Long = try {
        PackageInfoCompat.getLongVersionCode(ctx.packageManager.getPackageInfo(ctx.packageName, 0))
    } catch (e: Exception) { 0L }

    fun currentName(ctx: Context): String = try {
        ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName ?: ""
    } catch (e: Exception) { "" }

    fun status(ctx: Context): String {
        val store = Store(ctx)
        val last = store.updLastCheck
        val whenText = if (last == 0L) "아직 확인 안 했어요" else {
            val mins = ((System.currentTimeMillis() - last) / 60_000L).coerceAtLeast(0)
            "마지막 확인: " + when {
                mins < 1 -> "방금"
                mins < 60 -> "${mins}분 전"
                mins < 60 * 24 -> "${mins / 60}시간 전"
                else -> "${mins / 60 / 24}일 전"
            }
        }
        val msg = store.updMsg
        return if (msg.isEmpty()) whenText else "$msg · $whenText"
    }

    /** 받아 둔 새 버전 파일. 없거나 이미 설치됐으면 null. */
    fun readyFile(ctx: Context): File? {
        val store = Store(ctx)
        val code = store.updReadyCode
        val dir = File(ctx.filesDir, "update")
        if (code <= currentCode(ctx)) {
            if (code != 0L) { store.updReadyCode = 0L; dir.deleteRecursively() }
            return null
        }
        val f = File(dir, "cat-$code.apk")
        return if (f.isFile) f else null
    }

    fun readyName(ctx: Context): String = Store(ctx).updReadyName

    fun checkAsync(ctx: Context, force: Boolean = false, done: (() -> Unit)? = null) {
        val app = ctx.applicationContext
        val store = Store(app)
        if (!force && System.currentTimeMillis() - store.updLastCheck < INTERVAL) { done?.invoke(); return }
        if (!running.compareAndSet(false, true)) { done?.invoke(); return }
        Thread {
            try {
                check(app, store)
            } catch (e: Exception) {
                store.updMsg = "확인하지 못했어요 (인터넷 연결을 봐 주세요)"
            } finally {
                running.set(false)
                done?.invoke()
            }
        }.start()
    }

    private fun open(url: String, accept: String): HttpURLConnection =
        (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 15_000
            readTimeout = 60_000
            instanceFollowRedirects = true
            setRequestProperty("User-Agent", "cat-checklist-android")
            setRequestProperty("Accept", accept)
        }

    private fun check(ctx: Context, store: Store) {
        store.updLastCheck = System.currentTimeMillis()
        val c = open(API, "application/vnd.github+json")
        val code = c.responseCode
        if (code == 404) {
            c.disconnect()
            store.updMsg = "올라온 새 버전이 없어요"
            return
        }
        if (code != 200) {
            c.disconnect()
            store.updMsg = "확인하지 못했어요 (잠시 뒤에 다시)"
            return
        }
        val json = c.inputStream.bufferedReader().use { it.readText() }
        c.disconnect()
        val o = JSONObject(json)
        val body = o.optString("body")
        val newCode = Regex("versionCode\\s*[:=]\\s*(\\d+)").find(body)?.groupValues?.get(1)?.toLongOrNull()
        val sha = Regex("sha256\\s*[:=]\\s*([0-9a-fA-F]{64})").find(body)?.groupValues?.get(1)?.lowercase()
        val name = Regex("versionName\\s*[:=]\\s*([0-9][0-9.]*)").find(body)?.groupValues?.get(1) ?: ""
        if (newCode == null || sha == null) {
            store.updMsg = "새 버전 정보를 읽지 못했어요"
            return
        }
        if (newCode <= currentCode(ctx)) {
            readyFile(ctx)
            store.updMsg = "최신 버전이에요"
            return
        }
        var url: String? = null
        val assets = o.optJSONArray("assets")
        if (assets != null) for (i in 0 until assets.length()) {
            val a = assets.getJSONObject(i)
            if (a.optString("name") == ASSET) url = a.optString("browser_download_url")
        }
        if (url == null || !url.startsWith(DOWNLOAD_PREFIX)) {
            store.updMsg = "새 버전 파일을 찾지 못했어요"
            return
        }
        val dir = File(ctx.filesDir, "update").apply { mkdirs() }
        val f = File(dir, "cat-$newCode.apk")
        if (!(f.isFile && sha256(f) == sha)) {
            dir.listFiles()?.forEach { it.delete() }
            val tmp = File(dir, "download.tmp")
            download(url, tmp)
            if (sha256(tmp) != sha) {
                tmp.delete()
                store.updMsg = "받은 파일이 맞지 않아서 지웠어요"
                return
            }
            if (!tmp.renameTo(f)) { tmp.delete(); store.updMsg = "파일을 저장하지 못했어요"; return }
        }
        // 받은 파일이 정말 이 앱의 더 새 버전인지 한 번 더 본다 (서명은 설치할 때 기기가 확인)
        val info = ctx.packageManager.getPackageArchiveInfo(f.path, 0)
        if (info == null || info.packageName != ctx.packageName || PackageInfoCompat.getLongVersionCode(info) != newCode) {
            f.delete()
            store.updMsg = "받은 파일이 이 앱이 아니어서 지웠어요"
            return
        }
        store.updReadyCode = newCode
        store.updReadyName = name.ifEmpty { info.versionName ?: "" }
        store.updMsg = "새 버전 ${store.updReadyName}을 받아 뒀어요"
        if (store.updNotifiedCode != newCode) {
            store.updNotifiedCode = newCode
            Notifier.update(ctx, store.updReadyName)
        }
    }

    private fun download(url: String, out: File) {
        val c = open(url, "application/octet-stream")
        try {
            if (c.responseCode != 200) throw IllegalStateException("http " + c.responseCode)
            var total = 0L
            c.inputStream.use { input ->
                out.outputStream().use { o ->
                    val buf = ByteArray(32 * 1024)
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        total += n
                        if (total > MAX_BYTES) throw IllegalStateException("too big")
                        o.write(buf, 0, n)
                    }
                }
            }
        } finally {
            c.disconnect()
        }
    }

    private fun sha256(f: File): String {
        val md = MessageDigest.getInstance("SHA-256")
        f.inputStream().use { input ->
            val buf = ByteArray(32 * 1024)
            while (true) {
                val n = input.read(buf)
                if (n < 0) break
                md.update(buf, 0, n)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    /** 받아 둔 새 버전을 설치한다. 기기가 "업데이트할까요?"를 한 번 묻는다. */
    fun install(a: Activity) {
        val f = readyFile(a)
        if (f == null) {
            Toast.makeText(a, "설치할 새 버전이 없어요", Toast.LENGTH_SHORT).show()
            return
        }
        if (Build.VERSION.SDK_INT >= 26 && !a.packageManager.canRequestPackageInstalls()) {
            Toast.makeText(a, "'이 출처 허용'을 켜야 설치할 수 있어요. 어른에게 부탁해 주세요.", Toast.LENGTH_LONG).show()
            try {
                a.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.packageName)))
            } catch (e: Exception) { }
            return
        }
        val app = a.applicationContext
        Toast.makeText(a, "새 버전을 준비하는 중이에요", Toast.LENGTH_SHORT).show()
        Thread {
            try {
                val pi = app.packageManager.packageInstaller
                val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
                params.setAppPackageName(app.packageName)
                val id = pi.createSession(params)
                val session = pi.openSession(id)
                try {
                    session.openWrite("cat-checklist", 0, f.length()).use { out ->
                        f.inputStream().use { it.copyTo(out) }
                        session.fsync(out)
                    }
                    var flags = PendingIntent.FLAG_UPDATE_CURRENT
                    if (Build.VERSION.SDK_INT >= 31) flags = flags or PendingIntent.FLAG_MUTABLE
                    val sender = PendingIntent.getBroadcast(app, id, Intent(app, InstallReceiver::class.java), flags)
                    session.commit(sender.intentSender)
                } finally {
                    session.close()
                }
            } catch (e: Exception) {
                a.runOnUiThread { Toast.makeText(app, "설치를 시작하지 못했어요", Toast.LENGTH_LONG).show() }
            }
        }.start()
    }
}

/** 설치 진행 결과. 기기가 확인을 바라면 확인 화면을 띄운다. */
class InstallReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -999)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                val confirm: Intent? = if (Build.VERSION.SDK_INT >= 33) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    intent.getParcelableExtra(Intent.EXTRA_INTENT)
                }
                if (confirm != null) {
                    confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    try { ctx.startActivity(confirm) } catch (e: Exception) { }
                }
            }
            PackageInstaller.STATUS_SUCCESS -> { }
            PackageInstaller.STATUS_FAILURE_ABORTED ->
                Toast.makeText(ctx, "설치를 취소했어요", Toast.LENGTH_SHORT).show()
            else -> {
                val msg = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE) ?: ""
                Toast.makeText(ctx, "설치하지 못했어요 $msg", Toast.LENGTH_LONG).show()
            }
        }
    }
}
