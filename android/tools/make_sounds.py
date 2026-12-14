"""고양이 앱 소리를 직접 합성한다 (외부 녹음 없음 -> 라이선스 문제 없음)."""
import numpy as np, subprocess, sys, os, wave

SR = 44100

def interp(times, vals, t):
    return np.interp(t, times, vals)

def meow(dur, f0_t, f0_v, fmt, onset=0.08, vib=0.015, amp=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f0 = interp(f0_t, f0_v, t) * (1 + vib * np.sin(2 * np.pi * 6.0 * t) * np.clip(t / 0.15, 0, 1))
    phase = 2 * np.pi * np.cumsum(f0) / SR
    ft = fmt["t"]
    F = [interp(ft, fmt[k], t) for k in ("F1", "F2", "F3")]
    A = [interp(ft, fmt[k], t) for k in ("A1", "A2", "A3")]
    B = [100, 140, 220]
    fc = 700 + (9000 - 700) * np.clip(t / onset, 0, 1) ** 2   # "ㅁ" 소리: 처음엔 먹먹하게
    sig = np.zeros(n)
    for h in range(1, 40):
        fh = h * f0
        if np.min(fh) > 9000: break
        w = sum(A[k] / (1 + ((fh - F[k]) / B[k]) ** 2) for k in range(3))
        w = w * (1.0 / h ** 0.35) * (1 / (1 + (fh / fc) ** 4)) * (fh < 10000)
        if h == 1: w = w + 0.35 * np.clip(t / 0.06, 0, 1)
        sig += w * np.sin(h * phase)
    # 숨소리 살짝
    rng = np.random.default_rng(7)
    sig += 0.015 * rng.standard_normal(n) * np.clip(t / 0.05, 0, 1)
    env = np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.22, 0, 1) ** 1.3
    return amp * sig * env

def bell(freq, dur=1.3, amp=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 0.55), (2.0, 0.25, 0.25), (2.76, 0.18, 0.12), (5.4, 0.06, 0.06)]
    s = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * freq * r * t) for r, a, d in parts)
    return amp * s * np.clip(t / 0.004, 0, 1) * np.clip((dur - t) / 0.35, 0, 1)

def place(buf, clip, at):
    i = int(at * SR)
    end = min(len(buf), i + len(clip))
    buf[i:end] += clip[: end - i]

MEOW_FMT = dict(t=[0, 0.15, 0.4, 0.75], F1=[420, 900, 1000, 520], F2=[2400, 1800, 1500, 1050],
                F3=[3800, 3300, 3000, 2800], A1=[0.5, 1, 1, 0.8], A2=[0.6, 0.9, 0.8, 0.5], A3=[0.3, 0.35, 0.3, 0.2])

def scale_fmt(fmt, d):
    f = dict(fmt); f["t"] = [x * d / 0.75 for x in fmt["t"]]; return f

def finish(x, name, outdir):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    fade = int(0.01 * SR)
    x[:fade] *= np.linspace(0, 1, fade); x[-fade:] *= np.linspace(1, 0, fade)
    wav = os.path.join(outdir, name + ".wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    ogg = os.path.join(outdir, name + ".ogg")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-map_metadata", "-1",
                    "-c:a", "libvorbis", "-q:a", "5", ogg], check=True)
    return x

def main(outdir):
    os.makedirs(outdir, exist_ok=True)
    # 1) 사용 시간 알림: "야옹 야옹"
    a = np.zeros(int(1.55 * SR))
    place(a, meow(0.72, [0, 0.22, 0.72], [560, 830, 500], scale_fmt(MEOW_FMT, 0.72)), 0.0)
    place(a, meow(0.62, [0, 0.18, 0.62], [640, 930, 590], scale_fmt(MEOW_FMT, 0.62), amp=0.95), 0.86)
    finish(a, "cat_meow", outdir)
    # 2) 할 일 알림: 띠링띠링 + 미야
    r = np.zeros(int(1.75 * SR))
    for i, f in enumerate([783.99, 1046.5, 1318.5]):
        place(r, bell(f, amp=0.55), i * 0.13)
    place(r, meow(0.5, [0, 0.15, 0.5], [760, 1050, 720], scale_fmt(MEOW_FMT, 0.5), onset=0.05, amp=0.9), 0.52)
    finish(r, "cat_chime", outdir)
    # 3) 다 했어요: 빠른 올림 화음 + 신난 야옹
    p = np.zeros(int(1.95 * SR))
    for i, f in enumerate([1046.5, 1318.5, 1567.98, 2093.0]):
        place(p, bell(f, amp=0.5), i * 0.09)
    place(p, bell(1046.5, amp=0.35) + bell(1567.98, amp=0.3), 0.36)
    place(p, meow(0.6, [0, 0.12, 0.6], [700, 1100, 820], scale_fmt(MEOW_FMT, 0.6), onset=0.05, amp=0.9), 0.62)
    finish(p, "cat_party", outdir)

if __name__ == "__main__":
    main(sys.argv[1])
