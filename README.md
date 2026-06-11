# Python Programming Fundamentals — Module 1

Two complete, interactive learning portals for **Module 1: Introduction to Python**, built from a Mastery Agent course brief. Static site — no build step.

- **Topic 1 — Getting Started with Python:** variables, data types, variable assignment, comparison operators.
- **Topic 2 — Basic Control Structures:** input handling, string indexing, boolean values, logical operators (`and` / `or` / `not`).

Open `index.html` for the course landing, which links to each topic portal.

## The 8-step learning arc (per topic)
1. **Motivation** — 90-second real-world hook (interactive video)
2. **Concept explainer** — 3-minute whiteboard walk-through, pauses for you to predict
3. **Worked example** — built line by line, ends with **real Python in the browser** (Pyodide)
4. **Adaptive practice** — constrained CAT, difficulty adapts via 2-parameter-logistic IRT
5. **Flashcards** — vocabulary + code prediction
6. **Recap** — interactive key-takeaways video
7. **Cheatsheet** — take-away reference (also a slide-out drawer, available anywhere)

## Structure
```
index.html                         course landing → 2 topic cards + progress
generate_audio.py                  generates ElevenLabs narration for every video
.env.example                       copy to .env and add your key (gitignored)
topic-01-getting-started/
  index.html                       portal shell (sidebar arc-nav + player + practice…)
  motivation video/                script.json + player.html + audio/
  concept explainer/               script.json + player.html + audio/
  worked example/                  script.json + player.html + audio/
  recap video/                     script.json + player.html + audio/
  learning-experience/
    css/{styles.css, player.css}
    js/{player-engine.js, items.js, irt.js, practice.js}
topic-02-control-structures/       (identical layout)
```
- Each video folder's `script.json` is the single source of truth (narration, scenes, animations).
- `player-engine.js` is one reusable seekable player; the portal embeds it, and each folder's `player.html` is a standalone version of the same engine.
- `items.js` holds the IRT item bank + practice blueprint; `irt.js` is the shared 2PL engine.

## Run locally
```bash
cd python-fundamentals
python -m http.server 8000
# open http://localhost:8000/
```
Audio must be served over HTTP (not file://). Players fall back to estimated timings if audio is absent.

## Generate narration audio (optional)
```bash
pip install requests mutagen
cp .env.example .env          # then add your ELEVENLABS_API_KEY
python generate_audio.py      # all videos  (or: python generate_audio.py topic-01-*)
```

## Deploy
Any static host. Push the folder to GitHub and connect Vercel / Netlify / GitHub Pages — no build command, output is the repo root.
