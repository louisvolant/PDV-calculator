# PDV – Voluntary Departure Plan Severance Calculator

An interactive, modular frontend application built with **Vite + React** to estimate severance packages under the French Voluntary Departure Plan (**Plan de Départ Volontaire - PDV**) and compare the **Old Regime** against the **PLFSS 2027 (Art. 6) & PLF 2027 (Art. 2)** reform proposals.

---

## 📌 Project Overview

This simulator computes legal and extra-legal indemnities, reclassification leave allowances, social contributions (CSG/CRDS), and estimated income tax impact across multiple termination types (PDV/PSE, dismissal, individual/collective mutual termination, corporate officer).

It runs 100% client-side with zero server dependencies, persistent browser storage (`localStorage`), bilingual support (FR/EN), and light/dark themes.

---

## ✨ Key Features

- **⚖️ Old Regime vs 2027 Reform Comparison**: Side-by-side comparison of the **2 PASS** historical regime vs the **1 PASS** cap proposed in **PLFSS 2027 (Art. 6)** and **PLF 2027 (Art. 2)**, with PASS 2026 (`€48,060`) and PASS 2027 (`€48,900`), TMI estimation, and 10 PASS / 5 PASS exclusion thresholds.
- **📊 Comprehensive Calculation Engine**: Computes legal severance (ILL), conventional severance (ICL), extra-legal multipliers, and reclassification leave allowances.
- **🔄 Local Storage Persistence**: Input values are automatically saved in your browser and restored on reload.
- **🌐 Bilingual Support (i18n)**: Instantly switch between English 🇬🇧 and French 🇫🇷.
- **🌓 Light & Dark Theme Toggles**: Responsive theme-matching with seamless transitions.
- **📉 Social Charges & Taxation Details**: Explicit breakdown of social contributions, deductible/non-deductible CSG/CRDS, and estimated income tax.

---

## 🚀 Tech Stack

- **Build Tool**: [Vite 8](https://vite.dev/)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Hosting**: [Cloudflare Pages](https://pages.cloudflare.com/)

---

## 🛠️ Installation & Local Development

Ensure you have [Node.js](https://nodejs.org/) (v20+ recommended) installed, then follow these steps:

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
Compiles TypeScript and bundles the static SPA into `dist/`:
```bash
npm run build
```

### 4. Local Preview
```bash
npm run preview
# or with Cloudflare Wrangler:
npm run pages:preview
```

---

## ☁️ Deployment on Cloudflare Pages

This project builds as a pure static SPA (`dist/`), with zero server runtime or OpenNext adapter required.

### Option A: Continuous Deployment via GitHub (Recommended)

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
3. Select your repository (`louisvolant/PDV-calculator`) and choose the `master` branch.
4. Configure the build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (default)
5. Set Environment Variables under **Environment variables (advanced)**:
   - Variable name: `NODE_VERSION`
   - Value: `20` (or `22`)
6. Click **Save and Deploy**. Cloudflare Pages will build and deploy the app on every push to `master`.

### Option B: Manual / CLI Deployment with Wrangler

```bash
npm run pages:deploy
```

---

## 🔐 Environment Variables & `keep_vars`

- **Git-based Deployments (Cloudflare Pages)**: Environment variables configured via the Cloudflare Dashboard (**Settings > Environment variables**) are preserved across builds.
- **CLI / Manual Deployments**: The `pages:deploy` script passes `--keep-vars` to `wrangler pages deploy dist` so remote dashboard variables are never overwritten.

---

## 💻 Code Quality & Testing

```bash
# Run unit tests
npm test

# Run linting
npm run lint

# Run type check
npx tsc --noEmit
```
