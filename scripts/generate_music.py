# -*- coding: utf-8 -*-
"""
生成 BEAR BEAR CHRISTMAS 的背景音乐（原创八音盒小曲）。

没有使用任何外部音乐素材，全部由 Python / numpy 合成，
因此不存在版权问题，也方便后续替换成自己的音频文件。

输出：
    public/assets/audio/christmas-music-box.wav
"""
from __future__ import annotations

import wave
from pathlib import Path

import numpy as np

SR = 24000
BPM = 84.0
BEAT = 60.0 / BPM
BARS = 16
BEATS = BARS * 4
LOOP_SECONDS = BEATS * BEAT
TAIL_SECONDS = 4.0
N = int(round((LOOP_SECONDS + TAIL_SECONDS) * SR))

# 音名 -> MIDI
NOTE = {
    "C3": 48, "D3": 50, "E3": 52, "F3": 53, "G3": 55, "A3": 57, "B3": 59,
    "C4": 60, "D4": 62, "E4": 64, "F4": 65, "G4": 67, "A4": 69, "B4": 71,
    "C5": 72, "D5": 74, "E5": 76, "F5": 77, "G5": 79, "A5": 81, "B5": 83,
    "C6": 84, "D6": 86, "E6": 88, "F6": 89, "G6": 91, "A6": 93, "B6": 95,
    "C7": 96,
}

# 每小节和弦根音 + 柔和铺底音
CHORDS = {
    "C": ("C3", ["E4", "G4", "C5"]),
    "Am": ("A3", ["E4", "A4", "C5"]),
    "F": ("F3", ["A4", "C5", "F5"]),
    "G": ("G3", ["D4", "G4", "B4"]),
    "Em": ("E3", ["E4", "G4", "B4"]),
}

PROGRESSION = ["C", "Am", "F", "G", "C", "Em", "F", "G", "F", "C", "Am", "G", "F", "G", "C", "C"]

# 每小节旋律：(拍内位置, 音名, 持续拍数)
MELODY = [
    [(0, "E5", 1), (1, "G5", 1), (2, "C6", 1.5), (3.5, "G5", 0.5)],
    [(0, "A5", 1), (1, "E5", 1), (2, "C5", 1), (3, "E5", 1)],
    [(0, "F5", 1), (1, "A5", 1), (2, "C6", 1), (3, "A5", 1)],
    [(0, "G5", 1), (1, "B5", 1), (2, "D6", 1), (3, "B5", 1)],
    [(0, "E6", 1), (1, "C6", 1), (2, "G5", 1), (3, "E5", 1)],
    [(0, "G5", 1), (1, "B5", 1), (2, "E6", 1.5), (3.5, "B5", 0.5)],
    [(0, "A5", 1), (1, "C6", 1), (2, "F5", 1), (3, "G5", 1)],
    [(0, "E5", 1), (1, "G5", 1), (2, "C6", 1), (3, "B5", 1)],
    [(0, "A5", 1), (1, "F5", 1), (2, "C6", 1.5), (3.5, "A5", 0.5)],
    [(0, "G5", 1), (1, "E5", 1), (2, "C5", 1), (3, "E5", 1)],
    [(0, "A5", 1), (1, "C6", 1), (2, "E6", 1), (3, "C6", 1)],
    [(0, "D5", 1), (1, "G5", 1), (2, "B5", 1), (3, "D6", 1)],
    [(0, "C6", 1), (1, "A5", 1), (2, "F5", 1), (3, "A5", 1)],
    [(0, "B5", 1), (1, "G5", 1), (2, "D5", 1), (3, "G5", 1)],
    [(0, "E5", 1), (1, "G5", 1), (2, "C6", 1.5), (3.5, "G5", 0.5)],
    [(0, "C6", 2), (2, "G5", 1), (3, "C6", 1)],
]


def hz(midi: int) -> float:
    return 440.0 * (2 ** ((midi - 69) / 12))


def add_bell(buf: np.ndarray, start: float, midi: int, length: float, amp: float, pan: float = 0.0) -> None:
    """柔和的八音盒/钟琴音色：几个非整数泛音 + 指数衰减。"""
    i0 = int(start * SR)
    count = int((length + 2.8) * SR)
    if i0 >= len(buf):
        return
    count = min(count, len(buf) - i0)
    t = np.arange(count) / SR
    freq = hz(midi)
    # 非整数泛音让音色像一个老式八音盒
    partials = [(1.0, 1.0, 1.9), (2.0, 0.32, 1.2), (3.0, 0.16, 0.75), (4.18, 0.10, 0.5), (5.43, 0.055, 0.32)]
    signal = np.zeros(count)
    for ratio, partial_amp, decay in partials:
        if freq * ratio > SR / 2 - 500:
            continue
        signal += partial_amp * np.sin(2 * np.pi * freq * ratio * t) * np.exp(-t / decay)
    # 轻微的起音与释音，避免爆音
    attack = np.minimum(t / 0.008, 1.0)
    release = np.clip((length + 2.8 - t) / 0.5, 0.0, 1.0)
    signal *= attack * release * amp
    # 简单的左右声道延迟差，让单声道文件也有空间感
    left = 1.0
    right = 0.85 + pan * 0.15
    # 文件是单声道，这里保留一个轻微相位差来柔化高频
    buf[i0:i0 + count] += signal * (0.58 * left + 0.42 * right)


def add_pad(buf: np.ndarray, start: float, notes: list[str], length: float, amp: float) -> None:
    i0 = int(start * SR)
    count = int((length + 2.2) * SR)
    if i0 >= len(buf):
        return
    count = min(count, len(buf) - i0)
    t = np.arange(count) / SR
    signal = np.zeros(count)
    for idx, name in enumerate(notes):
        f = hz(NOTE[name])
        phase = idx * 0.7
        signal += np.sin(2 * np.pi * f * t + phase)
        signal += 0.18 * np.sin(2 * np.pi * 2 * f * t + phase * 1.3)
        signal += 0.06 * np.sin(2 * np.pi * 3 * f * t + phase * 0.5)
    attack = np.minimum(t / 0.65, 1.0)
    release = np.clip((length + 2.2 - t) / 1.6, 0.0, 1.0)
    tremolo = 1.0 + 0.06 * np.sin(2 * np.pi * 0.18 * t)
    signal *= attack * release * tremolo * (amp / max(len(notes), 1))
    buf[i0:i0 + count] += signal


def add_bass(buf: np.ndarray, start: float, midi: int, length: float, amp: float) -> None:
    i0 = int(start * SR)
    count = int((length + 1.2) * SR)
    if i0 >= len(buf):
        return
    count = min(count, len(buf) - i0)
    t = np.arange(count) / SR
    f = hz(midi)
    signal = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t)
    attack = np.minimum(t / 0.035, 1.0)
    decay = np.exp(-t / 1.5)
    release = np.clip((length + 1.2 - t) / 0.5, 0.0, 1.0)
    buf[i0:i0 + count] += signal * attack * decay * release * amp


def build() -> np.ndarray:
    buf = np.zeros(N, dtype=np.float64)

    for bar, chord_name in enumerate(PROGRESSION):
        bar_start = bar * 4 * BEAT
        bass_note, pad_notes = CHORDS[chord_name]
        # 根音在第一拍和第三拍轻轻出现
        add_bass(buf, bar_start + 0.0 * BEAT, NOTE[bass_note], 2.0 * BEAT, 0.16)
        add_bass(buf, bar_start + 2.0 * BEAT, NOTE[bass_note] + 7, 2.0 * BEAT, 0.09)
        add_pad(buf, bar_start, pad_notes, 4.0 * BEAT, 0.15)

        for beat, name, beats in MELODY[bar]:
            velocity = 0.30 if beat == 0 else 0.24
            add_bell(buf, bar_start + beat * BEAT, NOTE[name], beats * BEAT, velocity)
            # 高八度的一点点闪光，让旋律更“八音盒”
            if beats >= 1.5:
                add_bell(buf, bar_start + beat * BEAT + 0.015, NOTE[name] + 12, beats * BEAT, 0.055)

    # 把末尾的混响尾巴绕回开头，循环时不会突然断掉
    loop_samples = int(round(LOOP_SECONDS * SR))
    tail = buf[loop_samples:]
    mixed = buf[:loop_samples].copy()
    mixed[: len(tail)] += tail
    buf = mixed

    # 轻微的低通 + 立体空间感靠延迟回声完成
    delay = int(0.33 * SR)
    echo = np.zeros_like(buf)
    echo[delay:] += buf[:-delay] * 0.13
    echo[2 * delay:] += buf[:-2 * delay] * 0.055
    buf = buf + echo

    # 首尾 60ms 淡入淡出，消除循环接缝处的轻微爆音
    fade = int(0.06 * SR)
    buf[:fade] *= np.linspace(0.0, 1.0, fade) ** 0.5
    buf[-fade:] *= np.linspace(1.0, 0.0, fade) ** 0.5

    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.78
    return buf


def write_wav(path: Path, samples: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    data = np.clip(samples, -1.0, 1.0)
    pcm = (data * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(pcm.tobytes())


def main() -> None:
    target = Path(__file__).resolve().parent.parent / "public" / "assets" / "audio" / "christmas-music-box.wav"
    samples = build()
    write_wav(target, samples)
    seconds = len(samples) / SR
    print(f"已生成 {target} ({seconds:.1f}s, {target.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
