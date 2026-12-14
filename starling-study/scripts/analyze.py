"""WhisperX: audio -> word timestamps. The audio file is only read, never changed."""
import json, os, sys
import whisperx

src, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 and sys.argv[3] != "auto" else None
audio = whisperx.load_audio(src)
model = whisperx.load_model(os.environ.get("WHISPER_MODEL", "medium"), "cpu", compute_type="int8", language=lang)
result = model.transcribe(audio, batch_size=4)
lang = lang or result["language"]
align_model, meta = whisperx.load_align_model(language_code=lang, device="cpu")
aligned = whisperx.align(result["segments"], align_model, meta, audio, "cpu")

words = [w for s in aligned["segments"] for w in s["words"]]
if not words:
    sys.exit("No speech found in the audio.")
# Words without timing (often digits) are placed between their timed neighbours.
last = 0.0
for i, w in enumerate(words):
    if "start" not in w:
        nxt = next((x["start"] for x in words[i + 1:] if "start" in x), len(audio) / 16000)
        w["start"], w["end"] = last, max(last, nxt)
        w["estimated"] = True
    last = w["end"]
json.dump({"duration": len(audio) / 16000, "words": words, "language": lang}, open(out, "w"), ensure_ascii=False)
