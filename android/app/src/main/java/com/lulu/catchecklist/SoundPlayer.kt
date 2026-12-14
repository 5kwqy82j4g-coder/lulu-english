package com.lulu.catchecklist

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock

/**
 * 앱에 들어 있는 알림 소리를 직접 튼다 (기기 안의 파일만, SFX Kit by Wyzowl, CC0).
 * - 보통: 알림 소리 크기를 따르고, 무음·진동 모드면 울리지 않는다.
 * - 크게 울리기: 알람 소리로 울려서 무음·진동 모드에서도 들린다.
 */
object SoundPlayer {
    enum class Kind(val res: Int) { ALERT(R.raw.snd_alert), REMIND(R.raw.snd_remind), PARTY(R.raw.snd_party) }

    private val main = Handler(Looper.getMainLooper())
    private var current: MediaPlayer? = null
    private var focus: Any? = null

    @Volatile private var busyUntil = 0L

    /** 지금 설정이면 소리가 날지. */
    fun willSound(ctx: Context, store: Store = Store(ctx)): Boolean {
        if (!store.sound) return false
        if (store.loudSound) return true
        val am = ctx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return false
        return am.ringerMode == AudioManager.RINGER_MODE_NORMAL && am.getStreamVolume(AudioManager.STREAM_NOTIFICATION) > 0
    }

    /** 설정에 맞게 소리를 낸다. force면 무음 모드 확인 없이 (미리 듣기용, 그래도 크게 울리기 설정은 따름). */
    fun play(ctx: Context, kind: Kind, force: Boolean = false) {
        val app = ctx.applicationContext
        val store = Store(app)
        if (!force && !willSound(app, store)) return
        busyUntil = SystemClock.elapsedRealtime() + 3500
        main.post { start(app, kind, store.loudSound) }
    }

    /** 방송 수신기가 끝나기 전에 소리가 끝날 때까지 기다린다 (최대 maxMs). 메인 스레드에서 부르지 말 것. */
    fun awaitQuiet(maxMs: Long = 4000) {
        val end = SystemClock.elapsedRealtime() + maxMs
        while (true) {
            val now = SystemClock.elapsedRealtime()
            if (now >= busyUntil || now >= end) return
            try { Thread.sleep(minOf(200L, end - now)) } catch (e: InterruptedException) { return }
        }
    }

    private fun start(ctx: Context, kind: Kind, loud: Boolean) {
        stop(ctx)
        val usage = if (loud) AudioAttributes.USAGE_ALARM else AudioAttributes.USAGE_NOTIFICATION
        val attrs = AudioAttributes.Builder()
            .setUsage(usage)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val am = ctx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        val session = am?.generateAudioSessionId() ?: 0
        val mp = try { MediaPlayer.create(ctx, kind.res, attrs, session) } catch (e: Exception) { null }
        if (mp == null) { busyUntil = 0L; return }
        current = mp
        requestFocus(am, attrs, loud)
        mp.setOnCompletionListener { stop(ctx) }
        mp.setOnErrorListener { _, _, _ -> stop(ctx); true }
        try {
            mp.start()
            busyUntil = SystemClock.elapsedRealtime() + mp.duration.coerceIn(500, 5000) + 300
        } catch (e: Exception) {
            stop(ctx)
            return
        }
        // 혹시 끝 신호가 오지 않아도 6초 뒤엔 정리한다
        main.postDelayed({ if (current === mp) stop(ctx) }, 6000)
    }

    private fun stop(ctx: Context) {
        val mp = current
        current = null
        if (mp != null) {
            try { mp.stop() } catch (e: Exception) { }
            try { mp.release() } catch (e: Exception) { }
        }
        abandonFocus(ctx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager)
        busyUntil = 0L
    }

    /** 영상이나 음악이 나오고 있으면 잠깐 작게 줄여서 고양이 소리가 들리게 한다. */
    @Suppress("DEPRECATION")
    private fun requestFocus(am: AudioManager?, attrs: AudioAttributes, loud: Boolean) {
        am ?: return
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(attrs)
                    .setOnAudioFocusChangeListener { }
                    .build()
                am.requestAudioFocus(req)
                focus = req
            } else {
                val stream = if (loud) AudioManager.STREAM_ALARM else AudioManager.STREAM_NOTIFICATION
                am.requestAudioFocus(null, stream, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                focus = true
            }
        } catch (e: Exception) { }
    }

    @Suppress("DEPRECATION")
    private fun abandonFocus(am: AudioManager?) {
        val f = focus ?: return
        focus = null
        am ?: return
        try {
            if (Build.VERSION.SDK_INT >= 26 && f is AudioFocusRequest) am.abandonAudioFocusRequest(f)
            else am.abandonAudioFocus(null)
        } catch (e: Exception) { }
    }
}
