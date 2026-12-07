# NeuroRead: GitHub Publishing & Verification Guide

> **Target**: **GitHub Pages** (Free HTTPS live URL for MoldSEF & Infomatrix Jury)

---

## 1. Upload All Folders Completely (Important!)

When uploading via GitHub's web interface (*Add file → Upload files*), **do not skip subfolders**. Specifically ensure **`css/`**, **`js/`**, **`ai-transparency/`**, **`benchmarks/`**, and **`docs/`** are all updated!

- **Recommended (Zero Missed Subfolders):** Use **[GitHub Desktop](https://desktop.github.com/)** to commit and push the entire `neuroread/` directory cleanly.
- **Browser Upload Method (`github.com/new` → `Add file → Upload files`):**
  1. Root files: `index.html`, `README.md`, `run.bat`, `server.ps1`
  2. `css/` (`styles.css` — contains `.gaze-reticle-dot`, `.gaze-hud-pill`, zero external Google Fonts)
  3. `js/` (`app.js`, `gaze-tracker.js`, `cognitive-chunker.js`, `nlp-engine.js`, `concept-graph.js`, `bionic-engine.js`, `audio-controller.js`, `samples.js`)
  4. `ai-transparency/` (`AI_MANIFESTO.md`, `EVALUATION_METRICS.json`, `PROMPT_LOG.jsonl`)
  5. `benchmarks/` (`run_benchmarks.js`, `benchmark_runner.html`, `benchmark_results.csv` [30 trials], `benchmark_summary.json`)
  6. `docs/` (MoldSEF Template A RO/EN, Economic Benefit Model, Visual Annex, Logbook, Bilingual Pitch, Printable A0 Poster)

---

## 2. Enable GitHub Pages

1. Go to **Repository → Settings → Pages**.
2. Set **Branch** to `main` and **Folder** to `/(root)` → **Save**.
3. Open `https://<your-username>.github.io/neuroread/` after ~60 seconds.

---

## 3. Post-Upload Verification Checklist (30 Seconds)

1. Confirm header displays **`🎯 Calibrate`**, **`⏱ WPM Test`**, and **`📊 Benchmarks & ROI`** (no self-grading `Grade 10 Rubric Audit` button).
2. Click **`👁 Gaze Sensor`** → verify the red `#gaze-reticle-dot` is visibly moving on screen (confirming `css/styles.css` updated properly!).
3. Open `benchmarks/benchmark_runner.html` on your live URL to verify all 30 passages execute live in browser V8 matching `benchmark_summary.json`.
