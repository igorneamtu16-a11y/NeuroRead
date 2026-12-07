# NeuroRead: MoldSEF Economic Benefit Analysis & Unified Financial Model

> **Competitions**: MoldSEF (Moldova Science and Engineering Fair) & Infomatrix  
> **Evaluation Pillar**: **Pillar 1: Practical & Economic Value (30 Points)**  
> **Exchange Rate Baseline**: `1 EUR = 19.75 MDL` (Moldovan Leu)

---

## 1. Executive Economic Summary

Commercial eye-tracking hardware (€980–€1,450/unit) and assistive EdTech SaaS platforms (€60–€180/student/year) are financially inaccessible for most Moldovan public lyceums. **NeuroRead** eliminates both capital and recurring software barriers:

- **Hardware CapEx**: **0 EUR / 0 MDL** (uses standard laptop/lab webcams already available in school IT labs).
- **Software OpEx**: **0 EUR / 0 MDL** (100% client-side open ES6 web app; zero cloud API or SaaS fees).
- **Year 1 Direct Savings (1 Lyceum, 650 Students / 78 Aided)**: **€15,710 (310,273 MDL)**.
- **5-Year Cumulative Municipal Savings (20 Lyceums)**: **€1,099,000 (~21,705,250 MDL)**.

---

## 2. Market Competitor Price Benchmark

| Solution Category | Commercial Product | Hardware Cost (EUR / MDL) | Annual Per-Student License (EUR / MDL) | Offline & Grounding |
| :--- | :--- | :---: | :---: | :--- |
| **Hardware Eye-Tracker** | **Tobii PCEye / EyeMobile** | €1,450 / 28,638 MDL | €250 / 4,938 MDL (Support) | Proprietary USB drivers |
| **Ocular Peripheral** | **Irisbond Hiru Tracker** | €980 / 19,355 MDL | €180 / 3,555 MDL | Requires Windows calibration |
| **Assistive SaaS** | **Kurzweil 3000** | €0 | €180 / 3,555 MDL / student | Cloud-dependent |
| **TTS Reader App** | **Speechify Premium** | €0 | €139 / 2,745 MDL / student | Cloud-only, no vector grounding |
| **Open R&D Solution** | **NeuroRead (Ours)** | **€0 / 0 MDL** | **€0 / 0 MDL** | **100% Offline & TF-IDF Grounded** |

---

## 3. Unified Total Cost of Ownership (TCO) — 1 Moldovan Lyceum (650 Students, 78 Aided)

| Cost Line Item (Unified Canonical Model) | Commercial Hybrid Stack | NeuroRead Deployment | School Net Savings |
| :--- | :---: | :---: | :---: |
| **CapEx (Year 1): 4 Lab Eye-Trackers (@ €1,475)** | €5,900 (`116,525 MDL`) | €0 (`0 MDL`) | **€5,900 (`116,525 MDL`)** |
| **OpEx (Annual): 78 Student SaaS Licenses (@ €120/yr)** | €9,360/yr (`184,860 MDL/yr`) | €0 (`0 MDL`) | **€9,360/yr (`184,860 MDL/yr`)** |
| **OpEx (Annual): IT Support & Cloud Bandwidth** | €450/yr (`8,888 MDL/yr`) | €0 (`0 MDL`) | **€450/yr (`8,888 MDL/yr`)** |
| **TOTAL YEAR 1 SAVINGS PER LYCEUM** | **€15,710 (`310,273 MDL`)** | **€0 (`0 MDL`)** | **€15,710 (`310,273 MDL`)** |
| **RECURRING ANNUAL OPEX SAVINGS (YEARS 2–5)** | **€9,810/yr (`193,748 MDL/yr`)** | **€0 (`0 MDL`)** | **€9,810/yr (`193,748 MDL/yr`)** |

---

## 4. Unified 5-Year Municipal Projection (20 Lyceums)

$$\text{5-Year Savings (1 School)} = \text{CapEx} + 5 \times \text{OpEx} = €5,900 + 5 \times €9,810 = \mathbf{€54,950\ (1,085,263\text{ MDL})}$$

$$\text{5-Year Municipal Savings (20 Lyceums)} = 20 \times €54,950 = \mathbf{€1,099,000\ (\approx 21,705,250\text{ MDL})}$$

- **Zero Bandwidth Overhead**: Rural Moldovan schools operate NeuroRead locally at **0 KB external traffic**, deployable across a 30-PC laboratory in under 5 minutes.
