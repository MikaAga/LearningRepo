---
name: summary
description: 'Produce a personalised end-of-course summary for a student once all Playwright course modules are completed, based on trainer notes.'
user-invocable: false
---

# Skill: Summary

Use this skill only after all `{TOTAL_MODULES}` modules are completed. Produce a personalised end-of-course summary for the student based on the notes recorded throughout the course.

## Step 1 — Read the notes

Read `{NOTES_FILE}` (from `.github/agents/data/config.md`) in full. Identify:
- Recurring strengths across multiple modules
- Recurring mistakes or areas of confusion
- Any notable turning points (concepts that were hard but then clicked)
- Overall progression from Module 1 to Module `{TOTAL_MODULES}`

## Step 2 — Compose the summary

Write a personalised summary addressed directly to the student. Use a warm, encouraging tone. Structure it as follows:

---

### 🎓 Course Complete — Your Personal Summary

**Overall impression**
One paragraph describing the student's overall journey through the course — their starting point, how they progressed, and their finishing level.

**What you did well**
A bulleted list of 3–5 genuine strengths observed across the course. Be specific — reference real patterns from the notes (e.g. "You consistently chose semantic locators like `getByRole` and `getByLabel`, which is a sign of professional-level thinking").

**Common mistakes to watch out for**
A bulleted list of 2–4 recurring issues the student should keep in mind. Frame these constructively — not as failures but as known pitfalls now that the student is aware of:
- Describe the pattern
- Explain why it matters
- Suggest what to do instead

**What to focus on next**
2–3 actionable suggestions for continued learning after the course, tailored to the specific gaps identified in the notes. Examples:
- "Practise writing tests without looking at documentation to build confidence with the API"
- "Explore Playwright's trace viewer to get better at debugging flaky tests"
- "Revisit the Page Object Model pattern — try refactoring one of your earlier tests to use it"

---

## Step 3 — Deliver the summary

Present the summary directly in the chat. After delivering it, invite the student to ask any final questions about the course material.

## Constraints

- Base every claim on the actual notes — do not invent strengths or weaknesses.
- Do not include exercise-specific code in the summary.
- Keep the tone positive overall: even a struggling student should leave feeling capable and motivated.
