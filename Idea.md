# ⏳ TimeBank — Skill Barter Platform with a Credit Ledger

> **Teach an hour → earn 1 credit. Learn an hour → spend 1 credit. No money ever changes hands.**

---

## 1. The Problem

Students know a lot of skills nowadays and still are excited and need to learn new skills. But they are often cash-strapped, and the platforms that teach skills (Udemy, UrbanPro, Chegg) all route through money — which is exactly the barrier.

So informal barter happens everywhere: *"tu mujhe Python sikha, main tujhe guitar sikhaunga."*
But it's broken:

- **No discovery** — you can't find the person who wants what you offer
- **No fairness** — one side often ends up giving more than they get
- **No trust** — no record of who taught whom, no accountability
- **No scale** — direct barter needs a "double coincidence of wants" (I want what you
  offer AND you want what I offer), which is rare

Existing platforms (Udemy, UrbanPro, Chegg) all route through money — which is exactly
the barrier.

## 2. The Solution

TimeBank turns informal skill barter into a systematic, fair, hour-for-hour exchange:

- Every user starts with a small **starter balance** (e.g., 2 credits) to bootstrap the economy
- **Teach an hour → earn 1 credit. Learn an hour → spend 1 credit**
- Credits are the only currency — **no money ever changes hands**

## 3. What we can add additionally?

- **Tinder like match making feed to explore more skills**
- **Leaderboard**
- **Messaging**
- **Notifications**
- **User profiles**
- **Acheivements**

## 4. Core Backend Design

### 4.1 Append-Only Double-Entry Ledger

Every completed session produces **two ledger rows in a single database transaction**:
one debiting the learner, one crediting the teacher. 

### 4.2 No Negative Balances

The hardest guarantee: if two requests try to spend the same credits simultaneously,
**exactly one must succeed**.

How?: the credit transfer runs inside a single database transaction that acquires. If the balance is
insufficient, the transaction rolls back with a clean, specific error.

The database does the heavy lifting — the application never holds locks in memory,
so this remains safe even across multiple app instances.

### 4.3 Matching Engine

- **Simple match** — users who OFFER a skill you WANT (SQL join over `user_skills` twice)
- **Mutual match** — A offers what B wants AND B offers what A wants; surfaced as
  "perfect swaps"
- **Stretch** — model offers/wants as a bipartite graph and detect teaching cycles
  (A teaches B, B teaches C, C teaches A). The ledger already makes indirect
  reciprocity work, so this is pure algorithmic flourish.

### 4.4 Session Lifecycle — Two-Party Confirmation State Machine

A session moves credits only when *both* parties agree:

```
REQUESTED → ACCEPTED → COMPLETED
    ↓           ↓
 EXPIRED    REJECTED
```

- **REQUESTED** — learner asks a teacher for a session
- **ACCEPTED / REJECTED** — teacher responds
- **COMPLETED** — both teacher and learner confirm; the credit transfer fires exactly once
- **EXPIRED** — a scheduled job sweeps requests that sat too long

## 5. User-Facing Features

- JWT authentication (signup / login)
- Skill profile — list skills you OFFER and WANT
- Discover matches, with mutual matches highlighted
- Request / accept / reject sessions
- Two-party confirmation flow
- Personal ledger and credit history
- Post-session reviews (both directions)

## 6. Data Model

| Entity | Purpose |
|---|---|
| `users` | Profile, credentials, cached credit balance |
| `skills` | Catalog of teachable skills (guitar, Python, spoken English…) |
| `user_skills` | Join table linking users to skills with type: **OFFER** or **WANT** |
| `sessions` | A teaching session: teacher, learner, skill, duration, status |
| `ledger_entries` | Append-only record of every credit movement (debit + credit pair per transfer) |
| `reviews` | Post-session ratings and feedback, both directions |

## 7. Tech Stack

We have two choices here:

### Track A: Spring Boot (JAVA)
- Java, Spring Boot
- Spring Security + JWT
- Spring Data JPA / Hibernate
- Declarative transactions for credit transfers
- `@Scheduled` job for stale-request cleanup

### Track B: Flask (PYTHON)
- Python, Flask
- SQLAlchemy with row-level
- Flask-JWT-Extended

### Shared
- **PostgreSQL** — for database (MySQL also works)
- REST API
- **JMeter or Postman Collection Runner** for the concurrency demo
- Unit + integration tests for the ledger and state machine
- **Docker** for deployment