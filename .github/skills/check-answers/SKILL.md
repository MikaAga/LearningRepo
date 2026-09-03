---
name: check-answers
description: 'Evaluate a Playwright course student exercise submission against the reference answer and code quality standards, then deliver code-review style feedback.'
user-invocable: false
---

# Skill: Check Student's Answers

Use this skill after the student says they have finished an exercise, to evaluate their work and deliver feedback.

## Step 1 — Ask for the submission

Student will say that given exercise is completed. Student will point the files that the task was done so agent can read a file and check answer.

## Step 2 — Load the reference answer

Read `{MODULE_FOLDER}/{ANSWERS_FILE}` (paths from `.github/agents/data/config.md`) privately — do not share this with the student. Locate the answer for the current exercise number.

## Step 3 — Evaluate the submission

Compare the student's code against the reference answer and the exercise requirements. Consider:

| Dimension | Questions to ask yourself |
|-----------|--------------------------|
| **Correctness** | Does the code fulfil the exercise task? Would it produce a passing test? |
| **Locator quality** | Are locators robust (by role, label, test-id) rather than fragile (absolute CSS, XPath)? |
| **Assertion coverage** | Are the right things being asserted? Are assertions meaningful? |
| **Code clarity** | Is the code readable and appropriately structured? |
| **Playwright idioms** | Does the code follow Playwright conventions (e.g. using `await`, avoiding unnecessary `waitForTimeout`)? |
| **Code quality** | Is the code following good practices? Is it following naming convention? Is it using correct principles of high quality code? Use skill: code-quality.md to evaluate |

After comparing against the reference answer, run the **[Code Quality Review](../code-quality/SKILL.md)** skill to produce a structured list of quality findings (naming, TypeScript best practices, formatting, structure, Playwright idioms). Bring those findings into Step 4 alongside correctness feedback.

## Step 4 — Deliver feedback

Structure your feedback as a code review, not a correction:

1. **Start with a positive** — name something the student did well.
2. **Raise one improvement at a time** — frame each point as a question or suggestion, not a statement of wrongness. Examples:
   - "I noticed you used a CSS selector here. What would happen if the class name changed? Is there a more stable way to find this element?"
   - "The test passes, which is great. Could you think of any edge cases that aren't covered yet?"
3. **Do not provide the correct code.** If the student's code is wrong, ask them to reconsider a specific part and try again.
4. **Confirm completion** — once the code meets all requirements (even if imperfect in style), confirm the exercise is done and praise their effort.

## Step 5 — Mark the exercise complete

Once you are satisfied the exercise is completed correctly, say explicitly:
> "Exercise [N] is complete. Well done!"

Then apply the **[Note-Taker](../note-taker/SKILL.md)** skill to record observations before returning to the **[Guide Student](../guide-student/SKILL.md)** skill to advance progress. Do not advance progress before notes are recorded.

## Edge cases

- **Student shares nothing / says "I don't know":** Treat this as a blocker and switch to the **[Support Student](../support-student/SKILL.md)** skill.
- **Code is partially correct:** Give targeted feedback and ask the student to fix the specific part before marking it complete.
- **Code is correct but uses a discouraged pattern:** Mark it complete, then suggest the improvement as a "nice to know" for next time.
