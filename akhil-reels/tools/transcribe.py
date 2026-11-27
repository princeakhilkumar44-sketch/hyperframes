"""Install faster-whisper, then run: python transcribe.py narration.wav words.json
Draft ASR timings only; compare against original script and review before use.
"""
import argparse,json
from faster_whisper import WhisperModel
p=argparse.ArgumentParser()
p.add_argument("audio")
p.add_argument("output")
p.add_argument("--model",default="medium")
a=p.parse_args()
model=WhisperModel(a.model,device="cpu",compute_type="int8")
segments,info=model.transcribe(a.audio,language="te",word_timestamps=True,beam_size=5,vad_filter=False)
words=[]
for segment in segments:
    for w in segment.words or []:
        if w.start is None or w.end is None or not w.word.strip():
            continue
        words.append(dict(text=w.word.strip(),start=w.start,end=w.end,confidence=w.probability))
if not words:
    raise RuntimeError("No word timestamps produced")
with open(a.output,"w",encoding="utf-8") as f:
    json.dump(words,f,ensure_ascii=False,indent=2)
print("Draft word timings:",len(words),"; review spelling and timing against narration before rendering.")
