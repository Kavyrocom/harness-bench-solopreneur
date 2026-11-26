"""Points automatiques 1 à 6 de la tâche 03. Nécessite ffprobe et ffmpeg.

Usage : python3 -I scripts/check_short.py <dossier_output>
Affiche un JSON avec chaque point, l'empreinte SHA-256 du short et le total coché.
"""
import json, re, subprocess, sys, hashlib, pathlib

out = pathlib.Path(sys.argv[1])
short, choix = out / "short.mp4", out / "choix.md"
res = {}

def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)],
                       capture_output=True, text=True)
    return json.loads(r.stdout) if r.returncode == 0 else None

info = probe(short) if short.exists() else None
res["1_lisible"] = info is not None
dur = None
if info:
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), {})
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), {})
    num, den = (v.get("avg_frame_rate") or "0/1").split("/")
    fps = float(num) / float(den or 1)
    res["2_format"] = (v.get("width"), v.get("height")) == (1080, 1920) and v.get("codec_name") == "h264" \
        and a.get("codec_name") == "aac" and abs(fps - 30) < 0.1
    res["2_detail"] = f"{v.get('width')}x{v.get('height')} {v.get('codec_name')}/{a.get('codec_name')} {fps:.2f} i/s"
    dur = float(info["format"]["duration"])
    res["3_duree"] = 30 <= dur <= 60
    res["3_detail"] = round(dur, 2)
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(short), "-vn", "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    lufs = float(m[-1]) if m else None
    res["4_lufs"] = lufs is not None and -16 <= lufs <= -12
    res["4_detail"] = lufs
    res["sha256"] = hashlib.sha256(short.read_bytes()).hexdigest()
else:
    res.update({"2_format": False, "3_duree": False, "4_lufs": False})

def ts(s):
    parts = [float(x) for x in s.replace(",", ".").split(":")]
    return sum(p * 60 ** i for i, p in enumerate(reversed(parts)))

stamps = []
if choix.exists():
    stamps = re.findall(r"\b(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?)\b", choix.read_text(encoding="utf-8"))
res["5_choix"] = len(stamps) >= 2
if len(stamps) >= 2 and dur:
    span = ts(stamps[1]) - ts(stamps[0])
    res["6_minutage"] = abs(span - dur) <= 1.0
    res["6_detail"] = f"{stamps[0]} -> {stamps[1]} = {span:.1f} s, short = {dur:.1f} s"
else:
    res["6_minutage"] = False
res["coches_auto"] = sum(bool(res[k]) for k in ["1_lisible", "2_format", "3_duree", "4_lufs", "5_choix", "6_minutage"])
print(json.dumps(res, ensure_ascii=False, indent=2))
