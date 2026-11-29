# PulseLedger — SMS Expense Tracker Landing Website

A React + Vite + TypeScript landing website for your SMS Expense Tracker mobile app, wired directly to **GitHub Releases** so visitors always download the latest signed `.apk` package.

## How GitHub Release Integration Works

1. The landing page queries the GitHub Releases API:
   `https://api.github.com/repos/<owner>/<repo>/releases/latest`
2. It automatically picks the best matching mobile installer asset (prioritizing universal/release `.apk` files, while listing all APK variants in the release).
3. Responses are cached in `sessionStorage` for 10 minutes to respect GitHub's unauthenticated API rate limit, with a manual **Check Latest** refresh button and a direct fallback link to `https://github.com/<owner>/<repo>/releases/latest`.
4. SHA-256 digests (when present on GitHub release assets) are displayed with one-click copy.

## Quick Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your mobile app's GitHub repository in `.env`:
   ```env
   VITE_GITHUB_REPO=your-github-username/your-mobile-app-repo
   VITE_APP_NAME=PulseLedger
   VITE_ASSET_MATCH=.apk
   ```
3. Run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

> **Tip:** You can also preview any public GitHub repository without changing `.env` by opening `?repo=owner/repo` in the URL or using the repository tester bar in the Download section.
