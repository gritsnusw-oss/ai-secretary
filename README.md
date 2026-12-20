# Mr. Secretary

A phone app that archives your notes, PDFs and images and files them into categories (Job, Money, Personal, ...) automatically with AI, and reminds you before appointments and deadlines. English and Thai.

- **App:** Expo / React Native (TypeScript), Expo Router. Code in `src/`.
- **Backend:** Firebase Auth, Firestore, Cloud Storage and Cloud Functions (`functions/`).
- **AI:** Claude API, called only from Cloud Functions (the key never ships in the app).

## What it does

| Version | Features |
|---|---|
| 1 | Email login (one account per person), write notes, AI auto-sorts into categories, category lists, Inbox for low-confidence items, manual move (the AI learns from your corrections), custom categories, EN/TH |
| 2 | Upload PDFs, pick or photograph images; Claude reads them, extracts text, titles and summarizes |
| 3 | Search, "Ask your archive" questions, Agenda tab, appointment reminders |

### Appointments and reminders

Write "Dentist on 25 Dec at 2pm" (or "นัดหมอฟัน 25 ธ.ค. บ่ายสอง") and the AI sets the category (Health), the title, the date and the time. It resolves "tomorrow" and "next Friday" from the phone's own clock and date, and understands Thai Buddhist-era years.

- The **Agenda** tab lists upcoming appointments and deadlines, soonest first.
- Open an item to correct the date and time by hand, or remove them.
- In **Settings** choose when to be reminded: at the time, 30 minutes, 1 hour, 3 hours or 1 day before. The default is 1 hour and 1 day before.
- An item with a date but no time is reminded as if it were due at 09:00.
- Reminders are **local notifications** scheduled on the phone, so they fire offline. They are rescheduled when you edit an item, change the lead times or switch language.

## How it works

`classifyItem` (Firestore trigger on `users/{uid}/items/{id}`) runs when an item is created with `status: "processing"`. It sends the note, PDF or image plus the user's categories to Claude, which files it through a forced tool call, including `due_date` and `due_time`. If confidence is below 0.6 the item goes to the Inbox with a suggested category. `askArchive` (callable) answers questions from the user's 300 most recent items.

## Setup

1. Create a Firebase project. Enable **Authentication → Email/Password**, **Firestore**, **Storage**, and the **Blaze** plan (needed for Functions).
2. Add a **Web app** in Project settings and copy its config into `.env` (see `.env.example`).
3. Backend:
   ```bash
   npm i -g firebase-tools && firebase login
   cp .firebaserc.example .firebaserc   # put your project id in it
   cd functions && npm install && cd ..
   firebase functions:secrets:set ANTHROPIC_API_KEY
   firebase deploy --only firestore:rules,storage,functions
   ```
   The functions region is `asia-southeast1` (`functions/src/index.ts` and `EXPO_PUBLIC_FUNCTIONS_REGION`); change both together.
4. Web app on Firebase Hosting (a link that opens on any phone, no Expo Go):
   ```bash
   npm install
   npm run deploy:web     # builds into dist/ and publishes to https://YOUR_PROJECT_ID.web.app
   ```
   On the phone, open the link and choose "Add to Home Screen" to get an app icon. Run `npx expo start --web` to try it on the computer first.
5. Native app (optional, needed for phone notifications): `npx expo start` and scan with Expo Go, or build with EAS (`npx eas-cli@latest build`).

Models default to `claude-haiku-5-5` (filing) and `claude-sonnet-5-5` (questions); override with the `CLASSIFY_MODEL` / `ASK_MODEL` function env vars.

## Notes and limits

- PDFs and images up to 20 MB; images must be JPEG, PNG, GIF or WebP.
- "Ask" sends the user's 300 most recent items to Claude. For a much larger archive, add an embedding index.
- **Web version:** it cannot schedule phone notifications (browsers need Web Push for that). Appointments still show in the Agenda and on Home. Use the native app for notifications, or add Web Push later.
- Reminders live on the phone that has the app. Deleting the app, or turning notifications off in the phone's settings, stops them. On Android 12+ exact timing needs the "Alarms & reminders" permission; without it Android may delay a reminder by a few minutes.
- Phones running aggressive battery savers (some Android brands) can suppress notifications for apps that are not recently opened.
- Deleting an account's data and a privacy policy are needed before a public store release.
