#!/usr/bin/env python3
"""
LuClara voice-clip mastering. One defined step between the TTS tool and the app,
applied identically to every clip, so nothing depends on remembering settings.

  1. Trims leading and trailing silence to 0.15 s.
  2. Shortens only runaway pauses (over MAX_GAP). ElevenLabs/Sarah paces
     herself well, and her deliberate beats (~0.5-0.6 s) are part of the
     delivery, so they're kept.
  3. Evens out loudness to -18 LUFS with a plain gain change (no compression,
     so her expression is untouched). A limiter catches peaks above -1.5 dB
     only if the gain would push them there.
  4. Exports 128 kbps mono MP3.

Usage:  python3 scripts/audio/master.py INPUT.mp3 OUTPUT.mp3
Needs ffmpeg on the PATH.
"""
import re
import subprocess
import sys

MAX_GAP = 0.9       # seconds: pauses longer than this are shortened
TARGET_GAP = 0.5    # seconds: what they're shortened to
EDGE = 0.15         # seconds of silence kept at the start and end
NOISE = "-35dB"     # below this counts as silence
MIN_SILENCE = 0.15  # seconds: shorter dips are part of speech


def duration(path: str) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    ).stdout
    return float(out.strip())


def silences(path: str) -> list[tuple[float, float]]:
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", path, "-af", f"silencedetect=noise={NOISE}:d={MIN_SILENCE}", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    if len(ends) < len(starts):
        ends.append(duration(path))
    return list(zip(starts, ends))


def keep_segments(path: str) -> list[tuple[float, float]]:
    total = duration(path)
    sil = silences(path)
    # Speech runs from the end of the leading silence to the start of the trailing one
    start = sil[0][1] if sil and sil[0][0] <= 0.01 else 0.0
    end = sil[-1][0] if sil and sil[-1][1] >= total - 0.01 else total
    start, end = max(0.0, start - EDGE), min(total, end + EDGE)

    segs, cursor = [], start
    for s, e in sil:
        if s <= start or e >= end:
            continue
        if e - s > MAX_GAP:
            half = TARGET_GAP / 2
            segs.append((cursor, s + half))
            cursor = e - half
    segs.append((cursor, end))
    return segs


TARGET_LUFS = -18.0  # speech with lots of dynamics; -16 made the limiter shave her emphasis
PEAK_CEILING = -1.5


def loudness(path: str) -> tuple[float, float]:
    """Integrated loudness (LUFS) and true peak (dBTP)."""
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    summary = err[err.rfind("Summary:"):]
    i = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summary).group(1))
    peak = float(re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summary).group(1))
    return i, peak


def master(src: str, dst: str) -> None:
    import os, tempfile
    segs = keep_segments(src)
    parts = "".join(
        f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}];" for i, (a, b) in enumerate(segs)
    )
    joined = "".join(f"[s{i}]" for i in range(len(segs)))
    with tempfile.TemporaryDirectory() as tmp:
        cut = os.path.join(tmp, "cut.wav")
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-filter_complex",
             f"{parts}{joined}concat=n={len(segs)}:v=0:a=1[out]", "-map", "[out]",
             "-ac", "1", "-ar", "44100", cut],
            check=True,
        )
        lufs, peak = loudness(cut)
        gain = TARGET_LUFS - lufs
        chain = f"volume={gain:.2f}dB"
        if peak + gain > PEAK_CEILING:
            chain += f",alimiter=limit={10 ** (PEAK_CEILING / 20):.4f}:level=disabled"
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", cut, "-af", chain,
             "-c:a", "libmp3lame", "-b:a", "128k", dst],
            check=True,
        )
    print(f"{os.path.basename(dst)}: {duration(src):.2f}s -> {duration(dst):.2f}s, "
          f"{lufs:.1f} -> {TARGET_LUFS:.0f} LUFS ({gain:+.1f} dB), "
          f"{len(segs) - 1} pause(s) shortened{', limiter on' if 'alimiter' in chain else ''}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    master(sys.argv[1], sys.argv[2])
