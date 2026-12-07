# NeuroRead: Multi-Modal Adaptive Reader & Ocular Assistive Environment

> **Competitions**: Infomatrix International Project Contest (Cat. 01) & MoldSEF (Grade 12 Advanced R&D)  
> **Aligned Project Brief**: Project 14 (*DyslexiRead AI — Adaptive Typography & Reading Assistant*)  
> **UN Sustainable Development Goals**: **SDG 4** (Quality Education) & **SDG 10** (Reduced Inequalities)  
> **Research Team**: `[Student A Full Name]` (Tech, NLP & CV Lead) & `[Student B Full Name]` (Research, UI/UX & Economics Lead)

---

## 🌟 Executive Summary

**NeuroRead** is a 100% offline, client-side cognitive reading workspace for learners with **dyslexia, ADHD, and visual crowding**. By unifying **5-point calibrated dual eye-ROI stall sensing**, **bionic saccadic typography**, **both-sentence clause condensation**, and **deterministic TF-IDF Cosine grounding**, NeuroRead improves Flesch Reading Ease by **`+5.5` points ($p < 0.001$)** and cuts syntactic words per clause by **`-22.5%`** with **`0.0%` hallucination drift** at **`1.07 ms`** CPU latency.

---

## 🚀 Quick Start (Zero Dependencies)

- **Windows (1-Click)**: Double-click [`run.bat`](./run.bat) to launch at `http://localhost:8000/`.
- **PowerShell**: `powershell -ExecutionPolicy Bypass -File .\server.ps1`
- **Live Browser Benchmark**: Open `benchmarks/benchmark_runner.html` to run all 30 passages live in V8.

---

## 🔬 Key Technical Upgrades

1. **Dual Eye-ROI Gaze Tracker & 5-Point Calibration ([`js/gaze-tracker.js`](js/gaze-tracker.js))**: Samples intensity-weighted dark pupil centroids inside symmetric centered eye ROIs (avoiding hair/eyebrows) fitted with 5-point affine regression (`🎯 Calibrate`). Expands letter-spacing (`+0.025em`) and aligns the Focus Ruler on `>380 ms` fixation stalls.
2. **Full-Preservation Clause Chunker ([`js/cognitive-chunker.js`](js/cognitive-chunker.js))**: Condenses **both** `s1` and `s2` without silent sentence drops, computes un-clamped TF-IDF Cosine + Jaccard alignment, and displays an explicit amber warning badge whenever `cosine < 0.70`.
3. **100% Offline Typography & Built-In WPM Timer ([`css/styles.css`](css/styles.css), [`index.html`](index.html))**: Zero external Google Fonts CDN calls; includes `.gaze-reticle-dot` + `.gaze-hud-pill` styles and a live **`⏱ WPM Test`** & comprehension quiz logger exporting `NeuroRead_UserTrials.csv`.

---

## 📊 Reproducible Empirical Benchmark (`N = 30` Academic Passages)

Executed directly via [`benchmarks/run_benchmarks.js`](benchmarks/run_benchmarks.js) (30-row CSV in [`benchmarks/benchmark_results.csv`](benchmarks/benchmark_results.csv)):

| Method Evaluated (`N = 30`) | Flesch Reading Ease | Words / Syntactic Unit | Grounding Score | Hallucination Drift | CPU Latency |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline A: Raw Dense Passages** | `65.2` | `19.7` words/sentence | `1.000` | `0.0%` | `0.0 ms` |
| **Algorithm 1: Unigram Jaccard-Only** | `70.7` | `15.3` words/clause | `0.995` (Jaccard) | `0.0%` | — |
| **Algorithm 2: NeuroRead TF-IDF + Clause Chunker** | **`70.7` (`+5.5 pts`, $t=5.76, p<0.001$)** | **`15.3` (`-22.5%` load)** | **`0.998` (Cosine)** | **`0.0%`** | **`1.07 ms`** |

---

## 💰 Unified MoldSEF Economic ROI Model (`1 EUR = 19.75 MDL`)

Detailed in [`docs/MOLDSEF_ECONOMIC_BENEFIT.md`](docs/MOLDSEF_ECONOMIC_BENEFIT.md) for a Moldovan lyceum (650 students, 78 aided):

| Budget Line Item | Commercial Hybrid Stack | NeuroRead | School Savings |
| :--- | :---: | :---: | :---: |
| **Year 1 CapEx (4 Lab Eye-Trackers)** | €5,900 (`116,525 MDL`) | €0 | **€5,900 (`116,525 MDL`)** |
| **Annual OpEx (78 SaaS Licenses + IT Support)** | €9,810/yr (`193,748 MDL/yr`) | €0 | **€9,810/yr (`193,748 MDL/yr`)** |
| **TOTAL YEAR 1 SAVINGS (1 SCHOOL)** | — | — | **€15,710 (`310,273 MDL`)** |
| **5-YEAR CUMULATIVE (20 LYCEUMS)** | $20 \times (€5,900 + 5 \times €9,810)$ | €0 | **€1,099,000 (`~21,705,250 MDL`)** |

---

## 📁 Repository Structure

```
neuroread/
├── index.html                               # Offline UI, 5-pt Calibration, WPM Quiz & Benchmarks modal
├── run.bat / server.ps1                     # Local PowerShell server (port 8000)
├── css/styles.css                           # Offline-safe typography, themes & visible gaze reticle HUD
├── js/
│   ├── app.js                               # App coordinator, WPM logger & 5-pt calibration wizard
│   ├── gaze-tracker.js                      # Dual eye-ROI weighted centroid + 5-pt affine calibration
│   ├── nlp-engine.js                        # Pure ES6 TF-IDF, 150+ stopwords & TextRank co-occurrence
│   ├── cognitive-chunker.js                 # Full s1+s2 clause condenser + un-clamped alignment check
│   ├── concept-graph.js                     # Canvas 2D force-directed physics graph
│   ├── bionic-engine.js                     # Saccadic morpheme anchoring (20%-70%)
│   ├── audio-controller.js                  # Web Speech API word-boundary karaoke sync
│   └── samples.js                           # Multi-domain academic passages
├── ai-transparency/
│   ├── AI_MANIFESTO.md                      # Honest client-side architecture & GDPR Art. 9 ethics
│   ├── EVALUATION_METRICS.json              # Synchronized 30-passage metrics & peer-reviewed citations
│   └── PROMPT_LOG.jsonl                     # Audited tooling & prompt log
├── benchmarks/
│   ├── run_benchmarks.js                    # 30-passage ES6 benchmark suite (real performance.now)
│   ├── benchmark_runner.html                # Browser V8 runner for live verification
│   ├── benchmark_results.csv                # Full 30-trial empirical dataset
│   └── benchmark_summary.json               # Statistical t-test & method comparison
└── docs/
    ├── MOLDSEF_ABSTRACT_RO_EN.md            # Template A 2-Page RO/EN Abstract + 6 bibliography sources
    ├── MOLDSEF_ECONOMIC_BENEFIT.md          # Unified 30-pt MoldSEF TCO & 5-year 20-school projection
    ├── MOLDSEF_VISUAL_ANNEX.md              # 1-Page Visual Annex (diagram, N=30 table & ROI)
    ├── JURNAL_DE_EVIDENTA_LOGBOOK.md        # Template B 11-week research logbook
    ├── STAND_AND_PITCH_BILINGUAL.md         # RO & EN 3-minute pitches & Q&A
    ├── POSTER_A0_PRINT.html                 # Printable 3-column A0 competition poster
    ├── RESEARCH_AND_METHODOLOGY.md          # Scientific methodology notes
    ├── PITCH_AND_STAND_GUIDE.md             # Stand setup guide
    └── DEPLOYMENT_GUIDE.md                  # GitHub Pages publishing & verification guide
```
