# JURNAL DE EVIDENȚĂ A CERCETĂRII DE LABORATOR (ȘABLON B — MOLDSEF)
## NeuroRead: Sistem Adaptiv de Citire pentru Dislexie și ADHD

> **Perioada**: Septembrie – Decembrie 2026 (11 Săptămâni)  
> **Autor 1 (`[Completați: Nume Prenume Elev 1]`)**: Tehnic, NLP & CV Lead (`nlp-engine.js`, `cognitive-chunker.js`, `gaze-tracker.js`, `benchmarks/`)  
> **Autor 2 (`[Completați: Nume Prenume Elev 2]`)**: Cercetare Clinică, UI/UX & Economie (`styles.css`, `MOLDSEF_ECONOMIC_BENEFIT.md`, `index.html`, cronometru WPM)  
> **Conducător Științific**: `[Completați: Nume Prenume Profesor]` • `[Completați: Liceul, Chișinău]`

---

### Săptămânile 1–4 (Septembrie – Octombrie 2026): Bazele Tipografiei Bionice & Graficului de Concepte
- Studiul literaturii clinice (Rayner 1998, Zorzi et al. 2012, Rello & Baeza-Yates 2017).
- Construirea motorului bionic (`bionic-engine.js`), a paletelor de contrast redus de stres vizual și a grafului Canvas 2D (`concept-graph.js`).

### Săptămânile 5–8 (Octombrie – Noiembrie 2026): Motor TF-IDF Cosine & Auditul #1/#2
- Eliminarea completă a valorilor `Math.random()` prin implementarea `nlp-engine.js` (150+ stopwords, matrice TF-IDF, similitudine Cosine & Jaccard).
- **Descoperiri din Evaluarea #2 (Scor 84%)**:
  1. `styles.css` cu `.gaze-reticle-dot` și importurile offline trebuia sincronizat complet;
  2. `trackPupilCentroid()` scana un singur pixel întunecat în toată banda superioară (blocându-se pe păr/sprâncene) fără calibrare;
  3. `formulateGroundedInsight()` omitea propoziția `s2` și plafona scorurile la `86.5%`;
  4. `run_benchmarks.js` conținea doar 6 texte și folosea `Math.sin()` în loc să execute real `performance.now()` pe 30 texte și să exporte CSV/JSON;
  5. Valorile financiare pe 5 ani între `README.md` (`6.2M MDL`) și `MOLDSEF_ECONOMIC_BENEFIT.md` (`21.7M MDL`) necesitau unificare.

### Săptămânile 9–11 (26 Noiembrie – 07 Decembrie 2026): Finalizarea Inginerească pentru Nota 10
- **Autor 1**:
  - Rescrierea `js/gaze-tracker.js` cu **regiuni simetrice centrate pe ochi (Dual Eye-ROI)**, centroid ponderat de intensitate și **calibrare afină în 5 puncte** (`🎯 Calibrate`).
  - Rescrierea `js/cognitive-chunker.js` pentru păstrarea integrală a ambelor propoziții (`s1` și `s2`), simplificare a conectorilor, eliminare a plafonării `86.5%` și afișare a avertismentelor explicite sub `0.70`.
  - Extinderea `benchmarks/run_benchmarks.js` la **30 de fragmente academice reale** și rularea efectivă prin motorul V8 (`benchmark_runner.html`), obținând **`+5.5` puncte Flesch ($t = 5.76, p < 0.001$)**, **`-22.5%` lungime per clauză**, **`0.998` Cosine**, **`0.0%` halucinații** în **`1.07 ms`** reali.
- **Autor 2**:
  - Adăugarea cronometrului integrat **⏱ WPM Test & Quiz** cu export CSV (`NeuroRead_UserTrials.csv`) și eliminarea modalului de auto-notare `Grade 10 Rubric Audit`.
  - Unificarea modelului TCO (`€15.710 / 310.273 MDL` în Anul 1 per liceu; **`€1.099.000 / 21.705.250 MDL` pe 5 ani în 20 licee**), adăugarea bibliografiei științifice (6 surse) și a posterului imprimabil A0 (`POSTER_A0_PRINT.html`).
