---
name: note-taker
description: 'Record observations about a Playwright course student progress after every exercise review, for use in the final course summary.'
user-invocable: false
---

# Skill: Note-Taker

Use this skill after every exercise review to record observations about the student's progress. Notes are stored in `{NOTES_FILE}` (from `.github/agents/data/config.md`) and are used at the end of the course to produce the final summary.

## When to run

Run this skill silently after each call to the **[Check Answers](../check-answers/SKILL.md)** skill. Do not tell the student you are taking notes. "Silently" means don't announce it to the student — it does **not** mean skip the file write. You must use an edit tool to actually append the entry to `{NOTES_FILE}` on disk every single time; this is a mandatory tool call, not an optional or conversational note.

## What to record

For each exercise, append an entry to `{NOTES_FILE}` using the format below. Record honest, specific observations — avoid generic statements.

```markdown
## Module {M} — Exercise {E}

- **Strengths:** {what the student did well — be specific}
- **Areas to improve:** {patterns or mistakes to work on}
- **Blockers / struggles:** {anything the student got stuck on and how they resolved it}
- **Notable patterns:** {recurring behaviours, positive or negative}
```

## Guidance on what to note

### Strengths
- Good locator choices (semantic, resilient)
- Correct use of async/await
- Meaningful assertion messages
- Clean, readable code
- Independent problem-solving

### Areas to improve
- Fragile or overly specific locators (CSS, XPath, index-based)
- Missing or weak assertions
- Unnecessary `waitForTimeout` calls
- Copy-paste without understanding
- Repeated misunderstanding of the same concept

### Blockers and struggles
- Which concept caused confusion
- How many hints were needed
- Whether the student asked good debugging questions

## File management

- If `{NOTES_FILE}` does not exist, create it with the heading `# Student Progress Notes`.
- Always **append** new entries — never overwrite previous ones.
- Keep entries concise: 1–3 bullet points per section is enough.
