"""Contrôle des prises par Gemini (compréhension audio) : transcription mot à mot, sons non verbaux, tags lus à voix haute."""
import base64, json, sys, os, glob, urllib.request, time
MODEL = os.environ.get("CHECK_MODEL", "gemini-3.5-flash")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
Q = ("You will hear {n} French audio clips, in order. For each clip, return a JSON object with: "
     "\"clip\" (1-based index), \"transcript\" (verbatim French words heard, nothing corrected), "
     "\"non_verbal\" (list of non-speech sounds heard with approximate seconds: laughs, breaths, sighs, hums, clicks, background noise), "
     "\"english_or_stage_directions_spoken\" (any English words or bracketed directions read aloud, else empty), "
     "\"whispered\" (true/false), \"accent\" (Metropolitan French / Québécois / other, with the word that betrays it if not metropolitan). "
     "Return a JSON array only.")
def check(files):
    parts = []
    for f in files:
        parts.append({"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(open(f, "rb").read()).decode()}})
    parts.append({"text": Q.format(n=len(files))})
    body = {"contents": [{"parts": parts}], "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    for i in range(4):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(URL, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}), timeout=200))
            return json.loads("".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"]))
        except Exception as e:
            print("retry", e, file=sys.stderr); time.sleep(15)
if __name__ == "__main__":
    out = {}
    groups = {}
    for f in sorted(glob.glob(sys.argv[1] + "/*.wav")):
        groups.setdefault(os.path.basename(f).split("_prise")[0], []).append(f)
    for g, fs in groups.items():
        r = check(fs)
        for f, x in zip(fs, r or [{}] * len(fs)):
            out[os.path.basename(f)] = x
            print(os.path.basename(f), json.dumps(x, ensure_ascii=False), flush=True)
    json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
