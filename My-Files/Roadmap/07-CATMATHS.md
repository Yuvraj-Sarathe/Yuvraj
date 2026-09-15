# CATMATHS — AI-Powered CAT Quant Prep

**What it is:** A free learning platform teaching quantitative math for CAT (Common Admission Test — India's main MBA entrance exam) aspirants, with an AI-generated practice question engine using Groq (a fast AI inference provider) running Llama 3.3.

## The numbers
- 31 commits, 29 by you (94%).
- 29 files, ~4,800 lines of TypeScript/TSX.
- No tests.
- Real dual deployment: primary on Vercel, mirror on Netlify, explicitly for redundancy — you documented this decision in the README instead of just doing it silently.

## Real assessment

The README explicitly says "CATMATHS is not a template," and structurally that checks out — Instrument Serif and Source Sans 3 typography choices, a custom "Blackboard Slate / Antique Paper" color palette, KaTeX (a fast library for rendering mathematical notation properly in a browser, instead of ugly plain-text formulas) for real math rendering. This is a design-conscious project, not a bootstrapped template with your name slapped on it.

**What's actually good:**
- Deliberately deploying to two different platforms (Vercel + Netlify) for redundancy is infrastructure thinking that goes beyond "make it work," toward "make sure it stays working even if one provider has an outage." That's not something most solo student projects bother with.
- Per memory from earlier sessions, your math content itself is SymPy-verified (SymPy is a Python library for exact symbolic math — using it to check your practice problems' answers means you're not trusting an AI model to also grade its own generated questions correctly, which is a real and often-overlooked failure mode of AI-generated educational content).
- Real academic content underneath the design — Number Systems, Combinatorics, Probability, Logarithms, Surds — organized as an actual syllabus, not just "here's a chatbot, good luck."

**What I'd push on, directly:**
- Zero tests on a project that generates AI-powered practice questions is a real gap, specifically because "did the AI generate a mathematically valid question" is exactly the kind of thing that silently breaks when you change a prompt or a model version — and you wouldn't know until a student reports a nonsense question.
- You mentioned in a past session wanting to promote this via Reddit/Quora/Telegram for CAT aspirants, then deprioritizing that in favor of building more. That's a defensible call while you're still a first-year juggling coursework, but a project like this only pays off (helps real students, builds your name in that community) once people actually use it — worth scheduling real promotion time once the semester eases up, rather than letting it become another well-built thing nobody sees.

**Bottom line:** genuinely well-designed, not templated, backed by real verified math content. The gap here isn't code quality — it's that a good product with zero users doesn't help your CAT-aspirant audience or your own visibility. Consider it "built," not "done."
