# GitDeep — AI GitHub Profile Analyzer

**What it is:** The tool we're basically using right now, conceptually — you point it at a GitHub username, it pulls their public repo data via the GitHub API, and feeds it to an AI model (Gemini, GPT-4o, Claude, or a local Ollama model) to generate a "brutal, honest" hirability score and per-repo breakdown. Client-side app (runs entirely in the browser, no backend database storing user data) built with Next.js 15 (a React framework that handles routing, server-rendering, and API routes in one package).

## The numbers
- 141 commits. You: 100 (71%). But 12 total contributors — this is the one project of yours with a real open-source community around it, not just you and a couple friends.
- 63 files, ~8,000 lines of TypeScript.
- 4 test files (`vitest` — a fast test runner built for Vite-based projects).
- 7 stars, 12 forks on GitHub.
- Clean license (GPL-3.0), CODE_OF_CONDUCT.md, CONTRIBUTING.md — the actual scaffolding of a real open-source project, not just a repo with code dumped in it.

## Real assessment

This is your best signal of "can other developers actually work with your code." 12 contributors means people found this useful enough to send you PRs. That doesn't happen with sloppy, undocumented codebases — contributors bounce off projects that are hard to understand. You made it approachable enough that strangers wanted in.

**What's actually good:**
- The privacy architecture described in your README (Gemini/Anthropic calls run directly from the browser, only local/self-hosted providers route through a server proxy to dodge CORS — Cross-Origin Resource Sharing, the browser security rule that blocks a webpage from calling APIs on a different domain unless that domain explicitly allows it) shows you understand a real security tradeoff: routing everything through a server is "safer" in some ways but kills the "zero data storage" privacy claim you're making. You picked the harder, more honest architecture.
- Supporting 12+ AI providers (Gemini, OpenAI, Anthropic, Groq, DeepSeek, OpenRouter, local Ollama) through what's presumably one abstraction layer in `lib/ai.ts` means you built a proper adapter pattern instead of hardcoding one provider and calling it done. That's the difference between a hackathon demo and a tool people actually rely on.
- You dogfood it — using an AI analyzer to analyze GitHub profiles, then applying the same rigor to your own account (which, fittingly, is exactly what I'm doing to you right now).

**What I'd push on:**
- 4 test files for 8,000 lines of code covering AI provider integrations is thin. AI API integrations are exactly the kind of code that breaks silently when a provider changes their response format — that's where tests earn their keep the most, not the least.
- You mentioned in a past session wanting the assessment engine "faster and harsher" — that's a prompt engineering problem (how you instruct the AI model), not an architecture problem, and it's fixable without touching most of this codebase. Worth revisiting once cyber security coursework calms down.

**Bottom line:** this is your strongest "other people trust my code" proof point. A recruiter who clones this and sees 12 contributors, a real license, and CONTRIBUTING.md immediately reads you as someone who ships for others, not just for a grade.
