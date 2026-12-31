#!/usr/bin/env python3
"""Perception pass for raw footage (CPU-friendly, free).

Produces:
  - data/source-analysis.json   (compact metadata, cuts, mood, motion, faces, audio, transcript)
  - data/contact-sheet.jpg      (4x4 grid with timestamps/energy)
  - data/waveform-timeline.txt  (ASCII energy/speech/motion summary)

Requires: opencv-python-headless, numpy, librosa, scipy, pillow; ffmpeg/ffprobe on PATH.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(parents=True, exist_ok=True)

SCENE_TOL = 0.30
ENERGY_HOP = 0.5


def run(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, capture_output=True, check=False)
    # Prefer stdout, but decode safely; binary output (pipe) handled by decode_frame.
    try:
        return proc.stdout.decode("utf-8", errors="ignore")
    except Exception:
        return proc.stdout.decode("latin-1", errors="ignore")


def ffprobe_json(path: Path) -> dict:
    out = run([
        "ffprobe", "-v", "error", "-show_format", "-show_streams",
        "-of", "json", str(path),
    ])
    try:
        return json.loads(out)
    except json.JSONDecodeError:
        return {}


def has_audio(streams: list[dict]) -> bool:
    return any(s.get("codec_type") == "audio" for s in streams)


def cut_times(path: Path) -> list[float]:
    # FFmpeg scene detection; gt(scene,0.3)
    out = run([
        "ffmpeg", "-hide_banner", "-i", str(path),
        "-vf", "select='gt(scene,0.3)',showinfo",
        "-an", "-f", "null", "-",
    ])
    times: list[float] = []
    for line in out.splitlines():
        if "pts_time:" in line:
            # capture all pts_time occurrences
            for part in line.split("pts_time:")[1:]:
                tok = part.split()[0] if part.split() else ""
                try:
                    times.append(round(float(tok), 3))
                except ValueError:
                    pass
    # dedupe preserving order
    seen, res = set(), []
    for t in times:
        if t not in seen:
            seen.add(t)
            res.append(t)
    return res


def segment_mood(video: np.ndarray) -> dict:
    """video: BGR array. Returns brightness/contrast/saturation/tint + dominant colors."""
    h, w = video.shape[:2]
    small = video
    hsv = np.array(small)
    try:
        import cv2
        small = cv2.resize(small, (min(w, 640), int(h * 640 / w)))
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        bgr = small
    except Exception:
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        bgr = small

    brightness = float(np.mean(cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)))
    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    contrast = float(np.std(gray))
    sat = float(np.mean(hsv[:, :, 1]))
    # warm/cool tint: mean B,G,R -> warmth ratio (R-B)
    mean_bgr = small.reshape(-1, 3).mean(axis=0)
    warmth = float((mean_bgr[2] - mean_bgr[0]) / 255.0)

    # dominant hex colors via quantize
    try:
        q = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
        # simple k-means-ish: quantize to 32 levels
        q8 = (q // 32) * 32 + 16
        flat = q8.reshape(-1, 3)
        counts = {}
        for px in flat[:: max(1, len(flat) // 20000)]:
            key = tuple(int(v) for v in px)
            counts[key] = counts.get(key, 0) + 1
        top = sorted(counts.items(), key=lambda kv: -kv[1])[:3]
        dominant = ["#%02X%02X%02X" % k for k, _ in top]
    except Exception:
        dominant = ["#000000"]

    return {
        "brightness": round(brightness, 1),
        "contrast": round(contrast, 1),
        "saturation": round(sat, 1),
        "warmth": round(warmth, 3),
        "dominant_hex": dominant,
    }


def motion_energy(video: np.ndarray, prev_gray: np.ndarray | None) -> tuple[float, np.ndarray | None]:
    gray = np.array(video)
    gray = gray.astype(np.float32)
    # convert to gray via luma
    if gray.ndim == 3:
        gray = 0.114 * gray[:, :, 0] + 0.587 * gray[:, :, 1] + 0.299 * gray[:, :, 2]
    if prev_gray is None:
        return 0.0, gray
    diff = np.abs(gray - prev_gray)
    # sample to reduce cost
    score = float(np.mean(diff)) * 10.0 / 255.0 * 10.0
    return round(min(10.0, score), 2), gray


def face_boxes(frame_bgr: np.ndarray) -> list[tuple[float, float, float, float]]:
    try:
        import cv2
        cascade_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
        cascade = cv2.CascadeClassifier(cascade_path)
        gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
        h, w = gray.shape
        small = cv2.resize(gray, (320, int(320 * h / w)))
        boxes = cascade.detectMultiScale(small, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
        h0, w0 = gray.shape
        return [(round(float(x * w0 / w) / w0, 4), round(float(y * w0 / w) / h0, 4),
                 round(float(ww * w0 / w) / w0, 4), round(float(hh * w0 / w) / h0, 4)) for (x, y, ww, hh) in boxes]
    except Exception:
        return []


def audio_analysis(path: Path, has_a: bool) -> dict:
    if not has_a:
        return {"has_audio": False}

    info = ffprobe_json(path)
    try:
        streams = info["streams"]
        audio = next(s for s in streams if s.get("codec_type") == "audio")
        sr = int(audio.get("sample_rate", 44100))
        ch = int(audio.get("channels", 2))
    except Exception:
        sr, ch = 44100, 2

    # decode mono float wav via ffmpeg for analysis
    tmp_wav = DATA / "_analysis_tmp.wav"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), str(tmp_wav)])
    try:
        try:
            import scipy.io.wavfile as wavfile
            sr_read, data = wavfile.read(str(tmp_wav))
        except Exception:
            import wave as _wave
            with _wave.open(str(tmp_wav), 'rb') as wf:
                sr_read = wf.getframerate()
                nframes = wf.getnframes()
                ch = wf.getnchannels()
                raw = wf.readframes(nframes)
            data = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
            if ch > 1:
                data = data.reshape(-1, ch).mean(axis=1)
            data = data / 32768.0
        if data.dtype.kind == "i":
            data = data.astype(np.float32) / 32768.0
        elif data.dtype.kind == "u":
            data = (data.astype(np.float32) - 128) / 128.0
        else:
            data = data.astype(np.float32)
        mono = data
    finally:
        try:
            tmp_wav.unlink()
        except Exception:
            pass

    n = len(mono)
    hop = int(sr * ENERGY_HOP)
    rms_curve = []
    peak_times = []
    speech_like = False
    wind_like = False
    music_like = False
    bpm = None
    beats = []

    if n > 0:
        # RMS every 0.5s
        for i in range(0, max(1, n - hop), hop):
            seg = mono[i:i + hop]
            rms = float(np.sqrt(np.mean(seg * seg)) + 1e-9)
            rms_curve.append(round(rms, 5))

        # peaks = loudest hits
        env = np.array(rms_curve)
        if env.size > 0:
            thr = float(np.percentile(env, 90))
            for i, v in enumerate(env):
                if v >= thr and (i == 0 or v >= env[i - 1]):
                    peak_times.append(round(i * ENERGY_HOP, 2))

        # spectral heuristics
        try:
            import librosa
            y = mono.astype(np.float32)
            # harmonic/percussive separation to guess "speech vs music"
            yh, yp = librosa.effects.hpss(y)
            # speech: strong harmonic, low percussive, many voiced frames, high temporal variation
            # music: strong percussive, rhythmic, strong beat tracking
            cen = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
            flat = librosa.feature.spectral_flatness(y=y)[0]
            roll = librosa.feature.spectral_rolloff(y=y, sr=sr)[0]
            stereo_like = 0.0
            # simple noise-floor ratio
            frame_len = int(0.02 * sr)
            nf = max(1, n // frame_len)
            # (keep light)
            speech_like = bool(np.median(cen) < 2500 and np.median(flat) < 0.05)
            wind_like = bool(np.median(cen) > 4000 and np.std(cen) > 1500)
            music_like = bool(np.median(flat) > 0.08)

            # BPM/beat times if rhythmic
            tempo, beats_lib = librosa.beat.beat_track(y=y, sr=sr)
            if tempo is not None:
                tempo = float(np.atleast_1d(tempo)[0])
                if 60 <= tempo <= 200 and music_like:
                    bpm = round(tempo, 1)
                    beats = [round(float(b), 3) for b in beats_lib][:200]
        except Exception:
            pass

    # silence ranges
    silence = []
    if n > 0:
        env = np.array(rms_curve)
        if env.size:
            silent_thresh = float(np.percentile(env, 10)) * 0.4
            in_sil = False
            start = 0
            for i, v in enumerate(env):
                is_sil = v < silent_thresh
                if is_sil and not in_sil:
                    start = i * ENERGY_HOP
                    in_sil = True
                elif not is_sil and in_sil:
                    silence.append([round(start, 2), round(i * ENERGY_HOP, 2)])
                    in_sil = False
            if in_sil:
                silence.append([round(start, 2), round(len(env) * ENERGY_HOP, 2)])

    return {
        "has_audio": True,
        "sr": sr,
        "duration_sec": round(n / sr, 3),
        "rms_0_5s": rms_curve,
        "loud_peaks": peak_times[:50],
        "silence_ranges": silence[:50],
        "heuristic": {
            "looks_like_speech": speech_like,
            "looks_like_wind_noise": wind_like,
            "looks_like_music": music_like,
        },
        "bpm": bpm,
        "beats": beats,
    }


def transcript_stats(video: Path) -> dict:
    """Whisper transcript stats if faster-whisper is available."""
    try:
        from faster_whisper import WhisperModel  # type: ignore
    except Exception:
        return {"available": False, "reason": "faster-whisper not installed"}

    tmp_txt = DATA / "_whisper_tmp.txt"
    # Use existing Whisper pipeline if present (same model as preview-and-prep)
    proc = subprocess.run(
        ["python3", "-m", "pip", "show", "faster-whisper"],
        capture_output=True, text=True,
    )
    if proc.returncode != 0:
        return {"available": False, "reason": "faster-whisper not installed"}

    try:
        model = WhisperModel("small.en", device="cpu", compute_type="int8")
        segments, info = model.transcribe(str(video), word_timestamps=True)
        words = []
        segs = []
        for seg in segments:
            segs.append({"start": round(float(seg.start), 2), "end": round(float(seg.end), 2), "text": seg.text})
            for w in (seg.words or []):
                words.append({"word": w.word, "start": round(float(w.start), 3), "end": round(float(w.end), 3)})
        if not words:
            return {"available": True, "words": 0, "segments": len(segs)}
        durations = [w["end"] - w["start"] for w in words if w["end"] > w["start"]]
        wpm = round(len(words) / max(1e-6, sum(durations) / 60.0), 1)
        # pause density: gaps between consecutive words
        gaps = []
        for a, b in zip(words, words[1:]):
            g = a["end"] - b["start"] if b["start"] >= a["end"] else 0.0
            if g > 0.25:
                gaps.append(round(g, 2))
        pause_density = round(len(gaps) / max(1, len(words)), 3)
        # key phrase timestamps: sample every Nth word
        step = max(1, len(words) // 10)
        key = [{"word": words[i]["word"], "start": words[i]["start"]} for i in range(0, len(words), step)][:12]
        return {
            "available": True,
            "words": len(words),
            "segments": len(segs),
            "words_per_minute": wpm,
            "pause_density": pause_density,
            "key_phrase_timestamps": key,
        }
    except Exception as e:
        return {"available": False, "reason": str(e)}


def contact_sheet(frames: list[np.ndarray], labels: list[str], energies: list[float], path: Path):
    from PIL import Image, ImageDraw, ImageFont
    cols, rows = 4, 4
    tw, th = 320, 180
    pad = 12
    W = cols * tw + (cols + 1) * pad
    H = rows * (th + 28) + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except Exception:
        font = ImageFont.load_default()
    for i, (f, lab, en) in enumerate(zip(frames, labels, energies)):
        if i >= cols * rows:
            break
        r, c = divmod(i, cols)
        x = pad + c * (tw + pad)
        y = pad + r * (th + 28 + pad)
        img = Image.fromarray(f).resize((tw, th))
        sheet.paste(img, (x, y))
        d.rectangle([x, y + th, x + tw, y + th + 28], fill=(0, 0, 0))
        d.text((x + 6, y + th + 2), lab, fill=(240, 240, 240), font=font)
        d.text((x + tw - 90, y + th + 4), f"E {en:.1f}", fill=(255, 200, 120), font=font)
    sheet.thumbnail((1280, 1280))
    sheet.save(str(path), "JPEG", quality=80)
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size} bytes)")


def ascii_timeline(rms_curve: list[float], motion_curve: list[float], peak_times: list[float], cut_times: list[float], fps_5s: float = ENERGY_HOP) -> str:
    def spark(vals: list[float]) -> str:
        chars = " .:-=+*#%@"
        if not vals:
            return ""
        mx = max(vals) or 1.0
        return "".join(chars[min(len(chars) - 1, int((v / mx) * (len(chars) - 1)))] for v in vals[:200])

    lines = []
    lines.append(f"ENERGY (0.5s hop) : {spark(rms_curve)}")
    lines.append(f"MOTION (0.5s hop) : {spark(motion_curve)}")
    if peak_times:
        lines.append("LOUD PEAKS        : " + ", ".join(str(t) for t in peak_times[:20]))
    if cut_times:
        lines.append("CUTS              : " + ", ".join(str(t) for t in cut_times[:20]))
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", type=Path)
    ap.add_argument("--skip-transcript", action="store_true")
    ap.add_argument("--frames", type=int, default=16)
    args = ap.parse_args()

    video = args.video.resolve()
    if not video.exists():
        print(f"missing input: {video}")
        sys.exit(2)

    meta = ffprobe_json(video)
    streams = meta.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)

    width = int(v.get("width", 0)) if v else 0
    height = int(v.get("height", 0)) if v else 0
    fps = 0.0
    rfr = v.get("r_frame_rate", "") if v else ""
    try:
        n, d = rfr.split("/")
        fps = float(n) / float(d) if float(d) else 0.0
    except Exception:
        fps = 0.0
    if fps <= 0:
        try:
            fps = float(v.get("avg_frame_rate", "0")) if v else 0.0
        except Exception:
            fps = 0.0
    duration = float(meta.get("format", {}).get("duration", 0))

    cuts = cut_times(video)
    has_a = has_audio(streams)

    # gather frames (uses ffmpeg decode for reliability when cv2 is unavailable)
    frames = []
    times = []
    motion_curve = []
    face_boxes_per_shot = []
    prev_gray = None
    target_n = args.frames

    def decode_frame(frame_idx: int):
        # decode a specific frame index
        out = run([
            "ffmpeg", "-v", "error", "-i", str(video),
            "-vf", f"select=eq(n\\,{frame_idx})",
            "-vsync", "0", "-frames:v", "1",
            "-f", "image2pipe", "-vcodec", "png", "-",
        ])
        if not out:
            return None
        import base64
        try:
            import cv2
            arr = base64.b64decode(out.splitlines()[-1]) if out.splitlines() else None
            if arr is None:
                return None
            import io
            img = cv2.imdecode(np.frombuffer(arr, dtype=np.uint8), cv2.IMREAD_COLOR)
            return img
        except Exception:
            return None

    if fps > 0:
        total_frames = int(duration * fps)
    else:
        total_frames = 1

    def sample_frame(frame_idx: int):
        # fallback: sequential decode with select for simplicity
        f = decode_frame(frame_idx)
        if f is not None:
            return f
        return None

    # collect evenly spaced frames and motion
    n_samples = target_n
    step_frames = max(1, total_frames // max(1, n_samples - 1)) if total_frames > 0 else 1
    sample_indices = [min(total_frames - 1, i * step_frames) for i in range(n_samples)] if total_frames > 0 else [0]
    # add cut/high-energy indices later (after cuts known)
    all_indices = list(sample_indices)

    # decode all needed frames
    decoded = {}
    for fi in sorted(set(all_indices)):
        f = sample_frame(fi)
        if f is not None:
            decoded[fi] = f

    # motion: compare consecutive decoded frames (sorted)
    ordered = sorted(decoded.keys())
    prev_gray = None
    motion_curve = []
    for fi in ordered:
        f = decoded[fi]
        _, g = motion_energy(f, prev_gray)
        if g is not None:
            motion_curve.append(g)
        prev_gray = g

    # mood/faces for sampled frames
    for fi in ordered[: min(len(ordered), target_n)]:
        f = decoded.get(fi)
        if f is None:
            continue
        mood = segment_mood(f)
        face_boxes_per_shot.append({"t": round(fi / fps, 2) if fps else 0, "mood": mood, "faces": face_boxes(f)})

    # keep frames for contact sheet (decoded only)
    frames = [decoded[i] for i in ordered[:target_n]]
    times = [round(i / fps, 2) if fps else 0 for i in ordered[:target_n]]

    # For contact sheet we need keyframes at indices; use decoded frames plus re-decode for cut frames.
    # We'll handle contact sheet in contact_sheet step by re-decoding. Here store times/motions.
    motion_curve = [round(m, 2) for m in motion_curve]
    # If we only have motion for decoded indices, pad with 0 for missing
    motion_padded = [motion_curve[min(j, len(motion_curve) - 1)] if motion_curve else 0.0 for j in range(len(frames))]

    # Build analysis with decoded motion (approx)
    audio = audio_analysis(video, has_a)
    trans = {} if args.skip_transcript else transcript_stats(video)
    if audio.get("has_audio") and audio.get("rms_0_5s"):
        if trans:
            audio["speech_stats"] = trans

    lines = []
    lines.append("SOURCE ANALYSIS — ASCII TIMELINE (0.5s hop)")
    rms_curve = audio.get("rms_0_5s") or []
    def spark(vals, mx=None):
        if not vals:
            return ""
        mx = mx or max(vals) or 1.0
        chars = " .:-=+*#%@"
        return "".join(chars[min(len(chars)-1, int((v / mx) * (len(chars)-1)))] for v in vals[:200])
    lines.append("ENERGY (RMS): " + spark(rms_curve))
    lines.append("MOTION      : " + spark(motion_padded))
    if audio.get("loud_peaks"):
        lines.append("LOUD PEAKS : " + ", ".join(str(x) for x in audio["loud_peaks"][:30]))
    if cuts:
        lines.append("CUTS       : " + ", ".join(str(x) for x in cuts[:40]))
    if audio.get("silence_ranges"):
        lines.append("SILENCE    : " + "; ".join(f"{a}-{b}s" for a, b in audio["silence_ranges"][:20]))
    if audio.get("bpm"):
        lines.append(f"BPM        : {audio['bpm']} (beats sampled)")
    lines.append(f"BEATS      : {audio.get('beats', [])[:30]}")
    lines.append(f"TRANSCRIPT : {json.dumps(trans, default=str)[:600] if trans else 'skipped'}")
    timeline = "\n".join(lines)

    analysis = {
        "input": str(video.name),
        "metadata": {
            "width": width,
            "height": height,
            "fps": round(fps, 3),
            "duration_sec": round(duration, 3),
            "orientation": "portrait" if height > width else ("landscape" if width > height else "square"),
            "has_audio": has_a,
            "resolution": f"{width}x{height}",
        },
        "cuts": cuts[:200],
        "segments": face_boxes_per_shot[:200],
        "audio": {k: v for k, v in audio.items() if k != "rms_0_5s"},
        "rms_0_5s": (audio.get("rms_0_5s") or [])[:1200],
        "motion_curve": motion_curve[:1200],
        "transcript": trans,
    }

    json_path = DATA / "source-analysis.json"
    json_path.write_text(json.dumps(analysis, indent=2)[:200000], encoding="utf-8")
    print(f"wrote {json_path.relative_to(ROOT)} ({json_path.stat().st_size} bytes)")

    (DATA / "waveform-timeline.txt").write_text(timeline, encoding="utf-8")
    print(f"wrote {(DATA / 'waveform-timeline.txt').relative_to(ROOT)}")

    # contact sheet: evenly spaced + high-energy/cut keyframes
    from PIL import Image, ImageDraw, ImageFont
    # pick 12 evenly spaced + up to 4 cut/high-energy frames (total 16)
    idx_list = list(range(0, max(1, len(frames)), max(1, len(frames) // 12)))[:12]
    cut_idx = set()
    for t in cuts[:4]:
        target = int(t * fps)
        if target < len(frames):
            cut_idx.add(target)
    # add high-energy frames
    if motion_curve:
        top = sorted(range(len(motion_curve)), key=lambda j: -motion_curve[j])[:4]
        cut_idx.update(top[: min(4, len(top))])
    idx_list = idx_list[:12] + [j for j in sorted(cut_idx) if j not in idx_list][:4]
    idx_list = idx_list[:16]

    sheet_frames = []
    labels = []
    energies = []
    for j in idx_list:
        if j >= len(frames):
            continue
        # re-open and seek to exact frame for accuracy
        cap = cv2.VideoCapture(str(video))
        cap.set(cv2.CAP_PROP_POS_FRAMES, j)
        ok, fr = cap.read()
        cap.release()
        if not ok:
            fr = frames[j]
        sheet_frames.append(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        labels.append(f"f{j} t{j/fps:.1f}s")
        energies.append(motion_curve[j] if j < len(motion_curve) else 0.0)
    contact_sheet(sheet_frames[:16], labels[:16], energies[:16], DATA / "contact-sheet.jpg")


if __name__ == "__main__":
    main()
