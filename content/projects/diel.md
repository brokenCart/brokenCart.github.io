A daily health tracker for water, food, exercise and sleep. It's a multi-user web app that you can install on your phone as a PWA.

**NOTE:** This one was vibecoded: I came up with the app, and AI coding agents wrote most of the code.

## What it tracks

- **Water:** quick-add presets, hydration multipliers per drink, and a daily goal that goes up on days you exercise.
- **Food:** meals with calories and macros, saved favorites for one-tap re-logging, and nutrition search through Open Food Facts and USDA, with barcode lookup and camera scanning.
- **Exercise:** cardio and structured strength sets (reps, weight, RPE), a built-in exercise library you can add to, reusable workout templates, a rest timer, automatic PR tracking and 3D form guides you can rotate for the 65 built-in exercises.
- **Sleep:** bedtime and wake time (the night counts toward the day you wake up), naps, a 1 to 5 quality rating, factor tags and optional sleep stages.
- **Trends:** 7, 30 and 90 day charts for each area, plus charts that compare one area with another.

## How it works

- **Offline first:** every entry is written to IndexedDB and an outbox queue, then synced to the server in the background. A service worker keeps pages working offline.
- **Reminders:** Web Push notifications. The server checks for due reminders every minute, or a cron job does it on serverless hosts.
- **Bring your own key:** AI meal estimation (from text or a photo) and weekly Health Coach reviews run on the user's own Gemini, OpenAI or Anthropic key, stored encrypted. Everything else works without one.
- **Units:** everything is stored in metric and shown or exported in metric or imperial.

## Built with

- **App:** Next.js (App Router) and TypeScript, styled with Tailwind CSS
- **Data:** PostgreSQL with Drizzle ORM, and Dexie for the on-device copy
- **Auth:** Better Auth, with optional Google and GitHub sign-in
- **Offline and push:** Serwist service worker and Web Push
- **Tests:** Vitest
