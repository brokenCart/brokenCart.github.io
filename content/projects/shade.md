A daily color-clue game for Reddit, built on Devvit Web for the [Game of the Day Hackathon 2026](https://devpost.com/software/shade-v13ohf).

**NOTE:** This one was vibecoded: I came up with the game, and an AI coding agent wrote most of the code.

## How it plays

Each day has one secret color on a 30 × 12 OKLCH grid. You read the clue a player wrote yesterday and tap the color you think it means. Then you get one of the day's new colors to clue, without using color words, and vote on the clues other players wrote for the same color. The top-voted clue becomes tomorrow's puzzle.

- **Play:** [r/shade_daily_dev](https://www.reddit.com/r/shade_daily_dev/)
- **Demo video:** [YouTube (1:17)](https://youtu.be/BHu90rDuunQ)

## How it works

- **Scoring** uses the OKLab distance between your guess and the answer, so a guess one hue away scores about 91. Showing the second clue costs 30% of the score.
- **Daily rollover** runs on a midnight cron job. It picks the answer from yesterday's clued colors, ranks that color's clues by votes, picks new colors to clue, credits clue authors on a leaderboard and creates the next day's post. A per-day lock and step-by-step checks mean a retry after a crash never posts twice.
- **Server-side checks:** all scoring and validation happen on the server, each player gets one guess, one clue and one ballot per day, write endpoints are rate-limited, and the answer is never sent to a player before they guess (a unit test checks this).
- **Extras:** streaks, monthly ranks, opt-in streak flair, a season palette of colors you guessed well, and a music-box loop synthesized with Web Audio.

## Built with

- **Platform:** Reddit's Devvit Web
- **Client:** TypeScript, React and Tailwind CSS
- **Server:** TypeScript with Hono, and Redis for all game state
- **Tests:** Vitest
