# NeuroRead: GitHub Publishing & Live Hosting Guide

> **Project Directory**: `C:\Users\user\.gemini\antigravity\scratch\neuroread`  
> **Target Competitions**: **Infomatrix International Contest & MoldSEF (Moldova Science & Engineering Fair)**  
> **Deployment Target**: **GitHub Pages** (Free, HTTPS, Permanent Live URL for Evaluation Jury)

---

## 🌟 Overview

NeuroRead is engineered with a **zero-dependency, browser-native ES6 architecture**. Because it requires no backend servers, database drivers, or node packages, it can be published in under 3 minutes directly to **GitHub Pages**, providing judges with a lightning-fast, interactive web experience on any laptop, tablet, or phone.

---

## Method 1: The Fast Web Browser Upload (No Git Required)

### Step 1: Create a GitHub Repository
1. Log in to [github.com](https://github.com/).
2. In the top-right corner, click **`+`** → **New repository**.
3. Name the repository: **`neuroread`**.
4. Set visibility to **Public** (required for free GitHub Pages hosting).
5. Leave "Add a README file" unchecked (you will upload the project's comprehensive README).
6. Click **Create repository**.

### Step 2: Upload Files
1. On the newly created repository page, click **Add file** → **Upload files**.
2. Open Windows File Explorer and navigate to:  
   👉 `C:\Users\user\.gemini\antigravity\scratch\neuroread`
3. Drag and drop all files and folders into GitHub's upload box:
   * `index.html`
   * `css/` (contains `styles.css`)
   * `js/` (contains `app.js`, `gaze-tracker.js`, `nlp-engine.js`, `cognitive-chunker.js`, `bionic-engine.js`, `concept-graph.js`, `audio-controller.js`, `samples.js`)
   * `ai-transparency/` (contains `AI_MANIFESTO.md`, `PROMPT_LOG.jsonl`, `EVALUATION_METRICS.json`)
   * `benchmarks/` (contains `benchmark_results.csv`, `benchmark_summary.json`, `run_benchmarks.js`)
   * `docs/` (contains MoldSEF Abstract RO/EN, Economic Benefit Model, Logbook, Visual Annex, Pitch scripts)
   * `README.md`
   * `run.bat` & `server.ps1`
4. In the commit message box, enter: `feat: Grade 10 MoldSEF & Infomatrix release of NeuroRead`.
5. Click **Commit changes**.

---

## Method 2: Enabling GitHub Pages

Once files are committed:
1. In your GitHub repository, click the **Settings** tab (gear icon at top).
2. In the left-hand navigation menu, select **Pages** (under the "Code and automation" group).
3. Under **Build and deployment**:
   * **Source**: Choose **Deploy from a branch**.
   * **Branch**: Select **`main`** (or `master`) from the dropdown.
   * **Folder**: Leave as **`/ (root)`**.
4. Click **Save**.
5. Wait 60–90 seconds, then refresh the page.
6. A notification banner will appear displaying your live link:  
   `Your site is live at https://<your-username>.github.io/neuroread/`

---

## Method 3: Command-Line Git Push (For Developers)

If Git is installed on your local workstation:

```bash
# 1. Open terminal in the NeuroRead root directory
cd "C:\Users\user\.gemini\antigravity\scratch\neuroread"

# 2. Initialize git and switch to main branch
git init
git branch -M main

# 3. Stage and commit all project files
git add .
git commit -m "feat: complete Grade 10 NeuroRead package for MoldSEF & Infomatrix"

# 4. Link your remote GitHub repository
git remote add origin https://github.com/<your-username>/neuroread.git

# 5. Push to GitHub
git push -u origin main
```

---

## 🎪 Competition Booth & Stand Tip: Interactive QR Code

Once your GitHub Pages link is live:
1. Copy your live web link: `https://<your-username>.github.io/neuroread/`.
2. Generate a high-resolution QR code using any free generator (e.g., [qr-code-generator.com](https://www.qr-code-generator.com/)).
3. Insert this QR code onto your **A0 Presentation Poster** and your **Table Standee Display**.
4. **During the jury interview**: Invite judges to scan the QR code with their smartphones or tablets to test the Bionic saccadic fixation, karaoke speech sync, and dynamic text analysis live on their personal devices!
