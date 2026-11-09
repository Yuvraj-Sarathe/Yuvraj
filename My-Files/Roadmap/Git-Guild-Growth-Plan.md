# Git Guild — Growth Plan

**Written:** Tuesday, October 20, 2026 · **Dates shifted:** Monday, November 2, 2026
**Owner:** Yuvraj Sarathe
**Budget:** 3 hours a week, shared with Omnikon (formerly Demon Die). Git Guild gets 2–3 of those hours. Omnikon gets whatever is left, and zero is fine.

**One-line pitch:** a student-run group at LNCT Bhopal that helps people learn to code from absolute zero, with free open tutorials written by students.
**Motto:** Start from zero. Build in public. Ship together.

---

## 1. What this org is, and what it isn't

**It is:** a free learning library plus a small community, built in public on GitHub.
**Who it's for:** first- and second-year students at your college who don't know where to start. They're the people who sit in OOPM (the C++ OOP course) and wonder how it connects to a job.
**Why they'll come:** the lessons are short, runnable, and written by someone one or two years ahead of them. They're also tagged to the university syllabus, so they help in exams too.
**It isn't:** a company, a certificate factory, or a second full-time job. The 3-hour cap is part of the design.

**What you already have:** a Java 25 beginner tutorial, OOPM in C++, linked-list insertion and deletion in C++ and Java, and 11 followers. That's a real start.

---

## 2. The one idea that makes this affordable

**Teach what you're already learning.** Every step on your own roadmap becomes a lesson:

| What you learn | Lesson it becomes | When |
|---|---|---|
| Stack, deque and linked list from scratch (already in the repo) | Link them in the Start Here page, add 3 exercises each | Nov 7 |
| Java collections (Nov 3–5) | "ArrayList and HashMap, with examples" | week of Nov 9 |
| Java exceptions (Nov 4) | "Exceptions in Java: try, catch, your own exception" | week of Nov 16 (light) |
| Redoing your DSA (Nov 3–9) | "Array patterns in Java" | week of Nov 30 |
| Spring Boot (from Nov 10) | "Setting up Spring Boot in VS Code" (your own setup guide, cleaned up) | December |
| Each DSA pattern you solve | One page per pattern, in Java, with 3 solved problems | ongoing, about one every 2 weeks |

You write the lesson from notes you already took, so each one costs about 1 hour. Teaching it also locks it in for you. Nothing here adds work to the roadmap that wasn't already there.

**Tracks:** Java from zero → DSA in Java → Git and GitHub basics → build-alongs → Spring Boot (backend only, no frontend). C++ stays as OOPM only; don't add new C++ content.

---

## 3. Phases

### Phase 1 — Make it joinable (Nov 3 – Nov 9) — about 3 hours total
Do this in one sitting on Sat Nov 7.
- [ ] **README** with the pitch, the motto, who it's for, and "how to start" (skeleton in Section 6)
- [ ] **A "Start Here" index** listing every lesson in the order a beginner should read it
- [ ] **CONTRIBUTING.md:** how to fix a typo, add an exercise, or propose a lesson
- [ ] **Issue templates:** "Error in a lesson" and "Request a lesson"
- [ ] **Labels:** `good first issue`, `lesson`, `bug`, `exercise`
- [ ] **5 starter issues**, each small enough for a beginner (fix a typo, add one exercise, check that a code sample runs)
- [ ] **A chat group** (WhatsApp or Discord, whichever your college already uses) with 3 rules pinned

### Phase 2 — Weekly rhythm and first contributors (Nov 10 – Dec 13)
- One lesson a week from the table above. **Mid-sem weeks (dates unknown) and the Nov 23 mini-project deadline: only merge pull requests, no new writing.**
- Post each lesson in your college groups and on LinkedIn, with one sentence on why it's useful.
- Ask your 11 followers to take one starter issue each. Merge fast and say thanks in public.
- Goal: 3 merged pull requests from other people.

### Phase 3 — Maintainers (Dec 14 – Feb 28)
- Pick **2–3 people** from the early contributors and make them maintainers: they review pull requests and keep the issue list clean.
- Start the DSA-in-Java track and the Spring Boot track.
- Run a **monthly 30-minute code-along** on a call. Short, one topic, recorded, linked in the README.
- Your hours should start dropping here because maintainers take the review work.

### Phase 4 — Campus presence (Mar – Jun 2027)
- Run 2 small **learning sprints** (one weekend, one theme, for example "build a console app in Java") with a showcase page of what people made.
- Talk to a faculty member or a college club about an official mention. Don't promise anything you can't staff.
- Add a **Members' projects** page so contributors get credit.

### Phase 5 — Handover (from July 2027)
- Maintainers run the weekly rhythm. You drop to 1 hour a week: set direction, merge the big things, and write only when you learn something new.
- Anything that needs you every week is a bug in the setup. Fix it by delegating.

---

## 4. Targets (adjust after 4 weeks of real data)

| By | Followers | Merged PRs from others | Active contributors | Maintainers | Lessons |
|---|---|---|---|---|---|
| Today | 11 | 0 | 0 | 0 | Java 25, OOPM, linked lists |
| Dec 15 | 25 | 3 | 2 | 0 | + 4 new lessons |
| Feb 28 | 40 | 10 | 5 | 2 | + Spring Boot intro, 2 DSA pages |
| Jun 30, 2027 | 75 | 30 | 12 | 3 | + 8 DSA pages, build-alongs |

---

## 5. Rules

1. **3 hours a week, combined with Omnikon.** If Git Guild eats your internship hours, you stop writing and only merge until you're back on schedule.
2. **One lesson a week at most.** Quality beats count. Each lesson has one idea, runnable code, three exercises, and a solutions folder. It should take under 15 minutes to read.
3. **Teach only what you've actually done.** If you haven't built it, it isn't a lesson yet.
4. **No frontend or JavaScript content,** consistent with your roadmap.
5. **No new track until the current one has 5 lessons.**
6. **Never merge code you haven't run.**
7. **Don't promise events, certificates or schedules you can't staff.**
8. **If it goes quiet, nothing breaks.** The work is asynchronous. A missed week costs nothing.

**Fallback:** if after 8 weeks fewer than 3 people outside you have contributed, switch to "portfolio mode": the tutorials stay as your public notes, which is still valuable on a resume, and your time drops to 1 hour a week.

---

## 6. Copy-paste starting material

**README skeleton**

> # Git Guild
> A student-run group at LNCT Bhopal for people who want to learn to code properly, from absolute zero.
>
> **Motto:** Start from zero. Build in public. Ship together.
>
> ## Start here
> 1. Read the lessons in order (see `START-HERE.md`).
> 2. Run every code sample yourself. Typing it matters.
> 3. Stuck? Open an issue or ask in the group.
>
> ## Tracks
> Java from zero · DSA in Java · Git and GitHub basics · Build-alongs · Spring Boot (backend)
>
> ## Want to help?
> Pick an issue labeled `good first issue`. Fixing a typo counts. See `CONTRIBUTING.md`.

**Three pinned chat rules**
1. Be kind. Everyone here started at zero.
2. Post your question and what you've tried.
3. Share what you built, even if it's small.

**Lesson template**
- Goal (one line) · Prerequisite (one line) · The idea (short) · Runnable code · 3 exercises · Solutions in a folder · Syllabus tag (which course unit this helps with)

---

## 7. This week

| Day | Do |
|---|---|
| Sat Nov 7 | Phase 1 checklist in one 3-hour sitting |
| Mon Nov 9 | Post the Start Here page in your college groups |
| Week of Nov 9 | Publish the collections lesson from your own notes, about 1 hour |
