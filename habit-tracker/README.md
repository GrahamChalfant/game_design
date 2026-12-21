# Habits

A small habit tracker for iPhone and Android, built with [Expo](https://expo.dev) (React Native).

- Add a habit, choose the **days of the week** it repeats and a **time of day**.
- Your phone sends a notification at that time on those days.
- Open the app and **check it off**. Each habit shows a streak and dots for the last seven days.

Everything stays on your phone: habits are saved locally and reminders are scheduled as
local notifications. There's no account and no server.

## Run it on your phone

You need [Node.js](https://nodejs.org) on your computer and the free **Expo Go** app on your phone
(App Store / Google Play).

```bash
cd habit-tracker
npm install
npx expo start
```

A QR code appears in the terminal. On iPhone, scan it with the Camera app; on Android, scan it
from inside Expo Go. The app opens in Expo Go. Allow notifications when asked.

Your phone and computer need to be on the same Wi-Fi. If they can't see each other, run
`npx expo start --tunnel` instead.

## How it's put together

| File | What it does |
| --- | --- |
| `App.tsx` | The main screen: today's habits, progress bar, check-offs, "Other days". |
| `src/HabitEditor.tsx` | The add / edit sheet: name, days, time, delete. |
| `src/habits.ts` | The `Habit` type and date maths (due today?, streaks, labels). |
| `src/notifications.ts` | Permission prompt and scheduling the weekly reminders. |
| `src/storage.ts` | Saving and loading habits on the device (AsyncStorage). |
| `src/theme.ts` | Colours. |

Reminders are rebuilt from scratch whenever a habit is added, edited or deleted: every
scheduled notification is cancelled, then one weekly repeating notification is scheduled
per habit per chosen day. That keeps them from ever drifting out of step with the habits.

## Things to know

- **iPhone allows 64 pending notifications per app.** Each habit uses one per chosen day,
  so that's about 9 every-day habits, or more if they repeat on fewer days.
- A reminder still fires even if you checked the habit off earlier that day.
- Checking off a habit counts for **today** only. You can also check off a habit that
  isn't scheduled today.

## Making it a real app

Expo Go is for development. To install it as its own app with its own icon, use
[EAS Build](https://docs.expo.dev/build/introduction/) (`npx eas-cli@latest build`), which builds in the cloud.
No Xcode or Android Studio needed, but an iPhone build needs an Apple Developer account.

## Checks

```bash
npx tsc --noEmit    # typecheck
```
