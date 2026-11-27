"""Usage: python finalize.py silent.mp4 mixed.wav final.mp4
Requires ffmpeg and ffprobe. Technical checks do not replace visual or Telugu review.
"""
import json,subprocess,sys
from fractions import Fraction
from pathlib import Path
video,audio,out=sys.argv[1:]
def probe(p):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",p]))
def duration(p):return float(probe(p)["format"]["duration"])
vd,ad=duration(video),duration(audio)
if abs(vd-ad)>.12:raise SystemExit(f"Audio/video duration mismatch: {vd} vs {ad}")
tmp=str(Path(out).with_suffix(".checking.mp4"))
subprocess.run(["ffmpeg","-y","-i",video,"-i",audio,"-map","0:v:0","-map","1:a:0","-c:v","libx264","-preset","fast","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart","-shortest",tmp],check=True)
p=probe(tmp);v=next(s for s in p["streams"] if s["codec_type"]=="video");a=next(s for s in p["streams"] if s["codec_type"]=="audio")
if (v["width"],v["height"])!=(1080,1920) or Fraction(v["avg_frame_rate"])!=30:raise SystemExit("Unexpected resolution or FPS")
if abs(float(p["format"]["duration"])-ad)>.15:raise SystemExit("Final duration mismatch")
scan=subprocess.run(["ffmpeg","-hide_banner","-i",tmp,"-vf","blackdetect=d=0.25:pix_th=0.10","-an","-f","null","-"],capture_output=True,text=True,check=True)
if "black_start:" in scan.stderr:raise SystemExit("Black segment detected; inspect "+tmp)
Path(tmp).replace(out)
print("Technical validation passed. Manual visual, geographic and Telugu synchronization review still required.")
