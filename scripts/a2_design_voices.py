"""
Design the extra reference voices in a2_designed_voices.json with OpenVox's Qwen3 VoiceDesign (offline, CPU).
Each voice reads its own short conversational text; the result is a reference clip that Chatterbox then clones,
like the OpenVox library voices.

    python scripts/a2_design_voices.py [names...]       (SEED=7, THREADS=6, WORKERS=2; existing clips are kept)
Writes scripts/out/a2-listening/designed/<Name>.wav (24 kHz mono).
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.stdout.reconfigure(encoding="utf-8")
import a2_voice_engine as E  # noqa: E402

DESIGN_MODEL = os.path.join(E.SNAP, "874fcb41ececda20bcbc0782d6b4ea7f7d069ea8", "Qwen3-TTS-12Hz-1.7B-VoiceDesign-GGUF",
                            "qwen3-tts-12hz-1.7b-voicedesign-bf16.gguf")


def design(name, v, seed, threads):
    out = os.path.join(E.DESIGNED, name + ".wav")
    if os.path.exists(out):
        return f"{name}: kept"
    d = os.path.join(E.WORK, "run", f"design-{name}-{seed}")
    os.makedirs(d, exist_ok=True)
    txt = os.path.join(d, "lines.txt")
    open(txt, "w", encoding="utf-8").write(v["text"] + "\n")
    cmd = [E.CLI, "--task", "vdes", "--family", "qwen3_tts", "--model", DESIGN_MODEL, "--backend", "cpu",
           "--threads", str(threads), "--language", "English", "--instruct", v["instruct"], "--seed", str(seed),
           "--temperature", "0.9", "--top-p", "1.0", "--repetition-penalty", "1.05", "--max-tokens", "2048",
           "--batch-text-file", txt, "--out-dir", d]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    raw = os.path.join(d, "line_1.wav")
    if not os.path.exists(raw):
        return f"{name}: engine failed"
    if E.looks_wrong(raw, v["text"]):
        return f"{name}: odd length ({E.duration(raw):.1f} s), try another SEED"
    os.makedirs(E.DESIGNED, exist_ok=True)
    subprocess.run([E.FFMPEG, "-y", "-loglevel", "error", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-50dB",
                    "-ar", "24000", "-ac", "1", out], check=True)
    return f"{name}: {E.duration(out):.1f} s"


if __name__ == "__main__":
    spec = json.load(open(E.DESIGNED_JSON, encoding="utf-8"))["voices"]
    names = sys.argv[1:] or list(spec)
    seed = int(os.environ.get("SEED", "7"))
    threads = int(os.environ.get("THREADS", "6"))
    with ThreadPoolExecutor(int(os.environ.get("WORKERS", "2"))) as pool:
        for msg in pool.map(lambda n: design(n, spec[n], seed, threads), names):
            print(msg, flush=True)
