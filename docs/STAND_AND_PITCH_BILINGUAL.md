# GHID DE PREZENTARE, APĂRARE Q&A & POSTER (RO / EN)
## NeuroRead: Adaptive Typography, 5-Point Eye-ROI Gaze & TF-IDF Grounded Reader

> **Poster A0 Imprimabil**: [`docs/POSTER_A0_PRINT.html`](POSTER_A0_PRINT.html)

---

## 1. Pitch Oral în Limba Română (3 Minute — Juriul MoldSEF)

> *„Bună ziua, stimați membri ai juriului! Suntem `[Completați: Numele Dvs.]`, elevi în clasa a XII-a la `[Completați: Liceul]`, și vă prezentăm **NeuroRead** — o platformă gratuită și 100% offline de asistență la citire pentru elevii cu dislexie și ADHD.*
>
> *Peste 15% dintre elevi întâmpină aglomerare vizuală severă la textele academice, iar echipamentele comerciale de eye-tracking costă €1.450 pe unitate. Pe de altă parte, modelele LLM generative din cloud omit adesea informații sau inventează termeni falși la examene.*
>
> *NeuroRead rezolvă ambele probleme determinist, direct în browser:*
> 1. * **Senzor Ocular Dual Eye-ROI cu Calibrare în 5 Puncte (`gaze-tracker.js`):** Urmărește centroidul pupilar ponderat în regiunile centrale ale ochilor (0 octeți video trimiși în cloud). Când detectează un blocaj de fixație $>380\text{ ms}$, relaxează automat spațierea literelor (`+0.025em`) și aliniază rigla de focalizare.*
> 2. * **Condensare Deterministă cu Păstrare Integrală (`cognitive-chunker.js`):** Descompune ambele propoziții (`s1` și `s2`) în clauze scurte cu conectori simpli, verificând alinierea prin similitudine TF-IDF Cosine și avertizând explicit sub `0.70` — zero omitere tăcută și `0.0%` halucinații.*
> 3. * **Testare Empirică (`N = 30` texte) & Cronometru WPM Live:** În benchmark-ul nostru V8, scorul Flesch Reading Ease a crescut cu **`+5.5` puncte ($t = 5.76, p < 0.001$)** și lungimea per clauză a scăzut cu **`-22.5%`** în **`1.07 ms`**.*
>
> *Economic, un liceu din Moldova de 650 de elevi economisește **`310.273 MDL` (€15.710) în primul an** (`€1.099.000` în 20 de licee pe 5 ani). Vă invităm să încercați calibrarea în 5 puncte și testul WPM live!”*

---

## 2. English 3-Minute Pitch (Infomatrix Jury)

> *"Good morning, jury members! We are `[Fill in Names]`, presenting **NeuroRead** — a 100% offline, client-side assistive reading workspace built for students with dyslexia and ADHD.*
>
> *Commercial eye-trackers cost €1,450 per unit and assistive SaaS costs €120+/student/year, while cloud LLMs risk hallucinating exam facts or dropping key sentences.*
>
> *NeuroRead solves this deterministically in pure ES6:*
> - *Our **Dual Eye-ROI Gaze Tracker** uses 5-point affine calibration in volatile browser RAM (`0 bytes` egress), relaxing letter spacing (`+0.025em`) and centering the Focus Ruler automatically upon `>380 ms` fixation stalls.*
> - *Our **TF-IDF Cosine Chunker** condenses both sentences (`s1` and `s2`) into short plain-connective clauses without silent omission, flagging any unit below `0.70` Cosine instead of clamping scores.*
> - *Executed directly across **30 multi-domain academic passages**, NeuroRead improved Flesch Reading Ease by **`+5.5` points ($t = 5.76, p < 0.001$)** and cut words per syntactic clause by **`-22.5%`** with **`0.998` Cosine grounding** in **`1.07 ms`**.*
>
> *Financially, NeuroRead saves **`€15,710` (`310,273 MDL`) in Year 1 per Moldovan lyceum** and **`€1,099,000` (`~21.7M MDL`) across 20 schools over 5 years**. Please test our 5-point calibration and live WPM quiz!"*
