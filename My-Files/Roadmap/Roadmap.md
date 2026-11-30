# Yuvraj's Roadmap — v7.6 (plan starting Saturday, Nov 14)

**Written:** Monday, November 2, 2026 · **Updated:** Friday, November 13, 2026 (restart Nov 14; mid-sems Nov 19 and 21)
**For:** Yuvraj Sarathe — B.Tech Cyber Security, LNCT Bhopal, 3rd semester
**Goal:** a paid Java backend job as early as possible. Internship in 2027, offer by May 2028 if things go well, May 2029 at the very latest. Your loan repayment starts around July 2030, so July 2030 is the financial must; May 2029 is your independence target.

**How to read this file:** Section 1 is what to do. Sections 2–6 are the rules, the calendar and the numbers. Sections 7–9 are reference. If two sections ever disagree, Section 2 (Decisions) wins and the file has a bug, so tell me.

**Companion files:** `Spring-Boot-Setup-Guide.md` (your setup walkthrough), `Git-Guild-Growth-Plan.md` (the org) and `DSA-Method-and-Revision.md` (how to do DSA and revise it).

**Where you stand (Nov 13):**
- **Done, Nov 3–9:** everything planned. The 15 takeuforward gap problems (4 basic arrays, 8 basic strings, 3 basic hashing), the web fundamentals (CORS, webhooks, HTTP basics, WebSockets, concept level), Java exceptions and collections notes, SQLBolt lessons 1–6, the mini-project showcase, and Git Guild Phase 1 plus the Start Here post.
- **Lost, Nov 10–13:** Bhai Dooj took two days, and two more days didn't happen. They're not owed back.
- **Not started:** Sorting, and building anything in Spring Boot. DSA total is about 83 (68 earlier + the 15 gap problems; correct me if they don't count).
- **Mid-sems:** Thu Nov 19 and Sat Nov 21. You chose Wed Nov 18 and Fri Nov 20 as the only prep days.
- **Mini-project:** showcase done. A teammate owns the authentication/verification layer. Real data integration owner: ______. Deadline Mon Nov 23.
- **Games:** you're skipping Phantom Blade Zero. Whatever you play follows the same rules.

---

## 1. Do this now

### 1a. Done so far (Nov 3–9)

- Basic Maths, Recursion and Hashing revised. Patterns selective. The 15 gap problems finished
- Java exceptions and collections notes in the OOPM-in-Java folder (org repo)
- SQLBolt 1–6. CORS, webhooks, HTTP basics and WebSockets understood (concept only)
- Mini-project showcase done; a teammate owns the authentication/verification layer
- Git Guild Phase 1 pushed, and the Start Here page posted

### 1b. Next: Sat Nov 14 – Mon Nov 23 (the crunch)

Three fixed points: mid-sem papers on **Thu Nov 19** and **Sat Nov 21**, and the mini-project on **Mon Nov 23**. The week of Nov 16–22 is an exception week (floor 12 hours).

| Day | Plan |
|---|---|
| **Sat 14** (Day A, restart) | **DSA 2 h:** Sorting. Striver's selection sort and bubble sort videos (brute force first, close the video, code from a blank file). Then create `revision-log.csv` and add every problem you solve. **Spring Boot part 1 (70 min):** get `/hello` running (setup guide Steps 0–5; skip what already works), then SQLBolt 7–8 (40 min). **Mini-project 1 h:** ask your teammates exactly what's left before Mon 23 and who owns it. Write it down. **Spring Boot part 2 (90 min):** start the beginner course and code along. **Org 9:00–10:30:** revision picker (R1) session 1 |
| **Sun 15** (Day B) | **DSA 1 h:** insertion sort + 1 revision. **Mini-project 2 h:** finish your share now, before exams. **Spring Boot 2 h:** SQLBolt 9–10 (40 min), then the course. **Org:** R1 session 2. 10:30 weekly review |
| **Mon 16** | DSA: merge sort + 1 revision. Spring Boot: the course, towards Book CRUD |
| **Tue 17** | DSA: quick sort + 1 revision. Spring Boot: Book CRUD. 15 minutes: last check with your teammates on the mini-project |
| **Wed 18** | **Mid-sem prep day.** The whole day is for exam subjects. No plan blocks. Log it as type: exam |
| **Thu 19** | **Mid-sem paper 1.** Evening: prep for Saturday. Games follow the normal rule, only once tonight's prep is done |
| **Fri 20** | **Mid-sem prep day** |
| **Sat 21** | **Mid-sem paper 2.** Afterwards: rest. No plan blocks. Games are fine after the paper |
| **Sun 22** | **Mini-project final day.** The one exception to the 3-hour cap: up to 4 hours of integration, testing and demo prep. 1 h DSA revision. Weekly review |
| **Mon 23** | **Mini-project deadline.** Submit or present. Evening: the normal weekday timetable |

You chose only two prep days for the mid-sems, and that stands. If you want a cushion, the 40-minute floor block on Nov 16–17 can go to exam notes. That's your call.

### 1c. After the crunch: from Tue Nov 24, Spring Boot and DSA side by side

- **Weeknight:** 60 min DSA (1 new + 1 revision), 100 min Spring Boot (Section 7b, split around the 9–10 PM game slot), 10 min wrap.
- **Spring Boot checkpoints:** **Nov 14** `/hello` running · **Nov 27** Book CRUD on H2 · **Dec 11** Book, User and Loan entities with relationships · **Dec 31** issue/return and fines working, Swagger docs up · **Jan 31** Project 1 on MySQL with tests, README and a Postman collection. End-sem dates are unknown. If they land earlier than expected, tell me and we shift these.
- **Scoreboard for Nov 14–23:**
  - `/hello` running on Sat Nov 14
  - Sorting started (selection, bubble, insertion, merge)
  - SQLBolt 7–10 done
  - `revision-log.csv` exists and has every problem solved since Nov 14
  - Both mid-sem papers written
  - Mini-project delivered on Nov 23
  - Revision picker R1, sessions 1–2 done

---

## 2. Decisions (current and final)

| Topic | Decision | Why, in one line |
|---|---|---|
| Goal | Java backend developer. Target 8–15 LPA (lakhs per annum, yearly salary), aim 10–12+. Services companies are the backup | Backend Java is the biggest fresher hiring lane in India |
| Internship (OIBSIP) | **Dropped. Don't submit, don't post.** Optional: push the Task 2 and ATM code to your repo with a short README and screenshots, 30 minutes total, on a weekend. Only if you want them as small portfolio items | A program that sells its certificate wasted your time. Real internship hunting starts with Wave 0 in Mar–Apr 2027 (Section 3) |
| Backend skill | **Java + Spring Boot, starting Sat Nov 14** (`/hello`), paused Nov 18–21 for mid-sems, full speed from Tue Nov 24, with the setup guide. H2 database first, MySQL later | One backend, done deep |
| DSA | Java. **takeuforward's A2Z sheet is the one curriculum**, in its order. Striver's videos teach new patterns, LeetCode is where you submit. NeetCode is only a video fallback and an Aug 2027 coverage check, never a parallel list. Fill the 15 gaps before Sorting, then new problems every day, with the revision system | One list, depth over count. Full method in `DSA-Method-and-Revision.md` |
| Frontend | **None.** No JavaScript, TypeScript, React or Thymeleaf. Your mini-project's React is your teammate's job | Your call, and it stands |
| Web fundamentals (CORS, webhooks, WebSockets, HTTP) | **Learned at concept level (done Nov 5–9), no code yet. DOM: skip** | Backend interviews ask these, your own org project uses webhooks, and your mini-project hits CORS when React calls Flask. DOM only matters if you build frontend |
| Club interviews | Don't chase frontend roles. Next cycle, apply for backend or tech-support roles once Project 1 exists, or put the time into Git Guild | The rejections tested the one skill this plan leaves out on purpose |
| Pandas and the deep learning workshop | **Parked. Zero hours.** Revisit only if a target job asks for it | It isn't on the path to a Java backend job, and an unfinished side track costs more than it gives |
| Cybersecurity | **Don't switch, and don't start a separate track (that includes Hack The Box).** Add a thin "secure backend" layer from Feb 2027 (Section 7e). Decision point: April 2027 | Fresher security roles (SOC analyst) pay roughly 3–8 LPA in 2026 sources and want networking, Linux and SIEM tools. Backend developers who know security are the stronger combination for your branch and your target. Hack The Box trains offensive security, a very competitive entry lane that still needs scripting and web knowledge |
| Mini-project | React (teammate) + Flask (you), built with AI help. **Grade-only, not a skill claim.** Showcase Nov 3, deadline Nov 23 | Rules in 7c |
| Org | Git Guild is the focus. Git Guild + Omnikon (formerly Demon Die) ≤ 3 hours a week combined | Growth plan in its own file |
| Games | Earned time with hard stops: weekdays 9–10 PM, weekend mornings until 12:00 (Section 4) | They're part of the plan, not a leak |
| AI use | Tutor rules in 7d | Keeps AI from writing code you can't explain |
| Resources | Free only | You buy nothing |
| Resume honesty | "HTML/CSS (basic)". No JavaScript, React, or Flask depth claimed | If you can't explain it with the laptop closed, it doesn't go on the page |
| Mid-sems | Papers Thu Nov 19 and Sat Nov 21. You set Wed Nov 18 and Fri Nov 20 as the only prep days. Exam days are floor days. Every other day runs as normal | Your call, and it stands. If a paper goes badly, that's the signal to add prep days at the next exam period |
| Pace | Minimum 25 hours/week of real work; a typical week is about 26 | Section 5 |

---

## 3. Calendar

### Fixed dates

| Date | What |
|---|---|
| Tue Nov 3 | Mini-project showcase (you present) |
| Wed Nov 18 | Mid-sem prep day |
| Thu Nov 19 | Mid-sem paper 1 |
| Fri Nov 20 | Mid-sem prep day |
| Sat Nov 21 | Mid-sem paper 2 |
| Sun Nov 22 | Mini-project final day (4-hour exception) |
| Mon Nov 23 | Mini-project deadline |
| End-sems | Far away, dates unknown: ______. Two weeks before them is a floor period |

### Phases

| Phase | Dates | Focus | Done when |
|---|---|---|---|
| **A. Get in shape** | Nov 3 – Nov 9 | Done (Section 1a) | 7 logged days, the takeuforward gaps done, web fundamentals done, org Phase 1 pushed |
| **B. Spring Boot + DSA** | Nov 14 – Jan 31, 2027 (paused Nov 18–21 for mid-sems; end-sem dates unknown) | Spring Boot fundamentals, Project 1 (Library API), SQLBolt, HackerRank SQL Basic, DSA daily | Project 1 runs on MySQL with docs and tests; DSA ≥ 115 |
| **C. Backend depth** | Feb – May 2027 | Project 2, SQL depth, secure-backend layer, DSA to 170, Wave 0 applications (Mar–Apr) | Project 2 deployed, SQL 50+ queries |
| **D. Summer build** | May – Jul 2027 | Project 3, the deep one (caching, harder data model, JWT auth), DSA to 200 | Project 3 live |
| **E. Cloud + interviews** | Jul – Dec 2027 | Project 4 on Docker + cloud, system design, mocks, internship applications from October | DSA ≥ 250, 5+ mocks |
| **F. Internship + job window** | Jan – Aug 2028 | Peak applications Jan–Mar, interviews, internship if landed | **Offer target: May 2028 (stretch)** |
| **G. Placement push** | Sep – Dec 2028 | Second application wave, aptitude prep for the backup lane | **Realistic offer by Dec 2028** |
| **H. Final semester** | Jan – May 2029 | Finish the degree with an offer in hand | **Offer by May 2029** |

---

## 4. The two timetables

### Weekday (college 9:00–6:00, free from about 7:00 PM)

| Time | Block | What |
|---|---|---|
| 6:30–7:00 AM (only if you're up, it's a bonus) | DSA | 1 problem. Banks progress, doesn't count toward your minimum |
| 7:00–7:10 PM | Setup | Read yesterday's log |
| 7:10–8:10 | **DSA (60 min)** | 1 new problem + 1 revision problem (from your tracker), approach out loud first. Method: `DSA-Method-and-Revision.md` |
| 8:10–8:20 | Break | Off screen |
| 8:20–9:00 | **Learn/Build, part 1 (40 min)** | Consistency week: the learning slot. From Nov 14: Spring Boot |
| 9:00–10:00 | **Games (earned, hard stop 10:00)** | Only if DSA and part 1 are done. Alarm at 9:45. If they aren't done, this hour becomes study |
| 10:00–11:00 | **Learn/Build, part 2 (60 min)** | Continue what you started in part 1 |
| 11:00–11:10 | Wrap | Commit with a real message, 3-line log |
| By 12:00 | Lights out | College starts at 9, and mid-sems are coming |

Mini-project and org time go in the weekend blocks, not the weeknight blocks.

### Weekends and holidays (detailed)

Both days follow the same frame: about 8 hours on the clock for work, roughly 7 of real work. The only difference is what goes in the blocks.

**The frame (same on Saturday and Sunday)**

| Time | What |
|---|---|
| Wake up → 12:00 | **Games allowed, hard stop 12:00.** Alarm at 11:45. Earned: Saturday morning needs Friday's blocks done, Sunday morning needs Saturday's |
| 12:00–1:00 PM | Bath, lunch |
| 1:00–1:10 | Setup: read the log, write today's 3 targets at the top of the day's log entry |
| 1:10–4:30 | Work blocks (with one 10-minute break) |
| 4:30–5:15 | Long break: snack, walk, family time. Off screen |
| 5:15–8:15 | Work blocks (with one 10-minute break) |
| 8:15–9:00 | Dinner |
| 9:00–10:30 | Org block (90 min), both days |
| 10:30 onward | Wrap (commit, log), then free |

### Saturday (Day A): build and DSA day

| Time | Block | What |
|---|---|---|
| 1:00–1:10 | Setup | Read the log, write 3 targets |
| 1:10–3:10 | **DSA (2 h)** | takeuforward in its order: 2–3 new problems, then re-solve one old one. Approach out loud first |
| 3:10–3:20 | Break | Off screen |
| 3:20–4:30 | **Spring Boot, part 1 (70 min)** | Course video plus coding along |
| 4:30–5:15 | Long break | Off screen |
| 5:15–6:15 | **Mini-project (60 min)** | Flask backend or integration work, with AI as tutor |
| 6:15–6:25 | Break | |
| 6:25–7:55 | **Spring Boot, part 2 (90 min)** | Build the current Project 1 step. End with something running |
| 7:55–8:15 | Buffer | Finish anything unfinished, commit |
| 8:15–9:00 | Dinner | |
| 9:00–10:30 | **Org (90 min)** | Git Guild: lesson from your own notes, reviewing pull requests, issues. Nov 14, 15, 28 and 29: the revision picker (R1) |
| 10:30–10:40 | Wrap | Commit, 3-line log |

Real work: DSA 2 h + Spring Boot 2 h 40 min + mini-project 1 h + org 1.5 h, about 7 hours.

### Sunday (Day B): mini-project, Spring Boot and weekly review

| Time | Block | What |
|---|---|---|
| 1:00–1:10 | Setup | Read the log, write 3 targets |
| 1:10–2:10 | **DSA (60 min)** | 1–2 new problems from the sheet, plus 1 revision problem |
| 2:10–2:20 | Break | |
| 2:20–4:20 | **Mini-project (2 h)** | The biggest mini-project block of the week. Until Nov 23 |
| 4:20–5:15 | Long break | Off screen |
| 5:15–7:15 | **Spring Boot (2 h)** | Build the current Project 1 step, then write what you learned in 5 lines |
| 7:15–8:15 | Buffer | Catch up on whatever slipped this week. If nothing slipped, rest |
| 8:15–9:00 | Dinner | |
| 9:00–10:30 | **Org (90 min)** | Same as Saturday |
| 10:30–11:00 | **Weekly review** | Fill the WEEKLY REVIEW in log.txt, refresh 03-current-state.md, pick next week's one change |
| By 11:45 | Lights out | Monday is a college day |

Real work: DSA 1 h + mini-project 2 h + Spring Boot 2 h + org 1.5 h + review 0.5 h, about 7 hours.

### After Nov 23 (the mini-project is done)
The mini-project's 3 hours go to Spring Boot and DSA instead: Saturday's 5:15–6:15 becomes Spring Boot, and Sunday's 2:20–4:20 becomes DSA plus Spring Boot (60 min each).

### Special weekends
- **Sat Nov 14 (restart day):** the hour-by-hour plan is in Section 1b.
- **Sun Nov 22:** mini-project final day, with a 4-hour exception to the cap (Section 1b).
- **Mid-sem days (Nov 18–21):** see Section 1b. The weekend before (Nov 14–15) runs normally. Papers are on Thu Nov 19 and Sat Nov 21, and Wed Nov 18 and Fri Nov 20 are the only prep days.
- **Festival or family day:** run the floor day (one 40-minute block of DSA or Spring Boot). The next day is a normal day.

### Block rules (every weekend block)
1. Write a one-line goal at the start of the block. At the end, tick it or write what blocked it.
2. Phone in another room. YouTube only through a saved playlist link, never the home page.
3. No switching tasks mid-block. If you're stuck for 25 minutes, ask AI to explain the error (tutor prompt, 7d), then type the fix yourself.
4. Take the break off screen. Breaks aren't optional, they are what makes the 8 hours last.
5. End every block with a commit, even a small one.

### Game rules (Souls-likes and open-world games)

- The hard stop is a clock time, set **before** you start. Alarm 15 minutes before it.
- Don't start a boss or "one more quest" in the last 20 minutes. Stop after the current attempt, at a checkpoint.
- Missed block means no game that day. Nothing else happens. No penalty, no catch-up debt.
- Last weekend's Cyberpunk session is the pattern to watch: a game with "just finish this storyline" can swallow a whole weekend. The hard stop is how you stop it.
- Whatever you play (Elden Ring, Sekiro, Witcher 3 with Songs of the Past once it releases, Fable in 2027, or something else) follows the same rules. You're skipping Phantom Blade Zero, so no game has a release-day exception.
- The weekday game slot is 9–10 PM and you go straight back to study at 10:00, so a game that's hard to leave (bosses, quest chains) is risky there. Pick lighter sessions for weeknights and save the long ones for weekend mornings.
- Games are your way out of a hard day, so this plan protects them instead of banning them. Work first, then the game.

### Distractions

- **YouTube** is also your tutorial site, so don't block it. During blocks, open only a saved playlist link, never the home page.
- Reels: phone in another room during blocks.

---

## 5. Targets

### Weekly (typical week of about 26 hours of real work, from Nov 24)

| What | Hours |
|---|---|
| DSA (daily) | about 8 |
| Spring Boot / learning | about 12 |
| Org | 3 |
| Mini-project (until Nov 23) | 3 |

**Minimum week: 25 hours of real work, breaks excluded.** Trim Spring Boot hours first if you must. Exception weeks: the mid-sem week (Nov 16–22) and any festival week, when the floor is 12.

### Monthly and beyond

| When | DSA total (Java) | Other targets |
|---|---|---|
| Nov 3–9 | about 83 (68 + the 15 gap problems) | Done: showcase, web fundamentals, org Phase 1 |
| Nov 2026 | ≥ 88 by Nov 30 | Mini-project delivered by Nov 23. `/hello` Nov 14, Book CRUD on H2 by Nov 27 |
| Dec 2026 | ≥ 102 by Dec 31 | Book, User and Loan entities by Dec 11. Issue/return and fines by Dec 31, Swagger docs. SQLBolt JOIN lessons done |
| Jan 2027 | ≥ 115 by Jan 31 | Project 1 on MySQL with tests, README and Postman collection. HackerRank SQL Basic |
| Feb – Mar 2027 | ≥ 140 by Mar 31 | Project 2 started. Secure-backend layer begins. Resume v1. Wave 0 applications begin (20–30 by Apr 30) |
| Apr – May 2027 | ≥ 170 by May 31 | Project 2 deployed. SQL 50+ queries. HackerRank SQL Intermediate. Cybersecurity decision point (April) |
| Jun – Jul 2027 | ≥ 200 by Jul 31 | Project 3 live. One open-source contribution (the first thing dropped if overloaded) |
| Aug – Sep 2027 | ≥ 225 by Sep 30 | Project 4 started, Docker learned, one system-design exercise a fortnight |
| Oct – Dec 2027 | **≥ 250 (the gate)** | Project 4 deployed, 5+ mocks, internship applications rolling |
| Jan – Mar 2028 | ≥ 300 (stretch) | Peak applications, 40–50 a month, interviews |
| Apr – May 2028 | Maintain 5–8 a week | **Offer target (stretch)** |
| Jun – Aug 2028 | Maintain | Internship if landed, 10+ mocks total by Sep |
| Sep – Dec 2028 | Maintain | Second application wave, 200+ applications total, aptitude prep. **Realistic offer by Dec** |
| Jan – May 2029 | Maintain | **Offer deadline** |

---

## 6. Rules

1. **Weeks, not streaks.** A week counts if you hit the minimum. A missed day is a data point, not a failure. The consistency-week goal is 7 logged days, and a floor day counts as logged.
2. **Floor day:** one 40-minute block of DSA or Spring Boot work. Use it when family, cleaning, festivals or life eat the evening. No makeup debt. After a disrupted day, the next day is a normal day, not a catch-up day.
3. **Two weeks under the minimum?** Tell me and we change the target, not the shame. Then run this: (1) open the repo, (2) solve one DSA problem, (3) read your last log, (4) do the smallest next step, (5) write today's log.
4. **A checkpoint slips more than 3 days?** Tell me. We cut scope. We don't cut sleep.
5. **Sprint weeks** (35+ hours) only before a hard deadline, two weeks in a row at most.
6. **Mid-sems and end-sems:** write the dates in Section 3. The default is 7 days before a mid-sem and 14 before end-sems at the floor, with nothing new started. For the Nov 19 and 21 mid-sems you chose a shorter plan: only the two prep days (Nov 18, 20) and the two paper days. Targets: zero backlogs and CGPA ≥ 7.5, because many recruiters filter on it.
7. **Hackathons:** at most one a semester, and only if it costs under a week of DSA.
8. **Org cap:** 3 hours a week combined. If it goes quiet, leave it quiet. No third org.
9. **Mini-project cap:** 3 hours a week. If it needs more, the hours come from the org first, never from DSA.
10. **Fee-charging "internships":** if a program charges for the certificate or the offer letter, skip it. A real internship pays you or at least doesn't bill you.

---

## 7. Playbooks

### 7a. DSA
Full method and the revision system: **`DSA-Method-and-Revision.md`**. The short version:
- **Tools:** the takeuforward A2Z sheet is the curriculum (order and problem list). Striver's playlist teaches a pattern only when it's new. LeetCode is where you submit, in Java. NeetCode is a video fallback, plus a coverage check in Aug 2027 for topics the sheet hasn't reached. If a problem has no linked video, look for NeetCode's explanation, then search YouTube.
- **Topic cycle:** video for the first problem of a new sub-topic (pause after the problem statement and write the brute force yourself) → close the video and code the optimal solution from a blank file → 5-minute close-out → 3–6 drill problems from the sheet with no videos → submit on LeetCode → topic test.
- **Stuck ladder:** 25 minutes alone, then a hint, then the approach only, then code it alone. Never copy a solution.
- **Revision:** every solved problem goes in `revision-log.csv`. Re-solve from a blank file after 2 days, then 7, then 21, then it retires. A failed or peeked problem resets to 2 days. Weeknights: 1 new + 1 revision. Sunday review: 10 minutes.
- **Revision tool:** R0 is the CSV (now). R1 is a Java console picker built in the org blocks Sat Nov 14, Sun Nov 15, Sat Nov 28 and Sun Nov 29, capped at 4 hours. A website is optional later, with the UI built by a Git Guild contributor or generated with AI and labelled honestly.
- **Now:** the 15 gaps are done. Sorting starts Sat Nov 14 (selection, bubble, insertion, merge, quick), and `revision-log.csv` starts the same day.
- **Timed practice** starts Mar 2027 (one 30-minute unseen medium a week, out loud).
- **Aug 2027 switch:** if the sheet hasn't reached Trees, Graphs, DP, Heaps and Greedy, cover them with the NeetCode 150 categories, easy and medium first.
- **Gate:** 250 well-understood problems by Dec 2027, 300 as the stretch. Depth beats count, and the totals are floors.

### 7b. Spring Boot
- Follow `Spring-Boot-Setup-Guide.md`. Get `/hello` running on Sat Nov 14 (re-run Steps 4–5 of the guide if it doesn't), then build with the course. Pause Nov 18–21. Full speed from Tue Nov 24.
- Learn: one beginner course end to end (Amigoscode, Programming with Mosh, or Dan Vega, all free), typing everything yourself, plus the spring.io guides.
- **Project 1, the Library REST API:** entities Book, User, Loan, Fine, Reservation. Build order: Book CRUD → User → Loan → Fine → Reservation → validation → MySQL → tests. Demo it with Swagger and a Postman collection.

### 7c. Mini-project (React teammate + Flask you)
- Showcase is done. Don't oversell what's finished when you're asked about it again.
- Open: the authentication/verification layer is owned by a teammate. Ask who owns the real data integration, with a date. If nobody owns it by the next check-in, you take the backend part with AI help, using the Day A mini-project hour, and you tell the team exactly what you'll deliver.
- Deadline Mon Nov 23. Sun Nov 22 is your final day on it (the one exception to the 3-hour cap). Confirm how it's graded (demo, viva, report): ______
- Grade-only: on your resume it's a team project with you as tech lead, and you don't claim Flask or backend depth from it.

### 7d. How to use AI (paste this at the start of any coding session)
> You are my tutor, not my coder. Follow the spec exactly. Don't add extra variables, helper functions, or files unless I ask. When I'm stuck, explain the error and the fix in 3 lines, and let me type it. Ask before you change anything.

Don't accept an answer until you can explain it back.

### 7e. Secure-backend layer (Feb 2027 onward, 1 hour a week)
- Read the **OWASP Top 10** (free) and map each item to something in your own projects.
- Do the free labs at **PortSwigger Web Security Academy** (SQL injection, authentication) and **TryHackMe** (free rooms), and pair them with **Spring Security** in Project 2.
- Hack The Box is harder for beginners; leave it until you're comfortable with the above.
- The web fundamentals in 7j are the base for all of this. CORS mistakes, webhook spoofing and WebSocket hijacking only make sense once you know how the web works.
- **April 2027 decision point:** if backend applications get weak responses and security ones get strong ones, we revisit. Not before.

### 7f. SQL
SQLBolt (lessons 1–6 done; JOIN lessons 7–10 on Sat Nov 14 and Sun Nov 15 inside the Spring Boot blocks; the rest in December), then HackerRank SQL Basic (by Jan 31) and Intermediate (by May). Write every query by hand before letting JPA do it. 30+ queries by Jan 31, 50+ by May.

### 7g. Projects 1–4
- **Project 1 (Nov 14 – Jan 2027):** Library REST API, Spring Boot + H2 then MySQL, Swagger + Postman demo, tests. Small extras so the web fundamentals aren't only theory: one CORS setting on a controller (15 minutes) and one endpoint that receives a webhook-style POST and logs it (20 minutes).
- **Project 2 (Feb–May 2027):** REST API with Spring Security (login and roles), JUnit 5 + Mockito tests, validation, error handling, pagination, PostgreSQL, deployed.
- **Project 3 (May–Jul 2027), the deep one:** a harder data model, JWT auth, caching (Spring Cache, Redis basics), tests, a public Postman collection.
- **Project 4 (Aug–Dec 2027):** Dockerized and deployed to a cloud host, with one hard feature (background jobs, messaging basics, file processing, or a rate-limited external API).

### 7h. Cloud, design, interviews (Aug 2027 onward)
- Docker: docs.docker.com and Play with Docker. Free hosting tiers change often, so check current terms before relying on one.
- System design: one LLD (low-level design: classes and relationships, like your library system) and one HLD (high-level design: servers, databases, caches, like a URL shortener) every fortnight.
- Mocks: Pramp or peers, 5+ by Dec 2027, 10+ by Sep 2028.
- Search terms: "Java Developer", "Backend Developer", "SDE – Backend", "Java Spring Boot Developer".
- Channels: Wellfound, Cutshort, LinkedIn, Internshala, company career pages, referrals from seniors, alumni and org contacts. Track every application in one sheet.
- Backup lane: services companies (TCS, Infosys, Wipro and similar), roughly ₹3.6–7 LPA, typically needing 60%+ and no active backlogs. Prep aptitude (IndiaBix, PrepInsta) from Sep 2028.

### 7i. What you show employers by Dec 2027
Projects 1–4 · the mini-project as a team project (grade-only) · the Git Guild repos, including your from-scratch data structures and Java 25 tutorial, which show you can teach what you know.

### 7j. Web fundamentals for a backend developer (about 2.5 hours, done Nov 5–9)

The club interviews exposed this gap, backend interviews ask about it, and it's the base for web security. Learn each at concept level, with the laptop closed at the end.

| Topic | What you must be able to say in 2 minutes | Time | Where |
|---|---|---|---|
| HTTP | Methods (GET, POST, PUT, DELETE) and what each means; status codes (200, 201, 400, 401, 403, 404, 500); headers; cookies vs sessions vs tokens (JWT) | 30 min | MDN "An overview of HTTP" and "HTTP response status codes" (developer.mozilla.org) |
| CORS | A browser blocks a page at one origin (domain + port) from reading responses from another origin unless the server allows it. The browser enforces it, not the server. The server allows it by sending the `Access-Control-Allow-Origin` header: `flask-cors` in Flask, `@CrossOrigin` or a global config in Spring | 45 min | MDN "Cross-Origin Resource Sharing (CORS)". Apply it in your mini-project when React calls Flask |
| Webhooks | Instead of you asking again and again (polling), another service sends an HTTP POST to your URL when something happens. You verify the signature and answer 2xx quickly. Be able to explain how your org's project uses them | 45 min | GitHub Docs "About webhooks", then read the webhook handler in your own org's repo |
| WebSockets | One long-lived two-way connection (set up through an HTTP upgrade) so the server can push data to the client. Used in chat and live dashboards. Compare with plain HTTP requests, polling, and Server-Sent Events | 30 min | MDN "WebSockets API". Concept only; implement one only if Project 3 or 4 needs it |
| DOM | **Skip.** One sentence if asked: it's the browser's tree of the page that JavaScript changes, and you work on the backend | 0 | |

Write 1 page of notes on each in your own words. They become a Git Guild lesson later.

---

## 8. Resources (all free)

| Topic | Primary | Backup |
|---|---|---|
| Java collections, exceptions | A beginner video on YouTube, then Oracle's Java tutorials (docs.oracle.com/javase/tutorial) | AI as tutor (7d) |
| Spring Boot | `Spring-Boot-Setup-Guide.md`; Amigoscode's *Spring Boot Tutorial for Beginners* (YouTube, freeCodeCamp channel) | Programming with Mosh, Dan Vega's crash course, spring.io/guides |
| Spring Security, testing | spring.io/guides, JUnit 5 and Mockito official docs | Baeldung |
| SQL | SQLBolt, HackerRank SQL | PostgreSQL docs, Mode SQL Tutorial |
| DSA | takeuforward.org (Striver A2Z sheet), Striver's playlist, LeetCode (Java) | NeetCode videos for problems with no video; Aug 2027 coverage check with NeetCode 150. See `DSA-Method-and-Revision.md` |
| Security basics | OWASP Top 10, PortSwigger Web Security Academy, TryHackMe free rooms | |
| Docker | docs.docker.com, Play with Docker | |
| System design | ByteByteGo (YouTube), System Design Primer (GitHub, donnemartin) | |
| Mocks | Pramp | Peers |
| Aptitude (backup lane) | IndiaBix, PrepInsta | |
| Student perks | GitHub Student Developer Pack (free domain, JetBrains IDEs). Copilot sign-ups through it were paused in April 2026; Copilot Free is open to anyone. Cursor's free student year ended Jun 25, 2026 | |

Certificates are optional. HackerRank SQL and Problem Solving are free and worth it because they overlap the practice you're already doing. Proof beats paper.

---

## 9. Not in the plan (so you stop re-deciding)

JavaScript, TypeScript, React, Thymeleaf, the DOM · frontend club roles · Pandas and deep learning · a separate cybersecurity track, Hack The Box included (until the April 2027 decision point) · OIBSIP and any pay-for-certificate program · JetIndex · Node/Express · a second backend of any kind · Flutter/Dart new work · an ML pivot · a third org · buying any course or book · SIH.

---

## 10. Progress log (update monthly)

| Month | DSA total | Shipped | Applications | Notes |
|---|---|---|---|---|
| Nov 2026 | about 83 | Org Phase 1, web fundamentals, Java notes | 0 | Nov 3–9 plan fully done. Nov 10–13 lost (Bhai Dooj, then two days that didn't happen). Restart Sat Nov 14. Mid-sems Nov 19 and 21 with prep days Nov 18 and 20. Mini-project due Nov 23 |

---

*v7.6 replaces every earlier version. Next review: Nov 24, after the mid-sems and the mini-project deadline.*