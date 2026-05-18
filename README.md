# ⛽ Fuel Log — Vehicle Tracker PWA

A Progressive Web App for tracking fuel consumption for your Car & Bike. Works offline, syncs with Google Sheets, and installs on your phone like a native app.

---

## 📱 What You Get

| Feature | Description |
|---------|-------------|
| **🚗 Car + 🏍️ Bike Tracking** | Separate tabs with distinct color themes |
| **⛽ Fuel + KM Entries** | Full fill-up logs or KM-only readings |
| **🏠 Own / 🏢 Office Split** | Track who paid for bike fuel |
| **📊 Mileage Insights** | Auto-calculated km/L with range estimates |
| **☁️ Google Sheets Sync** | Backup & access data from anywhere |
| **📴 Offline Support** | Works without internet, auto-syncs when back |
| **📲 Installable App** | Add to home screen — no app store needed |

---

## 🚀 Quick Start (3 Options)

### Option A: GitHub Pages (Easiest — Free Forever)

1. **Fork or create a new repo** on [github.com](https://github.com)
2. **Upload these files** to the repo:
   - `index.html`
   - `manifest.json`
   - `service-worker.js`
   - `icons/` (folder with all PNGs)
3. Go to **Settings → Pages** → Select **Deploy from Branch** → Choose `main` → `/ (root)`
4. Your app is live at `https://YOURUSERNAME.github.io/REPO-NAME/`
5. Open on your phone → Tap "Add to Home Screen" → Done! ✅

**Time:** 5 minutes | **Cost:** $0

---

### Option B: Netlify Drop (Drag & Drop)

1. Go to [netlify.com](https://netlify.com) → Sign up (free)
2. Go to **Sites → Add new site → Deploy manually**
3. **Drag & drop** this entire folder
4. Get a free URL like `https://fuel-log-abc123.netlify.app`
5. Optional: Add custom domain in Settings

**Time:** 2 minutes | **Cost:** $0

---

### Option C: Firebase Hosting (Most Powerful)

1. Install Node.js → `npm install -g firebase-tools`
2. Run:
   ```bash
   firebase login
   firebase init hosting
   # Select "Create new project"
   # Set public directory to current folder
   # Configure as single-page app: Yes
   firebase deploy
   ```
3. Your app is live!

**Time:** 10 minutes | **Cost:** $0 (free tier: 1GB storage, 10GB/month bandwidth)

---

## 🔧 Google Sheets Setup

The app needs a Google Sheet to sync data. Here's how:

### Step 1: Create a Google Sheet
1. Go to [sheets.google.com](https://sheets.google.com)
2. Click **+ Blank** → Rename to "Vehicle Fuel Log"
3. Copy the Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit
   ```

### Step 2: Get OAuth Client ID
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project → Name it "Fuel Tracker"
3. **Enable APIs:**
   - Search "Google Sheets API" → Enable
   - Search "Google Drive API" → Enable
4. **OAuth Consent Screen:**
   - APIs & Services → OAuth consent screen
   - Choose **External**
   - App name: `Fuel Log`
   - User support email: your email
   - Developer contact: your email
   - Save & Continue (through all steps)
5. **Credentials:**
   - APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID
   - Application type: **Web application**
   - Name: `Fuel Log Web`
   - Authorized JavaScript origins: Add your deployed URL
     - If using GitHub Pages: `https://YOURUSERNAME.github.io`
     - If using Netlify: `https://your-site.netlify.app`
     - For local testing: `http://localhost` and `http://localhost:8080`
   - Click **Create**
6. **Copy the Client ID** (ends in `.apps.googleusercontent.com`)

### Step 3: Connect in the App
1. Open your deployed app
2. Tap **"Connect Google"** button
3. Paste your **Client ID** in the setup modal
4. Tap **Save & Connect**
5. Sign in with Google when prompted
6. Paste your **Sheet ID** when asked
7. Done! Your data will now sync automatically.

---

## 📂 File Structure

```
vehicle-tracker-pwa/
├── index.html              ← Main app (enhanced with PWA features)
├── manifest.json           ← PWA manifest (app metadata)
├── service-worker.js       ← Offline caching & background sync
├── icons/
│   ├── icon-72.png         ← App icons for all devices
│   ├── icon-96.png
│   ├── icon-128.png
│   ├── icon-144.png
│   ├── icon-152.png
│   ├── icon-192.png
│   ├── icon-384.png
│   └── icon-512.png
└── README.md               ← This file
```

---

## 🎯 How to Install on Your Phone

### iPhone (Safari)
1. Open the app URL in Safari
2. Tap the **Share** button (square with arrow)
3. Scroll down → Tap **"Add to Home Screen"**
4. Tap **Add**
5. The app icon appears on your home screen!

### Android (Chrome)
1. Open the app URL in Chrome
2. Tap the **⋮ menu** → **"Add to Home Screen"**
3. Or wait for the banner to appear at the bottom
4. Tap **Install**
5. The app icon appears on your home screen!

---

## 🔒 Privacy & Data

- **All data is yours.** Stored in your Google Sheet and your phone's local storage.
- **No tracking.** No analytics, no ads, no third-party data sharing.
- **Offline first.** Even without internet, all entries are saved locally.

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Auth error" when connecting Google | Double-check Client ID and authorized origins in Google Cloud Console |
| "Cannot access sheet" | Make sure the Sheet ID is correct and the sheet is not private |
| App not installing | Ensure you're using HTTPS (not HTTP) |
| Offline mode not working | Check that service-worker.js is being served with correct MIME type |
| Sync not happening | Tap the sync button or wait — it auto-syncs when online |

---

## 🛠️ Built With

- **Vanilla JavaScript** — No frameworks, fast & lightweight
- **Google Identity Services** — Secure OAuth 2.0 login
- **Google Sheets API** — Cloud data storage
- **Service Workers** — Offline capability
- **Web App Manifest** — Installable app experience

---

## 📄 License

Free to use, modify, and distribute. Built for personal vehicle tracking.

---

**Enjoy tracking your fuel! ⛽🚗🏍️**
