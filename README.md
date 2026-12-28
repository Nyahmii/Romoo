# 🦦 ROMO — Your Wellness Companion

<p align="center">
  <img src="docs/screenshots/hero.png" alt="ROMO's home screen, yearly scoreboard and dark mode on three phones">
</p>

<p align="center">
  <i>A cozy little otter for your habits, sleep, movement, goals, meds & meals.<br>
  Everything lives <b>only on your device</b> — no accounts, no servers, no tracking, no AI. 💛</i>
</p>

<p align="center">
  🦦 <img src="https://img.shields.io/badge/Romo-6B4226?style=for-the-badge" alt="Romo">
  🌱 <img src="https://img.shields.io/badge/100%25_Local-14B8A6?style=for-the-badge" alt="100% Local">
  🔒 <img src="https://img.shields.io/badge/No_Tracking-2C7DA0?style=for-the-badge" alt="No Tracking">
  🤖 <img src="https://img.shields.io/badge/No_AI-74C0E3?style=for-the-badge" alt="No AI">
</p>

<p align="center"><sub>🎨 the otter palette</sub></p>
<p align="center">
  🟤 <img src="https://img.shields.io/badge/Cocoa-6B4226?style=flat-square" alt="Cocoa">
  🟠 <img src="https://img.shields.io/badge/Sand-C08552?style=flat-square" alt="Sand">
  🔵 <img src="https://img.shields.io/badge/Ocean-2C7DA0?style=flat-square" alt="Ocean">
  🩵 <img src="https://img.shields.io/badge/Sky-74C0E3?style=flat-square" alt="Sky">
  🟢 <img src="https://img.shields.io/badge/Teal-14B8A6?style=flat-square" alt="Teal">
</p>

<p align="center">🐾-🦦-🐾 </p>

---

## 📸 A Peek at Romo

<table>
  <tr>
    <td align="center"><h4>🌤️ Daily Check-In</h4><img src="docs/screenshots/checkin.png" width="260" alt="Check-in form with mood, energy and gratitude"></td>
    <td align="center"><h4>💊 Medications</h4><img src="docs/screenshots/meds.png" width="260" alt="Medication calendar with today's doses and a refill alert"></td>
    <td align="center"><h4>🎯 Goals Board</h4><img src="docs/screenshots/goals.png" width="260" alt="Goals with progress bars and smaller steps"></td>
  </tr>
  <tr>
    <td align="center"><h4>😴 Sleep History</h4><img src="docs/screenshots/sleep.png" width="260" alt="List of nights with bedtime, wake time and hours slept"></td>
    <td align="center"><h4>📊 Stats</h4><img src="docs/screenshots/charts.png" width="260" alt="Charts of sleep and movement by month"></td>
    <td align="center"><h4>🛹 Trick Flow Tree</h4><img src="docs/screenshots/tricks.png" width="260" alt="Tricks branching into smaller skills"></td>
  </tr>
</table>

<p align="center"><sub>Everything shown is made-up sample data.</sub></p>

### 🎨 Four Themes

<p align="center"><img src="docs/screenshots/themes.png" alt="The Romo Classic, Sakura, Ocean and Moonlight themes side by side"></p>

Pick one in **Settings → ROMO Theme**. Moonlight is the dark mode, and it covers the whole app from v1.10.6.

---

## 🔒 Free and Private, Always

- **Free:** no ads, subscriptions or paid features, and the code is open source (MIT).
- **Private:** your check-ins, meds, sleep and goals are saved on your phone. There is no account, and nothing you log is sent anywhere. From v1.12.0, Android's Google cloud backup is turned off for Romo too.
- **Yours:** export a backup whenever you like, locked with a password only you know. Romo can remind you when it's time for a new one.

Romo goes online for two things only:

- **Recipes** (off until you turn it on): your search goes to TheMealDB, DummyJSON or Wikibooks. Recipe links are opened to read the recipe.
- **Updates:** Romo asks GitHub if there is a newer version when it opens.

---

## 📥 Download the App (Android)

**Get the APK here → [ROMO Releases](https://github.com/Nyahmii/Romoo/releases)** 🦶

1. Open the link above and click the **newest release** (top of the list).
2. Under **Assets**, tap the file ending in **`.apk`** to download it.
3. Open the downloaded file on your phone and install it (allow "install from unknown sources" if asked).

### 🔄 Updating the app
Romo tells you when there's a new version. You can also check yourself:

1. Open Romo.
2. Go to **Settings** (bottom-right tab).
3. **Scroll down** to the bottom of the page.
4. Tap **Check for updates**.
5. If an update is ready, tap **Update** → your browser downloads it → tap **Install**.

Your check-ins, meds, recipes & goals stay safe through every update. 💛

---

## ✨ What Romo Does

- 🌤️ **Daily check-ins** — mood, energy, gratitude & little notes
- 🚿 **Showers** — one tap a day
- 🪥 **Teeth** — brush twice, floss once, checked off each day
- 😴 **Sleep tracker** — including interrupted / multi-block nights
- 🏃 **Movement tracker** — walks, yoga, dance, stretching
- 🎯 **Goals** — a tidy board (Active / On Hold / Done) with nested tasks
- 💊 **Medications** — daily, every‑X‑days, weekly, bi‑weekly or monthly, with reminders & refill alerts
- 🍽️ **Recipes** — search open sources, filter by diet (🌱 vegan · 🥦 vegetarian · 🌾 gluten‑free · 🥛 dairy‑free · 🥜 nut‑free · 🥚 egg‑free), or import any recipe link ad‑free into your personal Recipe Box
- 📈 **Stats** — charts for mood, sleep, teeth, showers, movement & med adherence
- 🛹 **Tricks** — branch any skill into smaller ones and tick them off
- 📱 **Home-screen widget** — your streak, goals and meds at a glance
- 🔐 **Privacy** — optional PIN, fingerprint or face unlock, plus encrypted backups

---

## 🛠️ Build It Yourself

**You need:** Node.js 22+, Android Studio (with JDK 21), Git.

```bash
git clone https://github.com/Nyahmii/Romoo.git
cd Romoo
npm install
npm run build
npx cap sync android
```

**Debug APK (testing only):**
```bash
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

**Signed release APK (needed to update installed copies):** on Linux or Mac, this pulls everything together, asks for your key's password, and checks the result was signed with ROMO's own key:
```bash
./release.sh
# → ROMO-v<version>.apk
```
⚠️ Always sign releases with the **same keystore** and raise the **versionCode**, or phones won't accept the update.

---

## 💻 Development

```bash
npm run dev      # local dev server
npm run build    # production build
```

---

## 🤝 Contributing

Fork → branch → commit → pull request. Ideas welcome: more diet tags, CSV export, more affirmations. 🐾

## 📝 License

MIT — see [LICENSE](./LICENSE).

---

## 🦦 About Romo
Romo is more than an app — it's your friendly otter on your wellness journey: habits, goals, meds, meals, and stats, all kept privately on your device.

**Progress, not perfection. You're doing amazing!** 💛
