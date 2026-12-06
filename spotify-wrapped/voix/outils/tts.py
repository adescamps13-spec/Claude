"""Gemini TTS : génère un WAV 44,1 kHz à partir d'un profil de voix et d'un transcript tagué."""
import base64, json, subprocess, sys, time, urllib.request, os, tempfile

MODEL = os.environ.get("TTS_MODEL", "gemini-3.8-flash-tts")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"

def prompt(profile, transcript, notes=None):
    p = "# AUDIO PROFILE\n" + profile.strip() + "\n"
    if notes:
        p += "### DIRECTOR'S NOTES\n" + notes.strip() + "\n"
    return p + "#### TRANSCRIPT\n" + transcript.strip()

def generate(profile, transcript, voice, out_wav, notes=None, retries=10):
    body = {"contents": [{"parts": [{"text": prompt(profile, transcript, notes)}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    for i in range(retries):
        try:
            req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
            d = json.load(urllib.request.urlopen(req, timeout=180))
            data = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            break
        except Exception as e:
            print("retry", i, voice, e, file=sys.stderr); time.sleep(min(20 * (i + 1), 90))
    else:
        raise RuntimeError("TTS failed")
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        f.write(data); raw = f.name
    # Le modèle renvoie un WAV 24 kHz (certains modèles : PCM brut 16 bits 24 kHz).
    inp = ["-i", raw] if data[:4] == b"RIFF" else ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", raw]
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inp, "-af", "aresample=44100:resampler=soxr",
                    "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", out_wav], check=True)
    os.unlink(raw)
    return out_wav
