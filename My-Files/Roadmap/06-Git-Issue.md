# Git-Issue (Global Issue Explorer) — Cross-Repo GitHub Issue Search

**What it is:** A tool that searches and filters GitHub issues across multiple public repositories at once, entirely client-side (runs in the browser, no server storing your data). Built specifically to power the issue feed inside your **IssuesSwipe** project at Omnikon-Org (a "swipe to find your next open-source contribution" app).

## The numbers
- 39 commits, 37 by you (95%).
- 41 files, ~1,800 lines of TypeScript/TSX.
- No tests.

## Real assessment

This is a smaller, focused utility — and it's honest about what it is. The README doesn't oversell it; it explains the GitHub Search API rate limits clearly (10 requests/minute without a token, 30/minute with one) and walks through exactly how to generate a personal access token. That's genuinely useful documentation, the kind that saves someone else 20 minutes of confusion.

**What's actually good:**
- Recognizing that GitHub's Search API has stricter rate limits than the regular REST API (which you dealt with directly this session, in fact) and designing around that constraint from the start shows you're thinking about real API limitations, not just the happy path.
- This being a supporting piece for a bigger product (IssuesSwipe) rather than a standalone thing shows you're capable of building composable pieces — one tool feeding another — instead of everything being a monolith.

**What I'd push on, directly:**
- Zero tests on an API-integration-heavy tool is the riskiest possible combination — GitHub API responses change shape occasionally, rate limit headers can shift, and none of that gets caught until a user hits a broken filter in production. This is genuinely the highest-priority repo in your account to add even minimal tests to, precisely because it's small enough that doing it wouldn't take long.
- There are two loose utility files sitting at the repo root — `fix.js` and `updateStyles.ts` / `updateStyles2.ts`. Names like that (having a `fix.js` and TWO versions of an update-styles script) usually mean one-off scripts that got left in instead of cleaned up after use. Not a big deal functionally, but it's the kind of thing that makes a codebase look less "finished" to anyone browsing it. Fifteen minutes of cleanup (delete them, or move to a `/scripts` folder with clear names) would make this repo read as more deliberate.

**Bottom line:** small, useful, honest about its limitations, but the thinnest on quality control (tests + leftover scratch files) of your solo TypeScript projects. Good candidate for a focused "cleanup pass" — low effort, real payoff for how the repo reads to a stranger.
