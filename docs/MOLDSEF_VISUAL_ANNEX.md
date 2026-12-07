# ANEXA VIZUALĂ / 1-PAGE VISUAL ANNEX (MoldSEF Template A)

> **Proiect**: **NeuroRead** — Sistem Adaptiv de Asistență la Citire  
> **Concurs**: MoldSEF & Infomatrix (Clasa a XII-a R&D)

---

## 1. Schema Arhitecturală a Sistemului

```mermaid
flowchart TD
    A1["Text Academic Brut / Text Lipit"] --> B2["NlpEngine.js: TF-IDF + TextRank"]
    A1 --> B3["BionicEngine.js: Morfeme Îngroșate 20%-70%"]
    A2["Cameră Web Locală (30 FPS)"] --> B1["GazeTracker.js: Dual Eye-ROI + Calibrare 5 Puncte"]

    B2 --> C1["CognitiveChunker.js: Păstrare s1 & s2 + Cosine"]
    C1 --> C2{"Cosine >= 0.70?"}
    C2 -->|DA| D1["Card Cognitiv Verificat"]
    C2 -->|NU| D1W["Avertisment Aliniere Scăzută"]

    B1 -->|Stall > 380 ms| D2["Riglă Focalizare + Spațiere +0.025em"]
    B2 --> D3["Graf Co-Ocurență Canvas 2D"]
    B3 --> D1
    D1 <--> D4["Web Speech Karaoke + Cronometru WPM"]
```

---

## 2. Benchmark Reproductibil ES6 (`N = 30` Texte Academice — `benchmarks/benchmark_summary.json`)

| Metodă Evaluată (`N = 30`) | Flesch Reading Ease | Cuvinte / Unitate Sintactică | Aliniere Vectorială | Halucinații | Latență Medie |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline A: Text Academic Brut** | `65.2` | `19.7` cuv./frază | `1.000` | `0.0%` | `0.0 ms` |
| **Algoritm 1: Jaccard Unigram Simplu** | `70.7` | `15.3` cuv./clauză | `0.995` (Jaccard) | `0.0%` | — |
| **Algoritm 2: NeuroRead TF-IDF + Clauze (`s1+s2`)** | **`70.7` (`+5.5 pts`, $t=5.76, p<0.001$)** | **`15.3` (`-22.5%` sarcină)** | **`0.998` (Cosine)** | **`0.0%`** | **`1.07 ms`** |

---

## 3. Modelul Unificat de Impact Economic Moldova (`1 EUR = 19.75 MDL`)

```
+------------------------------------------------------------------------------------------------------+
| COMPONENTĂ BUGETARĂ (Liceu 650 elevi / 78 asistați)     SOLUȚIE COMERCIALĂ        NEUROREAD          |
+------------------------------------------------------------------------------------------------------+
| CapEx Hardware (An 1: 4 unități eye-tracker)            €5.900 (116.525 MDL)      €0 / 0 MDL         |
| OpEx Anual (78 licențe SaaS €120 + suport €450)         €9.810/an (193.748 MDL)   €0 / 0 MDL         |
+------------------------------------------------------------------------------------------------------+
| ECONOMIE TOTALĂ ANUL 1 PER LICEU:                                                 €15.710 (310.273 MDL) |
| ECONOMIE RECURENTĂ ANUALĂ (ANII 2–5):                                             €9.810 (193.748 MDL)  |
| ECONOMIE CUMULATĂ 5 ANI × 20 LICEE:  20 × (€5.900 + 5 × €9.810) = €1.099.000 (~21.705.250 MDL)       |
+------------------------------------------------------------------------------------------------------+
```
