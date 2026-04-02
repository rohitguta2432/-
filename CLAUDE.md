# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SanatanApp is a React Native devotional app (Hindu scripture reader + audio player) built with Expo SDK 55 and TypeScript. It targets Android primarily, with iOS support available. The app uses a dark theme throughout.

## Commands

- `npx expo start` — start the Metro dev server
- `npx expo run:android` — build and run on Android device/emulator
- `npx expo run:ios` — build and run on iOS simulator
- `eas build --profile preview --platform android` — build preview APK via EAS
- `eas build --profile production --platform android` — build production AAB via EAS
- No test runner or linter is currently configured.

## Architecture

**Entry point:** `index.ts` → `App.tsx`. App initializes the SQLite database and wraps everything in `AudioProvider`.

**Navigation** (`src/navigation/RootNavigator.tsx`):
- Bottom tabs: Home, Library, Player (AudioPlayerScreen), Settings
- Stack screens on top: Collection, VerseReader, AudioPlayer
- Route params typed via `RootStackParamList`

**State management:**
- `AudioContext` (`src/context/AudioContext.tsx`) — global audio playback via `expo-av`. Provides `useAudio()` hook with play/pause/seek/next/previous/stop and queue management. Persists playback progress to SQLite on track finish.
- Local SQLite database (`src/db/database.ts`) via `expo-sqlite` — stores preferences, favorites, reading/listening progress, and daily sadhana (spiritual practice) tracking. Database name: `sanatanapp.db`.

**Content** (`content/`):
- Static JSON files for texts (Bhagavad Gita chapters, Hanuman Chalisa, aartis), daily quotes, and audio source metadata with remote URLs.
- Content is imported directly from JSON — no API server.

**Theme** (`src/theme/colors.ts`):
- Dark theme with `#0D0D0D` background, `#E8732A` (saffron) primary color. Use the `colors` object — don't hardcode hex values.

**Components** (`src/components/`):
- Reusable UI: Header, CategoryCard, ContentListItem, VerseBlock, QuoteCard, MiniPlayer, SadhanaTracker, FilterTabs, HeroImage

## Key Conventions

- TypeScript strict mode is enabled
- Expo managed workflow (no bare native code outside `android/` build output)
- JSON content uses both English and Hindi fields (e.g., `title` / `titleHi`)
- Android package: `com.sanatandevotional.app`
