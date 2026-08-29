# SanatanApp

A devotional companion app bringing the timeless wisdom of Sanatan Dharma to your fingertips. Built with React Native and Expo.

## Features

### Scripture Reading
- **Bhagavad Gita** — Chapter-wise verse reader with Sanskrit, English translation, and Roman transliteration
- **Hanuman Chalisa** — Complete 43-verse text with all three language modes
- **Sunderkand** — Hanuman's journey to Lanka
- **Gayatri Mantra** — Word-by-word explanation
- **Vishnu Sahasranamam** — 1000 Names of Vishnu
- **Shiv Tandav Stotram** — Ravana's hymn to Shiva
- **Om Jai Jagdish Hare** — Aarti text with transliteration
- **Shareable verse cards** — Capture and share beautiful verse images to WhatsApp/Instagram

### Audio Playback
- **Ramayan Katha** — 8 parts across Bal Kand, Ayodhya Kand, and Sundar Kand (Mukesh Ji)
- **Aartis** — 7 devotional aartis (Ganesh, Jagdish, Shiv, Ambe Gauri, Santoshi Mata, Hanuman, Lakshmi)
- **Hanuman Chalisa** audio
- Seekable progress bar, shuffle, repeat (off/all/one), sleep timer, playback speed (0.5x-2x)
- Mantra loop mode (3x, 7x, 11x, 21x, 108x) for chanting practice
- Offline audio downloads for listening without internet
- Resume from last position with periodic progress saves
- Background playback and lock screen controls

### Ask Krishna
Local AI-powered verse finder — type a life question and get relevant Gita/Chalisa verses matched by topic tags. No internet required.

### Virtual Mandir
Personal temple with 7 deities (Krishna, Rama, Shiva, Hanuman, Ganesh, Durga, Lakshmi). Animated flickering diya, bell sound, and deity-specific aarti playback.

### Hindu Panchang
Daily Tithi, Nakshatra, Paksha, and Yoga displayed on the home screen. Festival banners auto-surface for 21 Hindu festivals throughout 2026.

### Daily Practice
- **Sadhana Tracker** — Morning Meditation, Gita Reading, Evening Aarti with streak tracking
- **Streak Calendar** — Monthly grid showing daily completion history
- **Reading Plans** — "Complete Gita in 18 Days", "40-Day Chalisa Siddhi", "Aarti Week"
- **Badges** — 10 achievements (Week Warrior, Monthly Devotee, Scholar, Chalisa Complete, etc.)
- **Daily push notifications** — Morning sadhana and evening aarti reminders

### Other
- Full-text search across all verses, audio tracks, and quotes
- Favorites with heart toggle on all content
- Daily rotating quotes from Gita and Upanishads
- Font size control (small/medium/large)
- Dark saffron theme

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native 0.83 | Cross-platform mobile UI |
| Expo SDK 55 | Managed workflow, build tooling |
| TypeScript 5.9 | Type safety |
| expo-av | Audio playback with background mode |
| expo-sqlite | Local SQLite database |
| expo-notifications | Local scheduled notifications |
| expo-file-system | Offline audio downloads |
| expo-sharing | Share verse card images |
| react-native-reanimated | Animated diya in Virtual Mandir |
| react-native-view-shot | Capture verse cards as images |
| @react-navigation | Bottom tabs + native stack |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

### Build for Distribution

```bash
# Preview APK (internal testing)
eas build --profile preview --platform android

# Production AAB (Google Play)
eas build --profile production --platform android
```

## Project Structure

```
SanatanApp/
  App.tsx                     # Root: DB init, providers, navigation
  content/
    audio-sources.json        # 16 audio tracks with archive.org URLs
    daily-quotes.json         # 5 rotating quotes
    reading-plans.json        # 3 structured reading plans
    badge-definitions.json    # 10 achievement badges
    panchang-2026.json        # Daily Hindu calendar data
    festivals.json            # 21 Hindu festivals
    verse-topics.json         # Topic tags for AI verse matching
    texts/                    # Scripture JSON files
  src/
    context/AudioContext.tsx   # Global audio state + playback
    db/database.ts            # SQLite schema + all DB operations
    navigation/               # Tab + stack navigator
    screens/                  # 9 screens
    components/               # 12 reusable components
    theme/colors.ts           # Dark saffron color palette
    utils/                    # Notifications, downloads, badges
```

## Content Sources

All audio content is sourced from [Internet Archive](https://archive.org/) and is in the public domain. Scripture texts are traditional Hindu religious works.

## License

This project is private.

---

### 🤝 Work with me

I'm an **AI Consultant · Forward Deployed Engineer** — I embed with teams and ship AI to production: agents, MCP integrations, and LLM features, with evals proving they work.

**→ [rohitraj.tech/en/hire](https://rohitraj.tech/en/hire)**
