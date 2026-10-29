# NeuroRead: GitHub Publishing & Live Hosting Guide

> **Project Directory**: `C:\Users\user\.gemini\antigravity\scratch\neuroread`  
> **Deployment Target**: **GitHub Pages** (Free, HTTPS, Permanent Live URL for Infomatrix Jury)

---

## Method 1: The Quickest Browser Method (No Git Installation Needed)

Since NeuroRead is a pure, static web application with `index.html` in the root folder, you can publish it in 3 minutes directly through the GitHub website.

### Step 1: Create a New GitHub Repository
1. Go to [github.com](https://github.com/) and sign in.
2. Click the **`+`** icon in the top-right corner and select **New repository**.
3. Name your repository: **`neuroread`**.
4. Set it to **Public** (required for free GitHub Pages).
5. Check the box **"Add a README file"** (or leave unchecked).
6. Click **Create repository**.

### Step 2: Upload Project Files
1. On your new repository page, click the **Add file** dropdown button and select **Upload files**.
2. Open your local project folder in Windows File Explorer:  
   👉 `C:\Users\user\.gemini\antigravity\scratch\neuroread`
3. Select and drag all files and folders into the GitHub upload area:
   * `index.html`
   * `css/`
   * `js/`
   * `ai-transparency/`
   * `docs/`
   * `README.md`
4. Type a commit message: `feat: Initial NeuroRead competition release`.
5. Click the green **Commit changes** button.

---

## Method 2: Enabling GitHub Pages (Making the Website Live!)

Once your files are on GitHub, turn on **GitHub Pages** to get your public `.github.io` link:

1. Inside your repository on GitHub, click the **Settings** tab (the gear icon on the top right).
2. On the left sidebar menu, scroll down to the **Code and automation** section and click **Pages**.
3. Under **Build and deployment**:
   * **Source**: Choose **Deploy from a branch**.
   * **Branch**: Select **`main`** (or `master`) from the dropdown.
   * **Folder**: Leave as **`/ (root)`**.
4. Click **Save**.
5. Wait about 60 to 90 seconds. Refresh the page.
6. A green banner will appear at the top saying:  
   `Your site is live at https://<your-username>.github.io/neuroread/`

---

## Method 3: The Command-Line Method (If Git is Installed)

If you have Git installed on your computer:

```bash
# 1. Navigate to the project directory
cd "C:\Users\user\.gemini\antigravity\scratch\neuroread"

# 2. Initialize local repository
git init
git branch -M main

# 3. Add all files and commit
git add .
git commit -m "feat: complete NeuroRead project for Infomatrix Category 01"

# 4. Connect to your GitHub repository
git remote add origin https://github.com/<your-username>/neuroread.git

# 5. Push to GitHub
git push -u origin main
```

---

## 🎪 Infomatrix Competition Tip: Stand QR Code

Once your website is live:
1. Copy your live URL: `https://<your-username>.github.io/neuroread/`.
2. Go to any free QR code generator (like [qr-code-generator.com](https://www.qr-code-generator.com/)).
3. Generate a QR code pointing to your live link.
4. Print this QR code on your competition poster, flyers, and table stand card so judges can scan and test NeuroRead immediately on their own phones and tablets!
