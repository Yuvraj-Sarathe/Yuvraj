# OpenCode Complete Guide

## Best Free Models for OpenCode

### Model Comparison

| Model | Strengths | Weaknesses | Best For |
|-------|-----------|------------|----------|
| **Nemotron 3 Super** | Strong reasoning, code generation, follows instructions well | Can be slower | Complex coding tasks, planning |
| **Minimax M2.5** | Fast, good context handling, multilingual | Less precise on deep logic | Research, mapping, documentation |
| **Big Pickle** | Good general purpose | Less specialized | General tasks |

### My Recommendation

```
Primary:   Nemotron 3 Super (nvidia/llama-3.1-nemotron-70b-instruct - free via OpenRouter)
Secondary: Minimax M2.5 (fast tasks, research modes)
```

**Other strong free options to connect:**
- `google/gemini-2.0-flash-exp` - Fast, large context, excellent for codebase work
- `deepseek/deepseek-chat` - Excellent code reasoning (free tier)
- `meta-llama/llama-3.3-70b-instruct` - Reliable, strong instructions
- `microsoft/phi-4` - Surprisingly capable, lightweight

---

## Connecting Free Models to OpenCode

```bash
# Via OpenRouter (recommended - access to all free models)
# In your opencode config:

# ~/.config/opencode/config.json
{
  "providers": {
    "openrouter": {
      "apiKey": "your-openrouter-api-key"
    }
  },
  "model": "openrouter/nvidia/llama-3.1-nemotron-70b-instruct"
}
```

```bash
# Or set via environment
export OPENROUTER_API_KEY=your_key_here
```

---

## Mode-by-Mode Guide

---

### 1. BUILD Mode

**Purpose:** Active code generation and implementation

**Best Model:** Nemotron 3 Super or Gemini 2.0 Flash

**How to use it:**
```
# This mode is for writing actual code
# Trigger it when you want OpenCode to:
- Generate new files
- Implement features
- Write functions/classes
- Scaffold projects
```

**Best Practices:**
```markdown
✅ Be specific about language, framework, patterns
✅ Reference existing files in your codebase
✅ State acceptance criteria clearly
✅ Specify what NOT to change

Example prompt:
"Build a REST API endpoint for user authentication using 
Express.js, JWT tokens, and bcrypt. Match the pattern 
in /src/routes/users.js. Do not modify the database schema."
```

---

### 2. PLAN Mode

**Purpose:** Strategic thinking before any code is written

**Best Model:** Nemotron 3 Super (best reasoning)

**How to use it:**
```markdown
# Use PLAN before BUILD always for complex features
# OpenCode will:
- Break down the task into steps
- Identify files that need changing
- Flag potential issues upfront
- Give you a roadmap to approve
```

**Best Practices:**
```markdown
✅ Describe the goal, not the solution
✅ Mention constraints (performance, security, deadlines)
✅ Let the plan finish before jumping to build

Example prompt:
"Plan the implementation of a real-time notification system.
We use React frontend, Node backend, PostgreSQL. 
Users need browser push notifications and in-app alerts.
Max latency 200ms."
```

**Workflow:**
```
PLAN → Review → Approve → BUILD
         ↓
      Modify plan if needed
```

---

### 3. GSD-Codebase-Mapper Mode

**Purpose:** Creates a complete map/understanding of your project structure

**Best Model:** Gemini 2.0 Flash (large context window)

**How to use it:**
```markdown
# Run this FIRST on any new or unfamiliar codebase
# It will:
- Map all files and their relationships
- Identify entry points
- Document dependencies between modules
- Create a reference you can use in other modes
```

**Best Practices:**
```markdown
✅ Run at project start and after major refactors
✅ Point it at specific directories if project is huge
✅ Save the output as a reference file

Example prompt:
"Map this entire codebase. Identify:
- Entry points
- Core modules and their responsibilities  
- Data flow between components
- External dependencies
- Any circular dependencies
Output as a structured reference document."
```

**Output to save:**
```bash
# Ask it to save output like this
"Save the codebase map to /docs/codebase-map.md"
```

---

### 4. GSD-Debugger Mode

**Purpose:** Systematic bug identification and fixing

**Best Model:** Nemotron 3 Super or DeepSeek

**How to use it:**
```markdown
# Use when you have:
- Error messages/stack traces
- Unexpected behavior
- Test failures
- Performance issues
```

**Best Practices:**
```markdown
✅ Always paste the full error message
✅ Describe what you EXPECTED vs what HAPPENED
✅ Mention what you already tried
✅ Include relevant logs

Example prompt:
"Debug this error:
[paste full stack trace]

Expected: User profile saves successfully
Actual: 500 error on POST /api/users/profile

Already tried: Checking database connection (it's fine)
Relevant logs: [paste logs]"
```

**Debugger Workflow:**
```
1. Paste error + context
2. Let it identify root cause
3. Ask it to verify the fix won't break related code
4. Apply fix
5. Run GSD-Verifier to confirm
```

---

### 5. GSD-Executor Mode

**Purpose:** Runs tasks, commands, and automated operations

**Best Model:** Any (this is more action-oriented)

**How to use it:**
```markdown
# Use for:
- Running scripts
- Executing build processes
- Running test suites
- Automating repetitive file operations
```

**Best Practices:**
```markdown
✅ Specify exact commands you want run
✅ Set working directory explicitly
✅ Ask it to report output before proceeding
✅ Use for chained command sequences

Example prompt:
"Execute the following sequence:
1. Run npm install
2. Run the test suite with npm test
3. If tests pass, run npm run build
4. Report results of each step before proceeding to next"
```

---

### 6. GSD-Integration-Checker Mode

**Purpose:** Verifies that different parts of your system work together

**Best Model:** Nemotron 3 Super

**How to use it:**
```markdown
# Use when:
- Adding new APIs/services
- Merging feature branches
- After major refactors
- Before deployment
```

**Best Practices:**
```markdown
✅ Specify which components/services to check
✅ Define what "working together" means for your system
✅ Include API contracts, data schemas
✅ Check authentication flows specifically

Example prompt:
"Check integration between:
- Frontend React app (src/components)
- Backend API (src/routes)  
- Database models (src/models)

Verify:
- API contracts match what frontend expects
- Database queries match model definitions
- Auth tokens flow correctly end-to-end
- Error handling is consistent across layers"
```

---

### 7. GSD-Nyquist-Auditor Mode

**Purpose:** Audits code quality, sampling rates, timing, and signal/data integrity

**Best Model:** Nemotron 3 Super

**How to use it:**
```markdown
# The "Nyquist" reference = checking if you're capturing
# enough data/events to accurately represent reality
# Use for:
- Logging completeness audits
- Event capture verification  
- Data sampling adequacy
- Performance monitoring coverage
- Making sure nothing slips through the cracks
```

**Best Practices:**
```markdown
✅ Define what events/data MUST be captured
✅ Set thresholds for acceptable coverage
✅ Check both happy path and error path logging

Example prompt:
"Audit our logging and monitoring coverage.
We need to capture:
- All user actions (login, purchase, profile change)
- All errors with full context
- Performance metrics on DB queries over 100ms
- All third-party API calls and responses

Identify any gaps where events could occur unlogged."
```

---

### 8. GSD-Phase-Researcher Mode

**Purpose:** Research specific phases of your project or technology choices

**Best Model:** Minimax M2.5 or Gemini 2.0 Flash

**How to use it:**
```markdown
# Use when starting a new phase of development
# and you need to understand your options before deciding
# Examples:
- "What's the best way to handle real-time in our stack?"
- "Research authentication options for our use case"
- "What are the tradeoffs of our database options?"
```

**Best Practices:**
```markdown
✅ Give your specific constraints (stack, scale, budget)
✅ Ask for pros/cons format
✅ Request specific recommendations, not just options
✅ Feed output into GSD-Planner

Example prompt:
"Research state management options for our React app.
Constraints:
- Team of 3 developers
- App has complex async data fetching
- Need offline support eventually
- Current bundle is already 2MB

Compare: Redux Toolkit, Zustand, Jotai, React Query
Give specific recommendation with reasoning."
```

---

### 9. GSD-Plan-Checker Mode

**Purpose:** Reviews and validates a plan before execution

**Best Model:** Nemotron 3 Super

**How to use it:**
```markdown
# Always run this AFTER GSD-Planner and BEFORE BUILD
# It acts as a second set of eyes asking:
- Does this plan make sense?
- What could go wrong?
- Is anything missing?
- Are there better approaches?
```

**Best Practices:**
```markdown
✅ Paste the full plan for review
✅ Ask it to be critical, not just confirmatory
✅ Request specific risk identification
✅ Ask for alternative approaches

Example prompt:
"Review this implementation plan critically:
[paste plan from GSD-Planner]

Check for:
- Logical gaps or missing steps
- Security vulnerabilities in the approach
- Performance bottlenecks
- Dependencies that could block progress
- Simpler alternatives to achieve same goal

Be critical. If the plan has problems, say so clearly."
```

---

### 10. GSD-Planner Mode

**Purpose:** Creates detailed, actionable implementation plans

**Best Model:** Nemotron 3 Super

**How to use it:**
```markdown
# More detailed than PLAN mode
# Creates structured plans with:
- Numbered steps
- File-level specificity  
- Time estimates
- Dependencies between tasks
- Rollback strategies
```

**Best Practices:**
```markdown
✅ Use after GSD-Phase-Researcher has informed your direction
✅ Include your codebase-map context
✅ Ask for tasks small enough to verify individually
✅ Request explicit dependency ordering

Example prompt:
"Create a detailed implementation plan for:
[feature description]

Using context from: [reference codebase-map.md]

Each step should:
- Reference specific files to create/modify
- Be completable in under 2 hours
- Have a clear verification method
- Note any blockers or dependencies

Include rollback strategy if something breaks."
```

---

### 11. GSD-Project-Researcher Mode

**Purpose:** High-level research about the project as a whole

**Best Model:** Gemini 2.0 Flash (large context)

**How to use it:**
```markdown
# Use at project start or when pivoting
# Researches:
- Similar existing solutions
- Technology ecosystem
- Competitive landscape
- Best practices for your project type
- Common pitfalls in similar projects
```

**Best Practices:**
```markdown
✅ Give full project context (what, who, why, constraints)
✅ Ask about failure modes of similar projects
✅ Request technology stack validation
✅ Ask what you haven't thought of yet

Example prompt:
"Research our project comprehensively:
Project: SaaS tool for freelance invoice management
Users: Freelancers, 1-50 clients each
Scale target: 10k users year 1
Stack planned: React, Node, PostgreSQL, Stripe

Research:
- Existing competitors and their approaches
- Common failure points in similar SaaS products
- Regulatory/compliance considerations we might miss
- Stack validation for our use case
- Features users of similar tools wish existed"
```

---

### 12. GSD-Research-Synthesizer Mode

**Purpose:** Takes multiple research inputs and creates unified conclusions

**Best Model:** Nemotron 3 Super or Minimax M2.5

**How to use it:**
```markdown
# Use when you have:
- Multiple research outputs to combine
- Conflicting information to reconcile
- Research from different sources to merge
- Multiple team members' findings to unify
```

**Best Practices:**
```markdown
✅ Provide all source material clearly labeled
✅ State what decision you need to make
✅ Ask for explicit recommendation, not just summary
✅ Request confidence levels on conclusions

Example prompt:
"Synthesize these research findings into actionable conclusions:

[Source 1 - Phase Research on databases]
[paste content]

[Source 2 - Project Research findings]  
[paste content]

[Source 3 - Team notes from meetings]
[paste content]

Goal: Decide our data architecture
Output: Single unified recommendation with reasoning.
Flag any contradictions between sources."
```

---

### 13. GSD-Roadmapper Mode

**Purpose:** Creates high-level project roadmaps with phases and milestones

**Best Model:** Minimax M2.5 or Nemotron 3 Super

**How to use it:**
```markdown
# Use for:
- Project kickoff planning
- Sprint planning
- Communicating timeline to stakeholders
- Breaking project into shippable phases
```

**Best Practices:**
```markdown
✅ Include business constraints (deadlines, budget, team size)
✅ Ask for MVP-first thinking
✅ Request phase gates (what must be true to move forward)
✅ Include dependency identification between phases

Example prompt:
"Create a development roadmap for:
[project description]

Constraints:
- Team: 2 developers
- Timeline: 4 months to beta
- Must generate revenue by month 5
- Budget: $X/month infrastructure max

Structure as phases:
- Phase 1: MVP (must have for launch)
- Phase 2: Growth features
- Phase 3: Scale features

Each phase needs: deliverables, timeline, success criteria, go/no-go criteria"
```

---

### 14. GSD-Verifier Mode

**Purpose:** Verifies that implementations match requirements and plans

**Best Model:** Nemotron 3 Super

**How to use it:**
```markdown
# Use AFTER BUILD or any implementation
# Checks:
- Does code match the plan?
- Does it meet the original requirements?
- Are edge cases handled?
- Is it actually complete?
```

**Best Practices:**
```markdown
✅ Always provide original requirements + plan for comparison
✅ Ask it to test edge cases explicitly
✅ Check against security requirements
✅ Verify performance requirements met

Example prompt:
"Verify this implementation against requirements:

Original Requirements:
[paste requirements]

Implementation Plan:
[paste plan]

Code Implemented:
[paste code or reference files]

Verify:
1. All requirements are implemented
2. Edge cases are handled (empty input, null values, max limits)
3. Error handling is complete
4. No security holes introduced
5. Performance requirements can be met

Report: ✅ Pass / ❌ Fail / ⚠️ Partial for each item"
```

---

## Recommended Workflows

### New Feature Workflow
```
GSD-Project-Researcher (if new domain)
        ↓
GSD-Phase-Researcher (technology decisions)
        ↓
GSD-Research-Synthesizer (combine findings)
        ↓
GSD-Codebase-Mapper (understand current state)
        ↓
GSD-Planner (create detailed plan)
        ↓
GSD-Plan-Checker (validate plan)
        ↓
BUILD (implement)
        ↓
GSD-Integration-Checker (verify connections)
        ↓
GSD-Verifier (confirm requirements met)
```

### Bug Fix Workflow
```
GSD-Debugger (identify root cause)
        ↓
PLAN (plan the fix)
        ↓
BUILD (implement fix)
        ↓
GSD-Verifier (confirm fix works)
        ↓
GSD-Integration-Checker (confirm nothing broken)
```

### Project Kickoff Workflow
```
GSD-Project-Researcher
        ↓
GSD-Roadmapper
        ↓
GSD-Phase-Researcher (per phase)
        ↓
GSD-Planner (per feature)
```

---

## Quick Reference Card

```
RESEARCH PHASE:    Project-Researcher → Phase-Researcher → Synthesizer
PLANNING PHASE:    Planner → Plan-Checker → Roadmapper  
UNDERSTANDING:     Codebase-Mapper
BUILDING:          Plan → Build
QUALITY:           Integration-Checker → Nyquist-Auditor → Verifier
FIXING:            Debugger → Build → Verifier
RUNNING:           Executor
```

---

## Pro Tips

```markdown
1. Always run Codebase-Mapper on new projects first
2. Never skip Plan-Checker before major builds  
3. Use Verifier as your "definition of done"
4. Nyquist-Auditor monthly to catch monitoring gaps
5. Keep your codebase-map.md updated as reference context
6. Chain modes: each output becomes next mode's input
7. Nemotron for reasoning-heavy modes, Flash for context-heavy
```