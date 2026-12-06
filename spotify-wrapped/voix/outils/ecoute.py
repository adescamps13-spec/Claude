"""Contrôle d'une prise par Gemini (compréhension audio) : transcription mot à mot, tags lus, accent."""
import base64, json, sys, urllib.request, os

MODEL = os.environ.get("CHECK_MODEL", "gemini-3.8-flash")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"

def ask(wav, question, json_out=False):
    b64 = base64.b64encode(open(wav, "rb").read()).decode()
    cfg = {"temperature": 0}
    if json_out: cfg["responseMimeType"] = "application/json"
    body = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/wav", "data": b64}}, {"text": question}]}],
            "generationConfig": cfg}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    d = json.load(urllib.request.urlopen(req, timeout=300))
    t = "".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
    return json.loads(t) if json_out else t

if __name__ == "__main__":
    print(ask(sys.argv[1], "Transcribe this French audio verbatim with approximate timestamps (seconds) for each utterance. Include any English words, bracketed stage directions read aloud, hums, sighs or breaths as [non-verbal: ...]."))
