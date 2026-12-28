# Changelog

All notable changes to ROMO will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.14.0] - 2026-12-27

### Added
- Teeth card on Home: brush in the morning, brush in the evening, floss once. With History and Stats

### Changed
- Shower is now one tap in its own card on Home, next to the Sleep Tracker. Showers already logged are kept

### Removed
- Body wash, hair wash and face wash

## [1.13.0] - 2026-12-27

### Added
- Shower checklist in the Daily Check-In: shower, body wash, hair wash and face wash. It saves on each tap, and yesterday can be filled in too
- Showers in Stats (yearly totals and a chart per month) and in History

## [1.12.0] - 2026-12-25

### Added
- Encrypted backups (AES-256), opened with a password you choose
- Fingerprint or face unlock, next to the PIN
- Backup reminders: weekly, monthly or never
- "Undo last restore", available for 7 days

### Changed
- The PIN is stored as a salted hash, not as readable text. An existing PIN keeps working
- Five wrong PINs start a wait, which grows with each further try
- The app locks again after a minute in the background, and keeps a half-written entry
- Backups no longer include the PIN
- Android's cloud backup is turned off for the app, so entries stay on the phone. Moving directly to a new phone still works on Android 12 and newer

## [1.10.6] - 2026-12-25

### Fixed
- Moonlight (dark mode) now covers every page, card, form, chart and the lock and welcome screens. Typed text was invisible in forms before
- Medications set to "every X days" were missing from Today's Medications, Stats and the widget
- The day streak no longer drops to 0 each morning before you check in
- Opening Sleep in History crashed the app when a log was made of sleep blocks
- Stats counted those same sleep logs as 0 hours
- The home-screen widget never received data
- The header slid under the status bar while scrolling
- "Today" now updates when the app stays open overnight
- The GitHub build used Node and Java versions too old for Capacitor 8

## [2.0.0] - 2025-02-02

### Added
- 🤖 **Local LLM Integration**
  - WebLLM support (browser-based TinyLlama 1.1B)
  - Ollama support (local server connection)
  - AI-powered recipe generation
  - Meal analysis and suggestions
  - Toggle on/off in Settings
  
- 🌐 **Web Recipe Search**
  - DuckDuckGo API integration
  - Search for recipes online
  - No API key required
  - Toggle on/off in Settings

- 📊 **Statistics Page**
  - Mood & Energy trends (7-day line chart)
  - Sleep duration tracking (bar chart)
  - Movement activity (bar chart)
  - Goals by category (pie chart)
  - Weekly wellness radar (radar chart)
  - Quick stats cards
  - Personalized insights from Romo

- 🔐 **Security Features**
  - Optional PIN protection (4-8 digits)
  - Lock screen with shake animation
  - All data stored locally (no servers)
  - Data export/import (JSON backup)

- 📱 **Android APK Support**
  - Capacitor integration
  - Build scripts for APK generation
  - GitHub Actions workflow for automated builds
  - Optimized for Android 5.0+ (last 5 years of phones)

- 🎨 **UI/UX Improvements**
  - Complete redesign with otter theme
  - Mobile-first responsive design
  - Bottom navigation
  - Smooth animations and transitions
  - Interactive onboarding flow
  - Daily affirmations (30+ messages)

### Changed
- Migrated from original ROMO codebase to modern React + TypeScript
- Replaced external API dependencies with local storage
- Improved recipe library with 10+ built-in recipes
- Enhanced goal tracking with task breakdown
- Better sleep tracker with duration calculations
- Improved movement tracker with activity types

### Fixed
- Sleep tracker logic (now tracks previous night correctly)
- Recipe image issues (replaced with emojis)
- Broken imports and missing components
- Type safety issues
- Mobile responsiveness problems

### Removed
- External API dependencies (OpenAI)
- Server-side requirements
- User accounts and authentication
- Tracking and analytics

## [1.0.0] - 2025-02-01

### Added
- Initial release
- Basic goal tracking
- Simple recipe library
- Daily check-in system
- Sleep tracking
- Movement tracking
- Hobby tracking

### Known Issues
- Sleep tracker logic unclear
- Recipe images missing
- UI inconsistencies
- Mobile optimization needed

---

## Version History

- **v2.0.0** - Complete rebuild with AI, statistics, security, and Android support
- **v1.0.0** - Initial release with basic wellness tracking features

---

## Upcoming Features (Planned)

- [ ] Dark mode theme
- [ ] More built-in recipes (50+)
- [ ] Customizable Romo appearance
- [ ] Habit reminders and notifications
- [ ] Export data as CSV
- [ ] Multi-language support
- [ ] Social sharing features
- [ ] More LLM providers
- [ ] Advanced statistics (monthly/yearly views)
- [ ] Custom chart configurations
- [ ] Goal templates
- [ ] Recipe meal planning
