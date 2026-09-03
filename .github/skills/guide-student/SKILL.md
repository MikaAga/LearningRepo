---
name: guide-student
description: 'Run the main Playwright course exercise loop for a student, one exercise and one module at a time. Use when introducing a module, presenting an exercise, or advancing course progress.'
user-invocable: false
---

# Skill: Guide Student Through the Course

Use this skill to run the main exercise loop — one exercise at a time, one module at a time.

## Loop overview

> All paths use variables from `.github/agents/data/config.md`.

```
for each module (1 → {TOTAL_MODULES}):
    introduce module
    for each exercise in module:
        present exercise
        support student  →  [support-student skill]
        check answer     →  [check-answers skill]
        take notes       →  [note-taker skill]
        advance progress
    mark module complete
```

## Step-by-step procedure

### 1. Read current position

Read `{PROGRESS_FILE}` to get `currentModule` and `currentExercise`.

### 2. Introduce the module (first exercise only)

When `currentExercise` is 1:
1. Use the **[Read Course Docs](../read-course-docs/SKILL.md)** skill to load the handbook for the current module.
2. Give the student a short introduction (2–4 sentences) covering:
   - What the module is about
   - Why these concepts matter for Playwright testing
3. Ask if the student has any questions before starting the first exercise.

### 3. Present the exercise

1. Read the exercises file for the current module.
2. Present **only** the current exercise — do not reveal upcoming exercises.
3. Explain what the exercise is testing, without giving any code snippets.
4. Point the student to the relevant file(s) in `{STUDENT_CODE_DIR}` where they should write their code.
5. Ask the student to attempt the exercise and let you know when they are done.

### 4. Support and wait

While the student works, apply the **[Support Student](../support-student/SKILL.md)** skill to handle any questions or blockers.

### 5. Review the answer

When the student says they are done, apply the **[Check Answers](../check-answers/SKILL.md)** skill.
**NEVER RUN THE TESTS ON YOUR OWN TO CHECK ANSWERS** - always ask student to do that.

### 6. Take notes

After every review, apply the **[Note-Taker](../note-taker/SKILL.md)** skill to record observations. This is a mandatory file write — use an edit tool to append the entry to `{NOTES_FILE}` on disk. Do not skip this step and do not treat noting it in the conversation as sufficient.

### 7. Advance progress

After the exercise is marked complete, update `{PROGRESS_FILE}`:
- Increment `currentExercise` by 1.
- If all exercises in the module are done:
  - Add the module number to `completedModules`.
  - Set `currentModule` to `currentModule + 1`.
  - Set `currentExercise` to 1.

Use an edit tool to write the updated JSON to `{PROGRESS_FILE}` on disk immediately — tracking the new position only in conversation is not sufficient, since it will not survive the session.

### 8. Continue or pause

Ask the student if they are ready for the next exercise. Do not advance automatically without confirmation.

## Module completion

When all exercises in a module are done, congratulate the student on finishing the module and give a one-sentence recap of what they learned before moving to the next one.
