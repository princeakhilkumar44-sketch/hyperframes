"""Usage: python mix_audio.py manifest.json mixed.wav
Manifest: {"narration":"voice.wav","music":{"path":"music.wav","license":"...","gain":0.10},"effects":[{"path":"effect.wav","license":"...","start":2.4,"gain":0.20}]}
"""
import json,sys,subprocess,math
from pathlib import Path
manifest=Path(sys.argv[1]).resolve()
m=json.loads(manifest.read_text(encoding="utf-8"))
def path(p):
    f=(manifest.parent/p).resolve()
    if not f.is_file(): raise FileNotFoundError(f)
    return str(f)
def gain(v):
    v=float(v)
    if not math.isfinite(v) or not 0<=v<=1: raise ValueError("Gain must be 0..1")
    return v
voice=path(m["narration"])
duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",voice]))
args=["ffmpeg","-y","-i",voice]
filters=["[0:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000[v]"]
labels=["[v]"]
i=1
music=m.get("music")
if music:
    if not music.get("license"): raise ValueError("Music license required")
    args+=["-stream_loop","-1","-i",path(music["path"])]
    filters+=["[v]asplit=2[vmain][vkey]",f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain(music.get('gain',.10))},atrim=duration={duration}[bg]","[bg][vkey]sidechaincompress=threshold=0.025:ratio=6:attack=20:release=300[duck]"]
    labels=["[vmain]","[duck]"];i+=1
for e in m.get("effects",[]):
    if not e.get("license"): raise ValueError("SFX license required")
    start=float(e["start"])
    if not math.isfinite(start) or not 0<=start<duration: raise ValueError("SFX outside narration")
    args+=["-i",path(e["path"])]
    filters.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain(e.get('gain',.20))},adelay={round(start*1000)}:all=1[s{i}]")
    labels.append(f"[s{i}]");i+=1
filters.append("".join(labels)+f"amix=inputs={len(labels)}:duration=first:normalize=0,alimiter=limit=0.89:level=false:latency=true[out]")
subprocess.run(args+["-filter_complex",";".join(filters),"-map","[out]","-t",str(duration),"-ar","48000","-c:a","pcm_s16le",sys.argv[2]],check=True)
