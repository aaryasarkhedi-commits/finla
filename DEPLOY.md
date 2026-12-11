# PowerShell Deployment Guide — WellWith™ Storefront

Complete step-by-step **Windows PowerShell** commands to verify, push to GitHub, and deploy the full-stack WellWith application (React + Vite frontend and Express + SQLite API) to **Vercel**.

> **Windows PowerShell note**: If PowerShell blocks `npm` or `npx` because of script execution policy (`npm.ps1 cannot be loaded`), use `npm.cmd` and `npx.cmd` as shown below.

---

## 1. Open Project & Verify Tools

```powershell
cd "D:\Demo Project"

# Ensure Node.js and Git are available in PATH (if newly installed)
$env:PATH = "C:\Program Files\nodejs;C:\Program Files\Git\cmd;$env:PATH"

node -v
npm.cmd -v
git --version
```

---

## 2. Install Dependencies, Test & Build Locally

Run these commands before deploying to make sure the backend API and Vite frontend build cleanly:

```powershell
# Install root, server, and client dependencies
npm.cmd install
npm.cmd --prefix server install
npm.cmd --prefix client install

# Run backend API integration tests (should pass 5/5)
npm.cmd run test:server

# Build the production React bundle (outputs to client/dist)
npm.cmd run build:client
```

---

## 3. Push Code to GitHub (PowerShell)

```powershell
# Check current repository status and remote
git status
git remote -v

# Set your Git author identity (if not already configured)
git config user.name "Your Name"
git config user.email "your-email@example.com"

# (Optional) Update remote URL if connecting a different repository
# git remote set-url origin https://github.com/<your-username>/<your-repo>.git

# Stage all changes, commit, and push to main
git add .
git commit -m "Prepare project and docs for deployment"
git push -u origin main
```

---

## 4. Deploy Directly to Vercel Using PowerShell (Vercel CLI)

Deploying with Vercel CLI uploads your exact workspace (including `vercel.json`, `api/index.js`, `client/`, and `server/`) directly, bypassing GitHub webhook issues.

### Step 4.1 — Log In to Vercel

```powershell
npx.cmd vercel login
```

Follow the browser prompt to authenticate your Vercel account.

### Step 4.2 — Link & Deploy Preview (First-Time Setup)

```powershell
npx.cmd vercel
```

When prompted by the interactive setup:
- **Set up and deploy `D:\Demo Project`?** → `Y`
- **Which scope should contain your project?** → Select your Vercel team/account
- **Link to existing project?** → `Y` (select `finlademo`) or `N` to create a fresh project
- **In which directory is your code located?** → `./` (press **Enter**)
- **Want to modify these settings?** → `N` (uses `vercel.json`)

### Step 4.3 — Deploy to Production

```powershell
npx.cmd vercel --prod
```

Copy the **Production URL** printed at the end (for example, `https://finlademo.vercel.app`).

---

## 5. Verify the Live Deployment in PowerShell

Replace `<your-vercel-url>` with your Production URL from Step 4.3:

```powershell
# 1. Check backend health endpoint
Invoke-RestMethod -Uri "https://<your-vercel-url>/api/health"

# 2. Check flagship product API endpoint
(Invoke-RestMethod -Uri "https://<your-vercel-url>/api/products/wellwith-sea-buckthorn-juice-300ml").product.title

# 3. Open the live storefront in your browser
Start-Process "https://<your-vercel-url>"
```

---

## 6. Useful Vercel CLI Commands (Logs & Redeploy)

```powershell
# List recent deployments
npx.cmd vercel ls

# Stream live runtime logs for serverless API routes (/api/*)
npx.cmd vercel logs https://<your-vercel-url>

# Force a clean production redeploy without cache
npx.cmd vercel --prod --force

# Pull Vercel project settings/environment variables locally
npx.cmd vercel env pull .env.local
```

---

## 7. Quick Troubleshooting

| Issue | Fix |
| :--- | :--- |
| `npm.ps1 cannot be loaded` | Use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`. |
| `404 NOT_FOUND` on Vercel | Ensure **Settings → General → Root Directory** is empty (`./`), **Framework Preset** is **Other**, and **Output Directory** override is **OFF** so [vercel.json](vercel.json) (`client/dist`) is used. |
| `/api/*` returns `500` on Vercel | In Vercel **Project Settings → General → Node.js Version**, set Node.js to **`22.x`** (required for `node:sqlite`). |
| `EADDRINUSE :::5000` locally | Stop the existing Node process using port `5000`: `Get-NetTCPConnection -LocalPort 5000 \| ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }` |
