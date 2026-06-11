#!/usr/bin/env python3
"""
Generate narration audio for EVERY video in the portal.

Walks every  topic-*/<video name>/script.json , calls ElevenLabs once per
segment, and writes  <video>/audio/seg_NN.mp3  plus  <video>/audio/manifest.json
(durations) that the players read to sync slides.

USAGE
-----
1. pip install requests          (optional, exact durations: pip install mutagen)
2. Put your key in a .env file next to this script:

       ELEVENLABS_API_KEY=sk_your_key_here
       ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM   # optional, default = "Rachel"

   The .env stays on your machine — it is gitignored. Students only ever
   receive the players + the audio/ folders, never the key.

3. python generate_audio.py                 # all videos
   python generate_audio.py topic-01-*      # just matching folders (glob)

Players fall back to each segment's est_seconds if no audio is present, so
this step is optional for a working site — but produces the voiced version.
"""

import json
import os
import sys
from pathlib import Path

try:
    import requests
except ImportError:
    sys.exit("Missing dependency. Run:  pip install requests")

HERE = Path(__file__).parent
ENV_FILE = HERE / ".env"


def load_dotenv(path):
    """Minimal .env reader. A real environment variable always wins."""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


load_dotenv(ENV_FILE)

API_KEY = os.environ.get("ELEVENLABS_API_KEY")
VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM")  # Rachel
MODEL_ID = os.environ.get("ELEVENLABS_MODEL_ID", "eleven_multilingual_v2")

if not API_KEY:
    sys.exit(
        "ELEVENLABS_API_KEY not found.\n"
        f"Create a .env file at {ENV_FILE} with:\n"
        "    ELEVENLABS_API_KEY=sk_your_key_here\n"
    )


def mp3_duration_seconds(path: Path):
    """Best-effort duration via mutagen; else None (falls back to est_seconds)."""
    try:
        from mutagen.mp3 import MP3
        return round(MP3(str(path)).info.length, 2)
    except Exception:
        return None


def find_scripts(args):
    """Return script.json paths. Optional CLI globs filter topic folders."""
    if args:
        roots = []
        for pat in args:
            roots.extend(sorted(HERE.glob(pat)))
    else:
        roots = sorted(HERE.glob("topic-*"))
    scripts = []
    for root in roots:
        if root.is_dir():
            scripts.extend(sorted(root.glob("*/script.json")))
    return scripts


def generate_for(script_path: Path):
    spec = json.loads(script_path.read_text(encoding="utf-8"))
    folder = script_path.parent
    audio_dir = folder / "audio"
    audio_dir.mkdir(exist_ok=True)
    voice = spec.get("voice_settings", {})

    rel = folder.relative_to(HERE)
    print(f"\n>> {rel}  ({spec.get('role', '?')})")

    manifest = {"segments": []}
    for seg in spec["segments"]:
        seg_id = seg["id"]
        out = audio_dir / f"{seg_id}.mp3"
        print(f"  {seg_id} ...", end=" ", flush=True)

        resp = requests.post(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}",
            headers={
                "xi-api-key": API_KEY,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
            json={
                "text": seg["narration"],
                "model_id": MODEL_ID,
                "voice_settings": {
                    "stability": voice.get("stability", 0.5),
                    "similarity_boost": voice.get("similarity_boost", 0.75),
                    "style": voice.get("style", 0.0),
                    "use_speaker_boost": voice.get("use_speaker_boost", True),
                },
            },
            timeout=120,
        )
        if resp.status_code != 200:
            sys.exit(f"\nElevenLabs error {resp.status_code}: {resp.text[:300]}")

        out.write_bytes(resp.content)
        dur = mp3_duration_seconds(out) or seg.get("est_seconds")
        manifest["segments"].append({
            "id": seg_id,
            "scene": seg.get("scene") or seg.get("slide"),
            "file": f"audio/{seg_id}.mp3",
            "duration": dur,
        })
        print(f"ok ({dur}s)")

    (audio_dir / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print(f"  [done] {len(manifest['segments'])} clips + manifest.json")


def main():
    scripts = find_scripts(sys.argv[1:])
    if not scripts:
        sys.exit("No topic-*/*/script.json found.")
    print(f"Found {len(scripts)} video script(s). Voice={VOICE_ID}, model={MODEL_ID}")
    for sp in scripts:
        generate_for(sp)
    print("\nDone. Serve the folder (python -m http.server) and open index.html.")


if __name__ == "__main__":
    main()
