# REZUMATUL PROIECTULUI / PROJECT ABSTRACT (Template A MoldSEF)

> **Competiție**: Concursul Național de Știință și Inginerie „MoldSEF” (Moldova Science and Engineering Fair)  
> **Categoria**: Tehnologia Informației și Comunicațiilor (Software Development & Clasa a XII-a R&D)  
> **Autor 1 (Tehnic, NLP & CV Lead)**: `[Completați: Nume Prenume Elev 1]`  
> **Autor 2 (Cercetare, UI/UX & Economie Lead)**: `[Completați: Nume Prenume Elev 2]`  
> **Îndrumător Științific**: `[Completați: Nume Prenume Profesor]`  
> **Instituția**: `[Completați: Numele Liceului, Chișinău, Republica Moldova]`

---

## REZUMAT ÎN LIMBA ROMÂNĂ

### 1. Introducere și Actualitatea Problemei
Peste 15–20% dintre elevi se confruntă cu dislexie de dezvoltare, ADHD sau stres vizual la citirea manualelor dense, suferind de „aglomerare vizuală” (*visual crowding*) și pauze sacadice prelungite (>350 ms). Soluțiile comerciale sunt fie costisitoare (trackere oculare €980–€1.450; SaaS €120–€180/elev/an), fie utilizează modele LLM generative care omit propoziții sau halucinează termeni esențiali de examen.

### 2. Ipoteza Științifică
$$\mathcal{H}_1: \text{Descompunerea frazelor dense (păstrând integral propozițiile } s_1 \text{ și } s_2\text{) în clauze scurte cu conectori simpli,}$$
$$\text{verificată prin similitudine deterministă TF-IDF Cosine și asociată cu detecția locală a blocajelor oculare (>380 ms),}$$
$$\text{crește scorul Flesch Reading Ease cu } \ge 4.0\text{ puncte } (p < 0.001) \text{ și reduce lungimea sintactică per clauză cu } \ge 20\%,$$
$$\text{menținând o aliniere vectorială } \ge 0.90\text{, } 0.0\%\text{ halucinații și latență CPU } \le 10\text{ ms, la cost 0 MDL.}$$

### 3. Metodologie și Arhitectură Tehnică
1. **Tipografie Sacadică Bionică (`bionic-engine.js`)**: Evidențiază morfemele inițiale (20%–70%) cu palete de contrast reduse de stres vizual (Rello & Baeza-Yates 2017) și fonturi 100% offline.
2. **Tracking Ocular Dual Eye-ROI cu Calibrare în 5 Puncte (`gaze-tracker.js`)**: Extrage centroidul pupilar ponderat exclusiv în regiunile centrale ale ochilor (evitând părul/sprâncenele) cu regresie afină în 5 puncte și zero transmisie video; la blocaj $>380\text{ ms}$, relaxează spațierea (`+0.025em`) și centrează rigla de focalizare.
3. **Condensator de Clauze Grounded (`cognitive-chunker.js`, `nlp-engine.js`)**: Păstrează conținutul ambelor propoziții ($s_1, s_2$), aplică verificare ne-plafonată Cosine/Jaccard (afișând avertisment explicit sub $0.70$) și generează dinamic graful de co-ocurență + cronometru integrat de testare WPM/quiz.

### 4. Rezultate Experimentale ($N = 30$ Texte Academice — `benchmarks/benchmark_results.csv`)
Executarea automată a codului ES6 pe 30 de fragmente din biologie, fizică, drept, chimie și economie a confirmat ipoteza $\mathcal{H}_1$:
- **Creștere Flesch Reading Ease**: de la `65.2` la **`70.7`** (**`+5.5` puncte**, test Student pereche $t = 5.76, p < 0.001$).
- **Reducere Sarcină Sintactică**: cuvintele per unitate au scăzut de la `19.7` cuv./frază la **`15.3` cuv./clauză** (**`-22.5%`**), fără omiterea propoziției $s_2$.
- **Aliniere & Viteză**: Similitudine Cosine **`0.998`**, Jaccard **`0.995`**, **`0.0%` halucinații**, latență medie NLP **`1.07 ms`**.

### 5. Impact Economic pentru Republica Moldova
Pentru un liceu de 650 elevi (78 asistați), NeuroRead elimină investiția inițială hardware (€5.900 / `116.525 MDL`) și licențele anuale SaaS (€9.810/an / `193.748 MDL/an`), rezultând o **economie în Anul 1 de `310.273 MDL` (€15.710)** per liceu și **`€1.099.000` (~`21.705.250 MDL`) pe 5 ani în 20 de licee**.

### 6. Bibliografie
1. Rayner, K. (1998). *Eye movements in reading and information processing: 20 years of research*. Psychological Bulletin, 124(3), 372–422.
2. Zorzi, M., Barbiero, C., Facoetti, A., et al. (2012). *Extra-large letter spacing improves reading in dyslexia*. PNAS, 109(28), 11455–11459.
3. Rello, L., & Baeza-Yates, R. (2017). *Good background colors and fonts for readers with dyslexia*. ACM TACCESS, 9(4), 1–28.
4. Kincaid, J. P., Fishburne, R. P., Rogers, R. L., & Chissom, B. S. (1975). *Derivation of new readability formulas*. U.S. Navy Research Branch Report 8-75.
5. Salton, G., & Buckley, C. (1988). *Term-weighting approaches in automatic text retrieval*. Information Processing & Management, 24(5), 513–523.
6. UNESCO (2021). *Recommendation on the Ethics of Artificial Intelligence* & EU GDPR Art. 9.

---
---

## ENGLISH ABSTRACT (TEMPLATE A — MOLDSEF)

**Authors**: `[Fill in: Student A Full Name]` & `[Fill in: Student B Full Name]`  
**Scientific Advisor**: `[Fill in: Advisor Full Name]` • **Institution**: `[Fill in: High School Name, Chișinău]`

### 1. Research Objective
NeuroRead is an offline, browser-native adaptive reader for students with dyslexia and ADHD, unifying bionic saccadic typography, 5-point calibrated dual eye-ROI stall detection, dynamic co-occurrence knowledge graphs, and deterministic TF-IDF vector-grounded clause condensation.

### 2. Testable Hypothesis
$$\mathcal{H}_1: \text{Condensing dense sentences (preserving both } s_1 \text{ and } s_2\text{) into shorter plain-connective clauses}$$
$$\text{verified by TF-IDF Cosine grounding (+ >380ms ocular stall relaxation) increases Flesch Reading Ease by } \ge 4.0\text{ pts } (p < 0.001)$$
$$\text{and reduces syntactic words per clause by } \ge 20\%\text{ with } \ge 0.90\text{ alignment, } 0.0\%\text{ hallucinations, and } \le 10\text{ ms latency.}$$

### 3. Methodology
1. **Dual Eye-ROI & 5-Point Affine Calibration (`gaze-tracker.js`)**: Replaces full-frame pixel scans with centered symmetric eye-band weighted centroids + 5-point linear regression (`0 bytes` video egress), triggering `+0.025em` spacing relaxation and Focus Ruler centering on `>380 ms` stalls.
2. **Full-Preservation Clause Chunker (`cognitive-chunker.js`, `nlp-engine.js`)**: Condenses both `s1` and `s2` cleanly, flags chunks below `0.70` Cosine instead of clamping scores, and provides an integrated live **WPM Test & Quiz** CSV logger.

### 4. Empirical Findings (`N = 30` Academic Passages)
Direct V8 execution of `benchmarks/run_benchmarks.js` confirmed $\mathcal{H}_1$: Flesch Reading Ease improved from `65.2` to **`70.7` (`+5.5 pts`, $t = 5.76, p < 0.001$)**, mean words per syntactic unit dropped **`-22.5%` (`19.7` → `15.3`)**, mean Cosine alignment reached **`0.998`** (`0.0%` hallucinations), at **`1.07 ms`** CPU latency.

### 5. Economic Benefit
Saves **`€15,710` (`310,273 MDL`) in Year 1 per Moldovan lyceum** (`€5,900` CapEx + `€9,810/yr` OpEx), scaling to **`€1,099,000` (`~21,705,250 MDL`) across 20 schools over 5 years**.

### 6. References
1. Rayner, K. (1998). *Psychological Bulletin*, 124(3), 372–422.
2. Zorzi, M., et al. (2012). *PNAS*, 109(28), 11455–11459.
3. Rello, L., & Baeza-Yates, R. (2017). *ACM TACCESS*, 9(4), 1–28.
4. Kincaid, J. P., et al. (1975). *U.S. Navy Research Branch Report 8-75*.
5. Salton, G., & Buckley, C. (1988). *Information Processing & Management*, 24(5), 513–523.
6. UNESCO (2021). *Recommendation on the Ethics of AI* & EU GDPR Art. 9.
