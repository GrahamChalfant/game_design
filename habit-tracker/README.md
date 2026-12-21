# Habits

A small habit tracker for iPhone and Android, built with [Expo](https://expo.dev) (React Native).

- Tap the round **+** button (bottom right) to add a habit: choose the **days of the week** it repeats and a **time of day**.
- Your phone sends a notification at that time on those days.
- Open the app and tap the circle to **check it off**. Each habit shows a streak and dots for the last seven days.
- **Swipe a habit right to left** to reveal **Edit**, which opens the edit screen.
- **Swipe a habit left to right** to reveal **Delete**. A confirmation pops up before anything is deleted.
- **Press and hold a habit** to lift it, then drag it to reorder the list. The order is saved.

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
| `src/HabitEditor.tsx` | The create / edit screen: name, days, time. |
| `src/TimeField.tsx` | Time picker: wheel on iPhone, clock dialog on Android (`TimeField.web.tsx` in a browser). |
| `src/ReorderableList.tsx` | Press-and-hold drag-to-reorder list (Reanimated + Gesture Handler). |
| `src/ConfirmDialog.tsx` | The "Delete this habit?" confirmation. |
| `src/habits.ts` | The `Habit` type and date maths (due today?, streaks, labels). |
| `src/notifications.ts` | Permission prompt and scheduling the weekly reminders. |
| `src/storage.ts` | Saving and loading habits on the device (AsyncStorage). |
| `src/theme.ts` | Colours: a cool blue on near-white grey. |
| `e2e/walkthrough.js` | Clicks through every action in the browser build and saves screenshots to `screenshots/`. |

Reminders are rebuilt from scratch whenever a habit is added, edited or deleted: every
scheduled notification is cancelled, then one weekly repeating notification is scheduled
per habit per chosen day. That keeps them from ever drifting out of step with the habits.

## Things to know

- **iPhone allows 64 pending notifications per app.** Each habit uses one per chosen day,
  so that's about 9 every-day habits, or more if they repeat on fewer days.
- A reminder still fires even if you checked the habit off earlier that day.
- Checking off a habit counts for **today** only. You can also check off a habit that
  isn't scheduled today.
- Every row is the same height (that's what makes drag-to-reorder simple), so long habit
  names are cut off with "…". The list doesn't auto-scroll while you drag a habit past the
  edge of the screen.

## Public beta on TestFlight

The app is built in the cloud by [EAS](https://docs.expo.dev/build/introduction/), with no Mac or Xcode
needed, and uploaded to App Store Connect. Already set up: bundle ID `com.grahamchalfant.habits`
(`app.json`; change it before the first build if you want a different one, since it's permanent
once used), build numbers that go up automatically (`eas.json`), and the "no non-exempt encryption"
answer, so Apple doesn't ask on every upload.

```bash
npm install -g eas-cli
eas login                                   # free Expo account, make one at expo.dev
eas build --platform ios --profile production --auto-submit
```

The build asks you to sign in to your Apple Developer account and offers to create the
certificates and the App Store Connect app record for you. Say yes. It takes about 15–25 minutes.

Then, in [App Store Connect](https://appstoreconnect.apple.com) → your app → **TestFlight**:
1. Once the build finishes processing, **Internal Testing** (you and your team) can install it right away
   via the TestFlight app.
2. For a public beta, create an **External Testing** group, add the build, and fill in the test
   information (what to test, a feedback email, and maybe a privacy policy URL).
   The first build goes through a short Beta App Review, usually about a day.
3. Turn on the **Public Link** for that group and share it. Anyone with it can install via TestFlight.

To ship an update later, run the same `eas build … --auto-submit` command again.

## Checks

```bash
npx tsc --noEmit    # typecheck
```

### Clicking through it in a browser

The app also runs in a browser (`npx expo start --web`), which is handy for a quick look or
automated checks. Notifications don't fire there, and the time picker is the browser's own.
To replay the full walkthrough (create, check off, swipe to edit, swipe to delete with
confirm, hold and drag to reorder) and save a screenshot of each step:

```bash
npx expo start --web --port 8081     # in one terminal
npm i --no-save playwright && npx playwright install chromium   # once
node e2e/walkthrough.js              # in another terminal
```
