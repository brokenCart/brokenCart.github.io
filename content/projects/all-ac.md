A tracker for DSA problems solved across sheets and platforms. The name comes from AC, the judge verdict for a fully accepted solution.

> This one was vibecoded: I came up with the idea, and an AI coding agent wrote most of the code.

## Why

Sheet-specific trackers make you tick the same "Two Sum" in every sheet that has it. In all-AC, problems are the unit and sheets are views: each problem gets a canonical key from its practice link (`leetcode:two-sum`, `codeforces:1352C`, …), so you tick it once and it counts in every sheet that lists it.

## What it does

- **Sheets:** Striver A2Z (472 problems), NeetCode 150, CP-31 (372), the CSES Problem Set (400), the AtCoder Educational DP Contest (26), and the Codeforces EDU courses: ITMO Academy (143) and the Community Course (58). Switching sheets keeps everything you've already solved.
- **Map:** every problem in the sheet as a dot, one row per step, lit as you solve them, so you can see where you stand at a glance.
- **Quick logging:** search by name or number, or paste a problem link from LeetCode, Codeforces, GeeksforGeeks, AtCoder, CodeChef or CSES. A link that isn't on any sheet is still logged as an extra solve.
- **Revision:** mark a shaky solve and it comes back after 3, 7 and 21 days. Mark it revised and it moves to the next interval; after the third it leaves the queue.
- **Log:** a day-by-day history of solves and revisions, with export and import as JSON, and a reset for one sheet or everything.
- **Optional accounts:** progress lives in the browser by default. Signing in (GitHub or email) keeps a copy in Supabase so it follows you across devices. Changes are pushed a moment after they happen, and the account is checked on sign-in and whenever the tab regains focus. The two copies are merged problem by problem, with the later change winning for each one: untick a problem on your laptop after ticking it on your phone and it ends up unticked, while problems ticked on different devices all land. Row level security keeps each user's progress private.

## Sheet data

Each sheet is a JSON file built by a small Python script from its source: Striver A2Z is parsed from the sheet's xlsx; the Codeforces EDU courses, which are members-only, are read from their lesson pages with a signed-in session; and the others are built from their public problem lists. Another script checks every Striver A2Z article link and saves an Internet Archive copy, so a write-up that moves or disappears still has a working link.

## Built with

- **App:** TypeScript, React and Next.js
- **Accounts and sync:** Supabase Auth and Postgres
- **Sheet data:** Python scripts
- **Hosting:** Vercel
