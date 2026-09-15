# JetIndex (APIx) — Real-time Airfare Price Index

**What it is:** A pipeline that scrapes live flight prices from IndiGo and MakeMyTrip, cleans the data, stores it in TimescaleDB (a version of Postgres built specifically for time-series data — timestamped data like prices-over-time), and computes a "Laspeyres Index" (a real economics formula used to track price changes of a fixed basket of goods over time — the same math behind official inflation numbers) to estimate airfare inflation in near real-time instead of waiting for India's official monthly government data (MoSPI/CPI). This was built for **SIH26056** — Smart India Hackathon, problem statement 26056, a real government-run national hackathon. This is not a toy project; it's solving an actual stated problem from a ministry.

## The numbers
- 171 commits total. You personally: 130 (76%). Team of 5.
- 275 files, ~23,000 lines of code (Python backend + a JSX frontend dashboard).
- 32 test files. You have CI (Continuous Integration — automated pipelines that run your tests every time someone pushes code) for both backend and frontend, visible as separate GitHub Actions workflows.
- Has a `CODEOWNERS` file (defines who has to approve changes to specific parts of the codebase), `Dockerfile` (packages the whole app into a container so it runs identically anywhere), `Makefile` (shortcuts for common commands), pre-commit hooks (checks that run automatically before you're even allowed to commit bad code).

## Real assessment

This is the most production-shaped repo in your entire account, full stop. The architecture — `app/api`, `app/core`, `app/services`, `app/tasks`, a separate `auth` module, YAML config files for airline data, tax rules, and route windows — is how actual backend teams structure FastAPI (a modern Python web framework) projects. You didn't cargo-cult this from a tutorial; someone on your team (probably you, given the 76% share) understood service-layer separation before touching a keyboard.

The scraping pipeline → clean → store → compute → serve diagram in your README is exactly the right way to think about a data pipeline. Naming it out that clearly before building tells me you planned before coding, which is the opposite of what most first-years do.

**What's actually good:**
- You have a proper auth module separated from business logic — a LOT of student projects just slap auth checks inline everywhere. You didn't.
- Pre-commit hooks mean you're enforcing code quality automatically, not manually. That's a habit senior engineers have that most juniors skip because it feels like overhead.
- The config-as-YAML approach (routes, tax rules, airline weights all externalized instead of hardcoded) means you can change business logic without touching code. That's genuinely mature design.

**What I'd push on:**
- 130 of 171 commits is a strong majority but not "I built the whole thing" — this is legitimately team work. Own that honestly when you talk about it (interviews, resume) — say "led backend architecture and X% of commits" not "built this." Recruiters can and do check contributor graphs.
- With 5 people touching a FastAPI backend, merge conflicts and inconsistent patterns are almost guaranteed unless you had strict code review. Worth checking: do all 5 contributors follow the same patterns, or does the codebase have visible "seams" where different people did things differently? That's a real skill — enforcing consistency across a team — worth practicing deliberately if you haven't yet.

**Bottom line:** this is the repo that proves you can operate at a level above solo hobby projects — actual team coordination, actual government-scale problem, actual production tooling. Lead with this one when anyone asks "what have you built."
