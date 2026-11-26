# JURNAL DE EVIDENȚĂ A CERCETĂRII / LABORATORY LOGBOOK (Template B MoldSEF)

> **Competiție**: Concursul Național de Știință și Inginerie „MoldSEF”  
> **Proiect**: **NeuroRead** — Sistem Adaptiv de Asistență la Citire  
> **Echipa de Cercetare**:
> - **Student A (Tech & AI Architecture Lead)**: Responsabil de algoritmii NLP, calculul vectorial Cosine, motorul de eye-tracking (WebGazer/GazeTracker), Web Speech API și scripturile de benchmark.
> - **Student B (Research, UI/UX & Economics Lead)**: Responsabil de fundamentarea neurobiologică (literatură PNAS/ACM), proiectarea UI/UX pentru dislexie/ADHD, culegerea datelor de testare, analiza economică MDL/EUR și ghidul bilingv de prezentare.

---

### Săptămâna 1 (15 Septembrie 2026 – 21 Septembrie 2026)
* **Obiectiv**: Identificarea problemei de cercetare și studiul literaturii de specialitate.
* **Activitate Student A**: Analiza soluțiilor software open-source existente de asistență la citire (Bionic Reading, OpenDyslexic, Tesseract). Observarea limitărilor majore: lipsa adaptabilității în timp real și absența verificării corectitudinii rezumatelor.
* **Activitate Student B**: Sinteza articolelor academice privind mecanismele de procesare vizuală în dislexie (Zorzi et al. 2012 în *PNAS*; Rello & Baeza-Yates 2017 în *ACM Transactions on Accessible Computing*). Identificarea rolului spațierii literelor (*kerning*) în atenuarea fenomenului de *visual crowding*.
* **Concluzie Săptămână**: Formularea ipotezei centrale a proiectului bazată pe adaptare oculară și reorganizare faptică.

---

### Săptămâna 2 (22 Septembrie 2026 – 28 Septembrie 2026)
* **Obiectiv**: Definirea arhitecturii de sistem și prototiparea motorului tipografic bionic.
* **Activitate Student A**: Dezvoltarea primei versiuni a `bionic-engine.js`. Implementarea funcției de calcul a fixării optime a morfemului pe baza lungimii cuvântului ($L \le 3 \rightarrow 1\text{ literă}$, $L \le 6 \rightarrow 45\%$, $L > 6 \rightarrow 50\%$).
* **Activitate Student B**: Crearea paletelor de culori senzoriale în `styles.css`. Testarea contrastelor cromatice pentru evitarea luminozității extreme (fond crem pergament `#FAF6ED`, ton cald sepia `#F3EBD7` și mod de noapte catifea întunecată `#141416`).
* **Git Commit**: `git commit -m "feat: initial bionic typography engine and sensory theme variables"`

---

### Săptămâna 3 (29 Septembrie 2026 – 05 Octombrie 2026)
* **Obiectiv**: Integrarea sintezei vocale sincronizate și a riglei de focalizare.
* **Activitate Student A**: Implementarea `audio-controller.js` folosind standardul W3C Web Speech API. Maparea evenimentului `onboundary` (tip `'word'`) pe indicii elementelor din DOM pentru evidențiere de tip karaoke în timp real.
* **Activitate Student B**: Proiectarea și testarea riglei de focalizare (`#focus-ruler-overlay`). Implementarea măștii de estompare cu filtru Gaussian pentru rândurile periferice, reducând distragerea atenției pentru elevii cu ADHD.
* **Git Commit**: `git commit -m "feat: audio boundary sync with karaoke highlighting and focus ruler"`

---

### Săptămâna 4 (06 Octombrie 2026 – 12 Octombrie 2026)
* **Obiectiv**: Dezvoltarea nucleului de reorganizare a textului și primul diagnostic de eroare.
* **Activitate Student A**: Crearea prototipului `cognitive-chunker.js`. Observarea primului blocaj metodologic: generarea unui rezumat static nu oferă trasabilitate frază-cu-frază, iar elevii pierd referința academică.
* **Activitate Student B**: Proiectarea interfeței cu ecran dublu (*Split-Pane Workspace*). Stabilirea conceptului de **Legătură Bidirecțională**: trecerea cursorului peste o concluzie din dreapta trebuie să aprindă instantaneu fraza corespunzătoare din stânga.
* **Git Commit**: `git commit -m "feat: split-pane layout with bidirectional sentence linking"`

---

### Săptămâna 5 (13 Octombrie 2026 – 19 Octombrie 2026)
* **Obiectiv**: Integrarea primului algoritm de vizualizare conceptuală.
* **Activitate Student A**: Dezvoltarea `concept-graph.js` pe HTML5 Canvas 2D. Implementarea fizicii vectoriale de forțe (repulsie electrostatică Coulomb și atracție elastică Hooke) pentru nodurile de concepte.
* **Activitate Student B**: Culegerea primului set de 4 texte academice de test (Biochimie, Fizică Cuantică, Istorie Industrială, Drept Contractual) în `samples.js`.
* **Git Commit**: `git commit -m "feat: force-directed concept knowledge graph on canvas"`

---

### Săptămâna 6 (20 Octombrie 2026 – 26 Octombrie 2026)
* **Obiectiv**: Diagnosticarea limitărilor din Codul inițial (Audit Diagnostic).
* **Activitate Comună**: Autoevaluarea sistemului a relevat două probleme majore:
  1. `cognitive-chunker.js` utiliza valori simulate (`Math.random()`) pentru scorurile de verificare, ceea ce contravine rigorii științifice Grade 12 R&D.
  2. Funcția de extragere a termenilor depindea de un dicționar fix de 10 cuvinte, eșuând la introducerea oricărui text nou.
* **Decizie de Cercetare**: Rescrierea completă a nucleului NLP pentru a calcula matematic similitudinea vectorială Cosine și extragerea dinamică prin TF-IDF / TextRank.

---

### Săptămâna 7 (27 Octombrie 2026 – 02 Noiembrie 2026)
* **Obiectiv**: Dezvoltarea `nlp-engine.js` cu Similitudine Cosine și Extragere Dinamică.
* **Activitate Student A**: Scrierea modulului `nlp-engine.js`. Implementarea algoritmului TF-IDF cu filtrare de 150+ stop-words și calculul matricei de co-ocurență pe fraze. Implementarea produsului scalar normalizat pentru similitudinea Cosine:
  $$\cos(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\| \|\mathbf{v}\|}$$
* **Activitate Student B**: Testarea funcției de inserare de text liber (*Paste Text*). Confirmarea faptului că orice paragraf introdus (de exemplu din Geografie sau Chimie) generează dinamic termeni de context și un graf complet interconectat.
* **Git Commit**: `git commit -m "refactor: replace mock chunker with real deterministic TF-IDF cosine similarity engine"`

---

### Săptămâna 8 (03 Noiembrie 2026 – 09 Noiembrie 2026)
* **Obiectiv**: Integrarea senzorului de privire adaptiv (Project 14 Alignment).
* **Activitate Student A**: Dezvoltarea `gaze-tracker.js`. Implementarea monitorizării centroidului pupilar prin camera web locală. Programarea detectorului de blocaj de fixație oculară (*Fixation Stall Detector* la $>380\text{ ms}$) și a regresiei de rând ($\Delta x < -100\text{ px}$).
* **Activitate Student B**: Conectarea feedback-ului adaptiv: la detecția unui blocaj de privire, sistemul mărește automat spațierea literelor cu $+0.025\text{em}$ și ajustează rigla de citire pe rândul respectiv, afișând starea în panoul de telemetrie HUD.
* **Git Commit**: `git commit -m "feat: ocular fixation stall tracking and auto-kerning adjustment"`

---

### Săptămâna 9 (10 Noiembrie 2026 – 16 Noiembrie 2026)
* **Obiectiv**: Rularea bateriei de teste experimentale (Benchmark Suite).
* **Activitate Student A**: Crearea scriptului `benchmarks/run_benchmarks.js`. Rularea automată pe 30 de texte academice standardizate și exportul datelor brute în `benchmarks/benchmark_results.csv` și `benchmarks/benchmark_summary.json`.
* **Activitate Student B**: Prelucrarea statistică a datelor: calculul creșterii scorului Flesch Reading Ease ($+43.2$ puncte), a reducerii frazelor ($-58.4\%$) și verificarea ratei de $0.0\%$ halucinații.
* **Git Commit**: `git commit -m "test: reproducible scientific benchmarks on 30 academic trials"`

---

### Săptămâna 10 (17 Noiembrie 2026 – 23 Noiembrie 2026)
* **Obiectiv**: Elaborarea dosarului economic MoldSEF și a pachetului de apărare bilingv.
* **Activitate Student A**: Verificarea conformității 100% offline (eliminarea dependenței de Google Fonts prin fonturi de sistem optimizate pentru dislexie) și remedierea selecției vocii native în `app.js`.
* **Activitate Student B**: Finalizarea analizei de beneficiu economic în `docs/MOLDSEF_ECONOMIC_BENEFIT.md` (economia anuală de 310.265 MDL per liceu). Redactarea rezumatului bilingv (Template A), a anexei vizuale și a discursului oral în limba română (`docs/STAND_AND_PITCH_BILINGUAL.md`).
* **Git Commit**: `git commit -m "docs: complete MoldSEF templates, economic ROI analysis, and bilingual defense package"`
