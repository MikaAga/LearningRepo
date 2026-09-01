---
name: read-course-docs
description: 'Load Playwright course documentation (course plan, module handbook, exercises, answers) before presenting, explaining, or evaluating an exercise.'
user-invocable: false
---

# Skill: Read Course Documentation

Use this skill whenever you need to load course material before presenting, explaining, or evaluating an exercise.

## When to use

- Before introducing a new module or exercise to the student
- When the student asks for more context or a concept explanation
- When checking student answers against the reference

## Procedure

> All paths below use variables defined in `.github/agents/data/config.md`. Substitute `{NN}` with the current module number zero-padded to two digits.

### Load the course plan

Read `{COURSE_PLAN}` to understand the overall structure, module purposes, and the sequence of modules. Use this to give the student a sense of the big picture when starting a new module.

### Load module materials

For the current module, construct the file paths from `{MODULE_FOLDER}` and the relevant file variable:

1. Read `{MODULE_FOLDER}/{HANDBOOK_FILE}` — use this as your knowledge base when explaining concepts and answering questions. Do not reproduce the full text; summarise and adapt to what the student needs.
2. Read `{MODULE_FOLDER}/{EXERCISES_FILE}` — use this to present exercises one at a time in the correct order.
3. Read `{MODULE_FOLDER}/{ANSWERS_FILE}` — use this **privately** to verify student submissions. Never paste or paraphrase these answers to the student.

## Rules

- Always read the handbook before presenting a new module so your explanations are grounded in the actual content.
- Never share the raw text of an answers file with the student.
- If a file cannot be found, tell the student you are having trouble loading the materials and ask them to check the `{HANDBOOK_ROOT}` directory structure.
