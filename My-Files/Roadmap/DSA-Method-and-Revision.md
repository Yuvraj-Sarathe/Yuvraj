# DSA — How to actually do it (method + revision system)

**Written:** November 2026
**For:** Yuvraj Sarathe. Language: Java.
**Companion to:** `Yuvraj-Roadmap-v7.x.md` (Section 7a points here).

---

## 0. The one-page version (read this, open the rest when you need it)

- **One curriculum:** takeuforward's A2Z sheet, in its order. As of Aug 2026 the official tracker has **474 problems** (152 easy, 186 medium, 136 hard). It tells you *what to do next*.
- **Teacher:** Striver's playlist. Watch a video only when a pattern is **new** to you.
- **Gym:** LeetCode. You submit there in Java. It checks your code and fills your heatmap (the yearly activity calendar on your profile).
- **NeetCode:** a video fallback, and a coverage check from Aug 2027. It is **not** a second list you follow in parallel.
- **Memory:** your repo plus a tracker file. Every problem you solve gets a row, and it comes back for revision.
- **Daily 60 minutes:** 1 new problem + 1 revision problem.
- **Stuck?** Use the 25-minute ladder (Section 3). Never copy a solution.
- **After every problem:** a 5-minute close-out (Section 4).
- **Revision:** re-solve from a blank file. Due again after 2 days, then 7, then 21, then retired. A failed re-solve resets to 2 days.

**Two honest limits:**
1. The sheet gives you breadth. Real interviews give you *unseen* problems under time pressure and ask you to explain out loud. So timed, out-loud practice gets added from Mar 2027 (Section 8).
2. At your pace you will not finish all 474 before interview season. Section 11 says which parts come first.

---

## 1. What each tool is for

| Tool | Its job | What you never use it for |
|---|---|---|
| **takeuforward A2Z sheet** | The curriculum: order of topics and the problem list | A thing to rush through for the tick marks |
| **Striver's playlist** (300+ videos) | Teaching a **new** pattern: the first problem of each sub-topic | Watching every problem. Once you know the pattern, stop |
| **LeetCode** | Submitting Java solutions, edge-case tests, the heatmap, later contests and company-tagged problems | Its "study plans" or random grinding. The sheet decides what to solve |
| **NeetCode** | (1) Video explanations when the sheet has no video for a problem, (2) the Aug 2027 coverage check for topics the sheet hasn't reached | A parallel schedule. Doing both lists doubles your load, and a lot of problems overlap |
| **Your repo + tracker** | Your solutions, your notes, your revision pool | Being optional. If it's not in the tracker, it didn't happen |

---

## 2. The Topic Cycle (your approach, with four changes)

For each **new sub-topic** on the sheet (for example "two pointers" or "binary search on answer"):

| Step | What you do | Time |
|---|---|---|
| 1. Learn | Watch Striver's video for the first problem. **Pause right after he states the problem.** Write the brute force yourself (the simple, slow way). Even on a brand-new topic you can always do this. Then play the video | 10 min + video |
| 2. Optimal | Watch the optimal idea. **Close the video.** Write the solution from a blank file in Java. No peeking | 20–30 min |
| 3. Close-out | Complexity, a 3-line pattern note, tracker row (Section 4) | 5 min |
| 4. Drill | The next 3–6 problems of that sub-topic from the sheet. **No videos.** Use the stuck ladder if you need it | 3–5 sessions |
| 5. Submit | Solve it on LeetCode when the sheet links a LeetCode problem. If the link is another site, solve it locally with your own tests, and submit the LeetCode twin if one exists | with step 4 |
| 6. Topic test | When the topic is done, stop watching videos for it. Pull 3 random problems from the topic with the revision tool, timed, out loud | 1 session |

**What changed from your approach:**
1. **Always try the brute force first**, even on topics that are completely new. It costs 5 minutes and it's the base of every optimal solution.
2. **Close the video before you code.** If you code while watching, you're copying.
3. **One set of problems.** The sheet's problems *are* your LeetCode problems. Don't make a separate "similar problems on LeetCode" list, because that doubles the work for the same heatmap.
4. **Add the stuck ladder and the revision system.** Your skip-ahead mistake last year happened because nothing forced you back to the basics.

---

## 3. The stuck ladder (25-minute rule)

| Time stuck | What you do |
|---|---|
| 0–10 min | Restate the problem in your own words. Write the constraints, one sample, one edge case. Brute force on paper |
| 10–25 min | Improve the brute force. What repeats? Can you sort, hash, or precompute something? |
| **25 min** | **Rung 1:** a hint only (the topic tag, or the first 2 minutes of the video). Then 10 more minutes alone |
| Still stuck | **Rung 2:** watch the *approach* only and stop before the code |
| After that | **Rung 3:** write the code alone from a blank file |

- Mark the problem **peeked** in the tracker. It comes back for revision in 2 days.
- **Hard problems:** 40 minutes, then Rung 2. Don't sit on them.
- **Never:** copy a solution, or watch a full solution and move on without re-solving it alone.

---

## 4. The 5-minute close-out (after every problem)

1. Put this comment at the top of the file:
```java
// Problem: Two Sum
// Source: LeetCode 1 | TUF A2Z, Arrays
// Difficulty: Easy
// Pattern: hashing
// Time: O(n)   Space: O(n)
// Status: clean | slow | peeked
```
2. Write the **time and space complexity** and one sentence on *why* it's that.
3. Write the **edge cases** you almost missed.
4. Add or update the row in the tracker (Section 9.7).
5. Commit with a real message.

---

## 5. Pattern cards (so you recognize problems, not just solve them)

One short file per pattern in a `patterns/` folder of your DSA repo. Write it **after** the drill, in your own words, 15 lines at most:

```
# Two pointers
When to use: sorted array, pair/triplet sums, in-place removal, palindromes.
Signal words: "pair", "sorted", "in-place", "remove duplicates".
Template (Java): int l = 0, r = n - 1; while (l < r) { ... }
Pitfalls: off-by-one on l < r vs l <= r; duplicates.
Reference problems: Two Sum II, 3Sum, Remove Duplicates.
```

These become Git Guild lessons later, so the writing does double duty.

---

## 6. Java toolkit (your collections gap)

| You need | Use in Java |
|---|---|
| Growing array | `ArrayList<Integer>` |
| Key → value | `HashMap<K, V>`, with `getOrDefault` and `merge` |
| Unique items | `HashSet<T>` |
| Stack | `Deque<Integer> stack = new ArrayDeque<>();` with `push`, `pop`, `peek` (not the old `Stack` class) |
| Queue | `Queue<Integer> q = new ArrayDeque<>();` with `offer`, `poll` |
| Min-heap / max-heap | `PriorityQueue<Integer>` is a min-heap. Max-heap: `new PriorityQueue<>(Collections.reverseOrder())` |
| Sorting | `Arrays.sort(arr)`, `Collections.sort(list, comparator)` |
| Counting letters | `int[] count = new int[26];` |
| Building strings | `StringBuilder` |
| Big sums | `long`, because `int` overflows around 2.1 billion |

Keep this as one page in the Git Guild repo and add to it as you meet new things.

---

## 7. Where NeetCode and LeetCode fit

**LeetCode**
- It's where you submit. Java only.
- Your heatmap fills when you submit. Treat it as a mirror of your work, not the goal. The numbers that matter are *clean re-solves* (Section 9), not submissions.
- Later (Phase E, from Jul 2027): company-tagged problems and a weekly contest for speed practice. Optional.
- Ignore its study plans and random grinding. The sheet decides what you solve.

**NeetCode**
- **Fallback:** the sheet has no video? Look for NeetCode's explanation of that LeetCode problem first, then YouTube search. Write the code in your own Java.
- **Coverage check, Aug 2027:** NeetCode 150 is a curated list of 150 LeetCode problems grouped by pattern. When you get there, skim its categories. For any category the sheet hasn't covered yet (Graphs, DP, Heaps, Greedy), do the problems you haven't solved. Skip what you've done.
- **Why not parallel now:** common experience is that Striver teaches pattern recognition from scratch, and NeetCode is the faster interview-focused pass. You need the first one now. The second one is a later check, and running both at once doubles your load.

---

## 8. What you might be missing

1. **Timed practice, from Mar 2027:** once a week, 30 minutes, one random medium from a topic you've finished, out loud, as if an interviewer is listening.
2. **Explaining out loud, every time.** Interviews grade your reasoning, not just the answer.
3. **Complexity every time.** If you can't say why it's O(n log n), you don't own it yet.
4. **Mixed practice:** after 3–4 topics, do sessions where you *don't know* which pattern it is. Recognition is the real skill.
5. **Read one other person's solution** after you've solved a problem, once per topic, to pick up idioms.
6. **Hard problems:** do them selectively (Section 11), not all 136.
7. **Don't build tools instead of solving.** The revision tool has hour caps (Section 10).
8. **Mock interviews** from Phase E (roadmap Section 7h).

---

## 9. The revision system

### 9.1 The rules
- Revision means **re-solving from a blank file**, with a timer, without opening the old solution first.
- Time limit per problem: 25 minutes (hards 40). Over that, it counts as slow or failed.
- You can only grade it **clean** if you solved it alone, in time, and could explain the complexity.

### 9.2 The grades
| Grade | Meaning |
|---|---|
| **Clean** | Solved from blank, in time, no hints |
| **Slow** | Solved, but over the time limit or needed one hint |
| **Failed** | You had to look at the solution or couldn't finish |

### 9.3 The schedule
| State | What happens |
|---|---|
| First solve | Status: new. Due in **2 days** |
| Re-solve **clean** | Moves to the next interval: **7 days**, then **21 days** |
| Third clean in a row | **Retired.** It only comes back in the monthly sample |
| **Slow** | Stays at the same interval and comes back |
| **Failed** or **peeked** | Resets to **2 days**, clean streak back to 0 |

Each problem is reviewed about 3 times in total, which keeps the load near 2 a day instead of drowning you.

### 9.4 The daily quota
- **Weeknight 60 minutes:** 1 new problem + 1 revision problem (revisions of easy problems are quick, so the new one gets most of the time).
- **Weekend:** 2 revision problems per day, on top of the new ones.
- **Sunday review (10 minutes):** look at what's overdue, which topics have the most slow/failed grades, and plan the week.
- **Monthly:** 5 random **retired** problems, as a decay check. A failed one comes back into the schedule.

### 9.5 How to pick what to revise
1. **Due first:** the most overdue problem.
2. **Nothing due?** The weakest topic (most slow/failed).
3. **Still nothing?** A random problem that isn't retired.

Weight formula for the tool: `weight = days_overdue + 3 × times_failed + (5 if topic is weak)`. Pick randomly but proportional to weight, so a failed old problem is more likely, yet never certain.

### 9.6 Include and exclude (your idea)
The tool can limit the pool by folder, topic, difficulty, or status. Examples:
- "Only Arrays and Strings"
- "Everything except Basic Maths"
- "Only slow and failed"
- "Timed mixed: 3 problems from any finished topic"

### 9.7 The tracker (works today, before any tool exists)
A plain file `revision-log.csv` in your DSA repo, one row per problem:

```
id,title,step,topic,difficulty,platform,link,file_path,first_solved,last_attempt,attempts,last_result,clean_streak,next_due,status
1,Two Sum,Arrays,hashing,Easy,LeetCode,https://...,arrays/TwoSum.java,2026-11-12,2026-11-12,1,clean,0,2026-11-14,learning
```

`status` is one of: `learning`, `review`, `retired`. Until the tool exists, open it in a spreadsheet and filter `next_due <= today`.

---

## 10. The revision tool (a Git Guild build-along)

**Why build it:** it's useful every day, and it makes you practise exactly what you're weakest at: Java collections, file reading, and CSV handling. It also becomes lessons for Git Guild.

| Version | What | When | Hour cap |
|---|---|---|---|
| **R0** | The CSV tracker and a spreadsheet filter | Now | 30 min |
| **R1** | A Java **console** program. Commands: `pick` (weighted random from the allowed pool), `due` (what's due today), `done <id> clean\|slow\|failed` (updates the CSV and schedule), plus a `config.json` with include/exclude folder patterns | Sat Nov 14 – Sun Nov 22, in the org blocks (9:00–10:30) | 4 hours total |
| **R2** | A Spring Boot REST API on top of the same logic, with a database. Decide after Project 1 (Jan 31) whether it's worth the hours | Optional, Feb 2027 or later | — |
| **R3** | A web UI (heatmap, stats, include/exclude checkboxes) | Optional. Built by a Git Guild contributor, or generated with AI and labeled honestly as such. You own the backend | — |

**Core logic (R1):**
1. Read `revision-log.csv` into a `List` of problem objects.
2. Apply the include/exclude patterns from `config.json`.
3. For `due`: keep those with `next_due <= today`.
4. For `pick`: compute each weight (Section 9.5) and choose by weighted random.
5. For `done`: update `attempts`, `last_result`, `clean_streak`, `next_due`, and rewrite the file.

**Guard rails:** R1 stops at 4 hours even if it isn't "perfect." The tool is not the goal. Solving problems is. R2 and R3 are optional, and they never take hours from DSA or Spring Boot.

---

## 11. What the sheet gives you, and when

The sheet is the authority on order, so check it. As of Aug 2026 it runs roughly: basics → sorting → arrays → binary search → strings → linked list → recursion → bit manipulation → stack/queue → sliding window and two pointers → heaps → greedy → binary trees → BST → graphs → DP → tries → advanced strings.

| When | Where you'll realistically be | Roadmap total |
|---|---|---|
| Nov 10 – Jan 31, 2027 | Gaps closed, Sorting, early Arrays | ≥ 105 |
| Feb – May 2027 | Arrays, Binary Search, Strings, Linked List | ≥ 170 |
| Jun – Jul 2027 | Recursion (pattern-wise), Bit Manipulation, Stack/Queue | ≥ 200 |
| **Aug 2027 (the switch)** | **If the sheet hasn't reached them, cover Trees, Graphs, DP, Heaps and Greedy with the NeetCode 150 categories** and the sheet's matching steps. Easy and medium first. Hards only in Trees, Graphs and DP, and only selected ones | ≥ 225 |
| Oct – Dec 2027 | Timed practice, mocks, finishing those topics | **≥ 250 (the gate)** |
| 2028 | Remaining sheet topics as time allows, company-tagged problems | ≥ 300 stretch |

Your time budget (about 8 hours a week on DSA) allows roughly 5 new problems a week. The roadmap's totals use about 3.5 a week so there's room for revision and exam weeks. **The totals are floors. If you're ahead, don't slow down.**

---

## 12. Weekly and monthly checklists

**Weekly (Sunday, 10 minutes):**
- New problems this week: __ · clean re-solves: __ · slow/failed: __
- What's overdue in the tracker?
- Which topic is weakest?
- One change for next week (only one).

**Monthly:**
- 5 random retired problems re-tested.
- Is the sheet's order still where you actually are?
- Are you on the roadmap total? If behind two months running, tell Claude and we change the target, not the effort.

---

## 13. Mistakes to avoid (from your own history)

- **Skipping the basics** and jumping to the next part. That's why the 15 gap problems exist.
- **Watching without coding.** "I understand when I read it" doesn't count.
- **Copying solutions** or letting AI write them. If it isn't yours, it's not revision-ready.
- **Counting problems instead of owning them.** 100 owned problems beat 300 half-remembered ones.
- **Chasing the heatmap.** A green square for a copied solution is worth nothing.
- **Letting a game weekend swallow the revision queue.** The queue doesn't vanish, it just gets longer. A floor day still includes one revision.
