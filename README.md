# WoulfAI Mobile — Solo Salesman Agent

React Native / Expo app for the WoulfAI Solo Salesman.

## Quick Start

```bash
cd woulfai-mobile
npm install
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android).

## Tabs
| Tab | Description |
|-----|-------------|
| Pipeline | Kanban by stage, tap to edit, KPIs |
| Intel | Personality profiles, battle cards, DO/DON'T |
| Record | Native audio recording, transcription |
| Expenses | Mileage, receipt camera, monthly send-off |
| Mentor | Post-call analysis, auto-updates pipeline |
| Earnings | Commission calculator, projected earnings |

## Project Structure
```
app/
  (tabs)/           # Tab screens
    index.tsx       # Pipeline
    intel.tsx       # Sales Intel
    record.tsx      # Audio Recording
    expenses.tsx    # Expense Tracker
    mentor.tsx      # Sales Mentor
    money.tsx       # Commissions
  project/[id].tsx  # Project detail modal
  contact/[id].tsx  # Contact detail modal
components/         # Shared UI components
context/            # AppState (React Context)
data/               # Seed data
theme/              # Colors, spacing, typography
types/              # TypeScript types
```

## Building for App Store
```bash
npx expo prebuild
npx expo run:ios       # Requires Mac + Xcode
npx expo run:android   # Requires Android Studio
```

Or use EAS Build:
```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```
