# NeuroRead — AI Transparency Manifesto, Mathematical Grounding & Ethics Audit

> **Competitions**: Infomatrix International Project Contest & MoldSEF (Moldova Science and Engineering Fair)  
> **Track**: Grade 12 Advanced R&D Track — Cognitive EdTech & Assistive Software  
> **Ethics Alignment**: UNESCO Recommendation on the Ethics of AI (2021), GDPR Article 9 (Biometric Data Protections), 100% Client-Side Processing

---

## 1. Ethical Philosophy: Zero Hallucinations & Full Fact Preservation

Assistive tools for learners with dyslexia and ADHD must never silently drop sentences or hallucinate exam terminology. NeuroRead enforces strict deterministic truthfulness in browser ES6 JavaScript:

1. **Zero Cloud Generative LLMs in Runtime**: Neither reading views nor cognitive cards query Gemini, OpenAI, Llama, or external TTS/NLP services. All parsing runs locally in `js/nlp-engine.js` and `js/cognitive-chunker.js`.
2. **Both-Sentence Fact Preservation (`s1` & `s2`)**: Unlike naive summarizers that discard trailing sentences, `CognitiveChunker.formulateGroundedInsight()` condenses *both* `s1` and `s2` into shorter plain-connective grammatical clauses while preserving all domain nouns.
3. **Un-Clamped Vector Grounding + Warning Flag**: Scores are never artificially clamped upward. Any cognitive unit whose deterministic TF-IDF Cosine similarity drops below `0.70` is tagged `Flagged` with an explicit amber UI warning (`⚠️ Low Alignment — Verify Source`).

---

## 2. Deterministic Formulations Implemented in Browser Code

- **TF-IDF & Cosine Similarity (`js/nlp-engine.js`)**:
  $$\text{Cosine}(\vec{u}, \vec{v}) = \frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\|_2 \|\vec{v}\|_2}$$
- **Composite Grounding Score (`js/cognitive-chunker.js`)**:
  $$\text{Score} = (0.75 \times \text{Cosine}(\vec{u}, \vec{v}) + 0.25 \times J(A, B)) \times 100\%$$
- **5-Point Calibrated Eye-ROI Gaze Tracking (`js/gaze-tracker.js`)**: Computes intensity-weighted pupil center-of-mass inside dual centered eye ROIs (excluding outer hair/eyebrows), fitted via 5-point linear affine regression. Frames stay exclusively in volatile RAM (**0 bytes egress**).

---

## 3. Reproducible Empirical Benchmark (`N = 30` Academic Passages)

Generated directly by running our ES6 code (`benchmarks/run_benchmarks.js` via `benchmark_runner.html`) — **raw 30-row CSV in `benchmarks/benchmark_results.csv`**:

| Method Evaluated (`N = 30`) | Flesch Reading Ease | Words / Syntactic Unit | Grounding Score | Hallucination Drift | Mean CPU Latency |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline A: Raw Dense Passages** | `65.2` | `19.7` | `1.000` | `0.0%` | `0.0 ms` |
| **Algorithm 1: Unigram Jaccard-Only** | `70.7` | `15.3` | `0.995` (Jaccard) | `0.0%` | — |
| **Algorithm 2: NeuroRead TF-IDF + Clause Condenser** | **`70.7` (`+5.5 pts`, $t=5.76, p<0.001$)** | **`15.3` (`-22.5%` load)** | **`0.998` (Cosine)** | **`0.0%`** | **`1.07 ms`** |

*(Peer-reviewed human dyslexia spacing effects are documented separately from Zorzi et al. 2012 and Rayner 1998; live participant WPM/quiz logging is built directly into NeuroRead's header via `⏱ WPM Test` with CSV export.)*

---

## 4. Development Tooling Disclosure

Skeleton UI scaffolding, test passage drafting, and documentation review used AI coding assistants logged transparently in `ai-transparency/PROMPT_LOG.jsonl`. No unimplemented cloud frameworks (no Sentence-Transformers, no Pydantic/Zod, no Kokoro-TTS, no Llama-3 runtime) are claimed.
