# PROJECTS - YUVRAJ SARATHE

Last Updated: September 14, 2026

GitHub: https://github.com/Yuvraj-Sarathe

---

## IMPORTANT: AI DEPENDENCY

**All projects were built with heavy AI assistance (Claude, ChatGPT, GitHub Copilot).** This is not a reflection of independent coding ability. The projects demonstrate ability to use AI tools to ship products, but core problem-solving and coding skills need further development. Every project listed here relied on AI for architecture decisions, debugging, and significant portions of the codebase.

---

## PROJECT 1: JETINDEX (APIx) - Real-time Airfare Price Index

**Repository:** https://github.com/Yuvraj-Sarathe/JetIndex
**Language:** Python (FastAPI backend + JSX frontend)
**Status:** Built for SIH26056 (Smart India Hackathon)
**Role:** Team (76% of commits - 130 out of 171)

### What It Is

A pipeline that scrapes live flight prices from IndiGo and MakeMyTrip, cleans the data, stores it in TimescaleDB (time-series Postgres), and computes a Laspeyres Index to estimate airfare inflation in near real-time. Built for a real government hackathon problem statement.

### Numbers

- 171 commits total (130 by Yuvraj)
- 275 files, ~23,000 lines of code
- 32 test files
- CI/CD for both backend and frontend (GitHub Actions)
- CODEOWNERS, Dockerfile, Makefile, pre-commit hooks

### What's Good

- Production-shaped architecture: app/api, app/core, app/services, app/tasks, separate auth module
- Config-as-YAML (routes, tax rules, airline weights externalized)
- Pre-commit hooks enforcing code quality automatically
- Proper auth module separated from business logic

### AI Dependency Note

Built with heavy AI assistance. Architecture decisions, scraping pipeline, and much of the implementation relied on AI tools.

---

## PROJECT 2: GITDEEP - AI GitHub Profile Analyzer

**Repository:** https://github.com/Yuvraj-Sarathe/GitDeep
**Language:** TypeScript (Next.js 15)
**Status:** Live, open-source with community
**Role:** Team (71% of commits - 100 out of 141)

### What It Is

A client-side app that points at a GitHub username, pulls public repo data via GitHub API, and feeds it to AI models (Gemini, GPT-4o, Claude, or local Ollama) to generate a hirability score and per-repo breakdown. Runs entirely in the browser with zero data storage.

### Numbers

- 141 commits total (100 by Yuvraj), 12 contributors
- 63 files, ~8,000 lines of TypeScript
- 4 test files (vitest)
- 7 stars, 12 forks on GitHub
- GPL-3.0 license, CODE_OF_CONDUCT.md, CONTRIBUTING.md

### What's Good

- Privacy-first architecture (AI calls run from browser, only local providers route through server proxy)
- Supports 12+ AI providers through adapter pattern in lib/ai.ts
- Real open-source community (12 contributors sending PRs)
- Proper open-source scaffolding (license, contributing guide, code of conduct)

### AI Dependency Note

Built with heavy AI assistance. The AI provider integration and assessment engine relied heavily on AI tooling.

---

## PROJECT 3: SONIC-VAULT - Offline-First Music Player

**Repository:** https://github.com/Yuvraj-Sarathe/Sonic-Vault
**Language:** Dart (Flutter)
**Status:** Active development, v1.3.8+
**Role:** Solo (100%)

### What It Is

A local music player built in Flutter. Custom cover art, synced lyrics, playlists. Cross-platform: compiles to Android, iOS, Windows, Linux, macOS from one codebase.

### Numbers

- 100 commits, 100% solo
- 161 files, ~11,400 lines of Dart
- 9 test files
- Active release infrastructure

### What's Good

- Code-signed Windows builds (sonicvault.cer, .pfx)
- Self-hosted F-Droid repo for Android
- Obtainium support for auto-updates
- Windows installer script (Inno Setup)
- CI passing on Linux and macOS builds
- Honest README about what's NOT finished

### AI Dependency Note

Built with heavy AI assistance. Flutter/Dart implementation and cross-platform configuration relied on AI tools.

---

## PROJECT 4: DSA-IN-JAVA - Pattern-Based Problem Solving

**Repository:** https://github.com/Yuvraj-Sarathe/DSA-in-Java
**Language:** Java
**Status:** Active (last touched April 26, 2026 - NOT TOUCHED SINCE)
**Role:** Solo (100%)

### What It Is

DSA practice repo following Striver A2Z curriculum. Organized by pattern, not random problems.

### Numbers

- 125 commits, 100% solo
- 107 Java files, ~3,200 lines
- LeetCode acceptance: 52.9% -> 76.23%
- Unique problems: 35 -> 68

### Key Details

- Organized by topic: Basic Maths, Hashing, Codeforces, Java Collections
- Pattern-based learning approach
- Tracking acceptance-rate improvement over time

### AI Dependency Note

Practice problems solved with AI assistance for learning. Not a shipped product.

---

## PROJECT 5: WEB-PROJECTS - freeCodeCamp Certification Projects

**Repository:** https://github.com/Yuvraj-Sarathe/Web-Projects
**Language:** HTML/CSS/JS
**Status:** Complete (archive, not active)
**Role:** Solo (100%)

### What It Is

5 small sites built for freeCodeCamp Responsive Web Design certification: Portfolio, Product Landing Page, Technical Documentation, Survey Form, Tribute Page.

### Numbers

- 79 commits, 100% solo
- 24 files, ~7,000 lines
- No tests (correct for certification projects)

### Key Details

- Product Landing Page has working contact form (FormSubmit.co)
- Iterated on projects rather than one-shotting

### AI Dependency Note

Built with AI assistance during learning phase. Foundational exercises, not production products.

---

## PROJECT 6: GIT-ISSUE - Cross-Repo GitHub Issue Search

**Repository:** https://github.com/Yuvraj-Sarathe/Git-Issue
**Language:** TypeScript/TSX
**Status:** Complete
**Role:** Solo (95% - 37 out of 39 commits)

### What It Is

A tool that searches and filters GitHub issues across multiple public repos at once, entirely client-side. Built to power the issue feed inside IssuesSwipe at Omnikon-Org.

### Numbers

- 39 commits (37 by Yuvraj)
- 41 files, ~1,800 lines of TypeScript/TSX
- No tests

### Key Details

- Designed around GitHub Search API rate limits (10 req/min without token, 30/min with)
- Supporting piece for larger IssuesSwipe product
- Has loose utility files (fix.js, updateStyles.ts) that need cleanup

### AI Dependency Note

Built with heavy AI assistance. API integration and rate limit handling relied on AI tools.

---

## PROJECT 7: CATMATHS - AI-Powered CAT Quant Prep

**Repository:** https://github.com/Yuvraj-Sarathe/CATMATHS
**Language:** TypeScript/TSX
**Status:** Live (Vercel + Netlify dual deployment)
**Role:** Solo (94% - 29 out of 31 commits)

### What It Is

Free learning platform for CAT quantitative math with AI-generated practice questions using Groq + Llama 3.3.

### Numbers

- 31 commits (29 by Yuvraj)
- 29 files, ~4,800 lines of TypeScript/TSX
- No tests
- Dual deployment: Vercel (primary) + Netlify (redundancy)

### Key Details

- Custom design (Instrument Serif, Source Sans 3, "Blackboard Slate / Antique Paper" palette)
- KaTeX for real math rendering
- SymPy-verified math content
- Real syllabus: Number Systems, Combinatorics, Probability, Logarithms, Surds

### AI Dependency Note

Built with heavy AI assistance. AI question generation engine and content structure relied heavily on AI tools.

---

## OTHER REPOS (Not detailed)

- **FlowForge** - TypeScript, 75 commits, Solo, has tests
- **OFE-PRO** - TypeScript, 15 commits, Solo
- **OFE** - HTML single file, 13 commits, Solo

### Forks (Reference/Study Material Only)

- github-profile-analyzer, Contril, github-readme-streak-stats, capsule-render

### Collaborator (Not Owner)

- SourabhX16/c0rdly (GPRS printing-press form platform)
- Ankitcodes30/AI-PLANT-DISEASE (plant disease detection)

### Omnikon-Org (Daily Work - Not Solo)

CNTRL (Rust), Website, UnVibe, Astrodex, SyncCanvas, PackVault, schema-cast, IssuesSwipe, PromptForge, Auris, driveLoader, Vantra

---

## PORTFOLIO SUMMARY

| Project | Language | Commits | LOC | Solo? | Tests |
|---------|----------|---------|-----|-------|-------|
| JetIndex | Python | 171 | 23,072 | Team (76%) | Yes (32) |
| GitDeep | TypeScript | 141 | 8,072 | Team (71%) | Yes (4) |
| Sonic-Vault | Dart | 100 | 11,398 | Solo | Yes (9) |
| DSA-in-Java | Java | 125 | 3,187 | Solo | No |
| Web-Projects | HTML/CSS/JS | 79 | 6,956 | Solo | No |
| Git-Issue | TypeScript | 39 | 1,821 | Solo (95%) | No |
| CATMATHS | TypeScript | 31 | 4,770 | Solo (94%) | No |

**Total:** 11 solo/majority-owned repos, ~60,000+ lines of code

---

## HONEST ASSESSMENT

### Strengths

- You finish things (commit counts prove consistency, not 3-commit abandoned repos)
- Shipping to production (Vercel, Netlify, F-Droid, Obtainium - not just code in repos)
- Team coordination (JetIndex 76%, GitDeep 71% with 12 contributors)
- Zero committed secrets across all repos (clean security)
- Real open-source community around GitDeep (12 contributors)

### Weaknesses

- Test coverage is the biggest hole (6 of 10 solo projects have ZERO tests)
- Heavy AI dependency across all projects
- DSA practice frozen since April 26, 2026 (~5 months inactive)
