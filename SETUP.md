# Innovative Advisor OS — Setup Guide

This guide is written for non-developers. Follow each step carefully and you'll have the app running on your iPhone and computer within 30 minutes.

---

## What you need before starting

- [ ] A Windows computer with VS Code installed
- [ ] Node.js installed — download from https://nodejs.org (click the big green "LTS" button, run the installer)
- [ ] Expo Go installed on your iPhone (free in the App Store)
- [ ] Your InstantDB App ID: `3868d6e0-a3a1-4bc6-95f9-83ace5502572`
- [ ] Your iPhone and computer on the **same Wi-Fi network**

---

## Step 1 — Open the project in VS Code

1. Open VS Code
2. Click **File → Open Folder**
3. Navigate to and select the `advisor` folder (inside `repo/advisor`)
4. VS Code will open the project

---

## Step 2 — Open the Terminal in VS Code

1. In VS Code, click **Terminal → New Terminal** from the top menu
2. A terminal panel will appear at the bottom of VS Code
3. You'll type all the commands from this guide in that terminal

---

## Step 3 — Install dependencies

In the terminal, type this command and press Enter:

```
npm install
```

Wait for it to finish. You'll see a lot of text scroll by — this is normal. It's downloading all the app's libraries. This may take 2-5 minutes.

---

## Step 4 — Start the app

In the terminal, type:

```
npx expo start
```

After a few seconds, you'll see a **QR code** appear in the terminal, and a new browser window may open.

---

## Step 5 — Open on your iPhone

1. Open the **Camera** app on your iPhone
2. Point it at the QR code on your computer screen
3. Tap the yellow banner that appears: **"Open in Expo Go"**
4. The Innovative Advisor OS will load on your iPhone!

> **If the QR code doesn't work:** Open Expo Go on your iPhone, tap "Scan QR code", and scan it manually.

---

## Step 6 — Open on your computer (web version)

While `npx expo start` is running, press **W** in the terminal. This opens the web version in your browser at `http://localhost:8081`.

Both the iPhone app and the web version share the same data in real-time via InstantDB — changes on one device appear instantly on the other.

---

## Step 7 — Set up Google Calendar sync (optional)

To sync events with Google Calendar, you need to create a free Google Cloud project. This takes about 10 minutes.

### 7a — Create a Google Cloud project

1. Go to https://console.cloud.google.com
2. Sign in with your Google account
3. Click the project dropdown at the top → **New Project**
4. Name it `Advisor OS` → click **Create**

### 7b — Enable Google Calendar API

1. In the search bar at the top, search for **"Google Calendar API"**
2. Click on it → click the blue **"Enable"** button

### 7c — Create OAuth credentials

1. In the left sidebar, click **APIs & Services → Credentials**
2. Click **+ Create Credentials → OAuth client ID**
3. If prompted, click **Configure consent screen** first:
   - Choose **External** → click Create
   - Fill in App name: `Advisor OS`
   - Fill in your email for "User support email" and "Developer contact information"
   - Click **Save and Continue** through all steps
   - Click **Back to Dashboard**
4. Back on Credentials, click **+ Create Credentials → OAuth client ID** again
5. For Application type, select **iOS**
6. For Bundle ID, enter: `com.innovativeadvisor.os`
7. Click **Create**
8. Copy the **Client ID** that appears (it looks like `123456789-abc.apps.googleusercontent.com`)

### 7d — Add the Client ID to the app

1. In VS Code, open the file `lib/google-calendar.js`
2. Find this line near the top:
   ```
   export const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
   ```
3. Replace `YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com` with your actual Client ID
4. Save the file (Ctrl + S)
5. The app will automatically reload

### 7e — Connect in the app

1. Go to the **Calendar** tab in the app
2. Tap **"🔗 Connect Google"**
3. Sign in with your Google account
4. Tap **Allow** on the permissions screen
5. You're connected! Tap **"↻ Sync Google"** to import your existing events

---

## Daily use

**To start the app each day:**
1. Open VS Code
2. Open the terminal (Terminal → New Terminal)
3. Type `npx expo start` and press Enter
4. Open Expo Go on your iPhone — it will reconnect automatically

**To stop the app:**
- Press **Ctrl + C** in the terminal

---

## Troubleshooting

**"Could not connect to development server"**
- Make sure your iPhone and computer are on the same Wi-Fi network
- Try pressing **R** in the terminal to restart the server

**The QR code isn't scanning**
- In the terminal where Expo is running, press **C** to clear the screen and show just the QR code
- Make sure there's good lighting and hold the phone steady

**Changes aren't showing up**
- The app connects to InstantDB in real-time — check your internet connection
- In Expo Go, shake your iPhone and tap "Reload"

**"npm install" fails**
- Make sure Node.js is installed: open terminal and type `node --version`
- If it shows a version number (like `v20.x.x`), Node.js is installed correctly
- If not, download it from https://nodejs.org

---

## App features quick reference

| Tab | What it does |
|-----|-------------|
| Dashboard | Overview of your business: revenue, clients, upcoming events |
| Pipeline | Track deals from Lead → Won. Tap a deal to move it between stages |
| Clients | All your clients. Tap + to add, long-press to delete |
| Activity | Log calls, meetings, emails, tasks. Filter by type |
| Calendar | Monthly view. Sync with Google Calendar. Long-press event to delete |
| More → Settings | Connect Google Calendar, manage your profile |

---

## Your data is safe

All data is stored in **InstantDB** — a secure cloud database. Your data syncs instantly between your iPhone and computer. If you uninstall Expo Go and reinstall it, your data will still be there.

Your InstantDB App ID: `3868d6e0-a3a1-4bc6-95f9-83ace5502572`
