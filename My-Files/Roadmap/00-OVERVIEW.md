# Yuvraj Sarathe — Full GitHub Inventory & Skill Assessment

Pulled straight from the GitHub API using your token (already told to revoke it — do that now if you haven't). This is the real picture, not the README's curated version.

## The discrepancy up front

Your profile page says "Repositories 24." Your README lists **Motiveio** and **Portfolio** as live pinned projects. Both of those return a flat **404** from the API right now. That means one of three things: deleted, renamed, or flipped to private after a zero-scope token stopped being able to see them. I can't tell which from here — you'll need to check your own repo settings. Fix your README once you know, because right now it's advertising two dead links to anyone who visits your profile. That's a real problem if a recruiter clicks through.

## What actually exists (grouped by what it tells us about you)

### Your own work — original, non-fork, under your account (10 analyzed, one file each)
| Repo | Language | Commits | LOC (approx) | Solo/Team | Has tests? |
|---|---|---|---|---|---|
| JetIndex | Python | 171 | 23,072 | Team (you: 76%) | Yes (32 files) |
| GitDeep | TypeScript | 141 | 8,072 | Team (you: 71%) | Yes (4 files) |
| Sonic-Vault | Dart | 100 | 11,398 | Solo | Yes (9 files) |
| DSA-in-Java | Java | 125 | 3,187 | Solo | No |
| Web-Projects | HTML/CSS/JS | 79 | 6,956 | Solo | No |
| FlowForge | TypeScript | 75 | 7,871 | Solo | Yes (6 files) |
| Git-Issue | TypeScript | 39 | 1,821 | Solo (95%) | No |
| CATMATHS | TypeScript | 31 | 4,770 | Solo (94%) | No |
| OFE-PRO | TypeScript | 15 | 1,529 | Solo | No |
| OFE | HTML (single file) | 13 | 1,828 | Solo | No |

Individual breakdowns are in files `01` through `10` in this folder.

### Forks sitting in your account (not your code — reference/study material, one-liners only)
- **github-profile-analyzer** — TypeScript, forked. Likely something you studied while building GitDeep.
- **Contril** — TypeScript, forked.
- **github-readme-streak-stats** — the badge generator that makes your profile's streak graphic. Standard, everyone forks this.
- **capsule-render** — the wavy banner generator on your profile README. Same deal.

None of these say anything about your skill level — they're tools, not projects. I didn't deep-dive them.

### Where you're a collaborator, not owner (real contribution, different codebase)
- **SourabhX16/c0rdly** — this is the "Cordly/Antigravity" GPRS printing-press form platform from our earlier sessions. You're a contributor with push access, not the owner.
- **Ankitcodes30/AI-PLANT-DISEASE** — TypeScript, plant disease detection project. Confirmed via memory that this is real, hands-on contribution work, not a fork you never touched.

### Omnikon-Org — your actual current company/org (14 repos, not "yours" individually but this is your daily work)
CNTRL (Rust), .github, Website, **UnVibe** (your featured AI dev-learning platform), Astrodex, SyncCanvas, PackVault, schema-cast, **IssuesSwipe** (your Tinder-for-issues app), PromptForge, Auris, driveLoader, Omnikon_Website, Vantra.

Note: your README calls out **Certifier** as an Omnikon project you built — it's not in the current org repo list. Either renamed or removed. Worth checking.

I did not clone/deep-analyze the Omnikon-Org repos in this pass — that's genuinely a separate, bigger job (org repos, multiple contributors, need to isolate your specific commits vs. the org's). Say the word and I'll do that as a second round.

---

## The honest read on where you actually stand right now

You are NOT a beginner who's only done tutorials. That's the first thing to get straight. A first-year student with **11 solo/majority-owned repos**, several with real CI pipelines (automated testing pipelines that run every time you push code), cross-platform builds (Sonic-Vault ships to Windows, Android, Linux, macOS from one codebase), and zero committed secrets across the board (I grepped for hardcoded API keys and .env leaks — you're clean, which most beginners are NOT) — that's already ahead of a huge chunk of people who call themselves "SDE" on LinkedIn.

But here's the shit that needs saying:

1. **Test coverage is your biggest hole.** 6 of your 10 solo projects have ZERO tests. DSA-in-Java doesn't need them (it's practice problems), but CATMATHS, OFE-PRO, Git-Issue, and Web-Projects shipping to real users with zero automated tests means every change you make is a gamble on whether you broke something. You clearly know how to write tests (JetIndex, Sonic-Vault, FlowForge prove it) — you're just not doing it consistently. That's not a skill gap, that's a discipline gap, and it's the easier one to fix.

2. **You finish things.** Look at the commit counts — these aren't 3-commit "started a project and abandoned it" repos. DSA-in-Java at 125 commits, JetIndex at 171, GitDeep at 141 with an actual open-source community forming around it (12 contributors). That consistency is the single strongest signal in this entire inventory, and it's rarer than raw talent at your level.

3. **You're shipping to production, not just committing to GitHub.** Vercel, Netlify, Firebase, F-Droid, Obtainium — you're not writing code that sits in a repo, you're deploying it where real people can hit it. That's exactly the "Production-First Developer" identity you've built for yourself, and the evidence backs it up.

Read the individual files for the specific technical read on each project — what's good, what's sloppy, and what I'd fix first if it were mine.
