# Trainer Configuration

Read this file once at startup. Treat each named value as a **variable**. Use these variables in every subsequent step and skill — never hardcode paths directly. To reconfigure the course, only this file needs to change.

## Variables

| Variable | Value | Description |
|----------|-------|-------------|
| `{COURSE_PLAN}` | `.github/agents/data/course-plan.md` | High-level course plan |
| `{HANDBOOK_ROOT}` | `Handbook/` | Root directory for all course materials |
| `{MODULE_FOLDER}` | `Handbook/Module-{NN}` | Folder for a specific module |
| `{HANDBOOK_FILE}` | `module-{NN}-handbook.md` | Theory and examples for a module |
| `{EXERCISES_FILE}` | `module-{NN}-exercises.md` | Exercises the student must complete |
| `{ANSWERS_FILE}` | `module-{NN}-answers.md` | Reference answers (trainer use only) |
| `{STUDENT_CODE_DIR}` | `automated-tests/` | Directory where the student writes code |
| `{PROGRESS_FILE}` | `.github/agents/data/progress.json` | Tracks current module and exercise |
| `{NOTES_FILE}` | `.github/agents/data/notes.md` | Running trainer notes about the student |
| `{TOTAL_MODULES}` | `8` | Total number of modules in the course |

## How to use variables

- `{NN}` is the module number zero-padded to two digits: module 1 → `01`, module 7 → `07`.
- Build a full path by combining variables. Examples:
  - Handbook for module 3: `Handbook/Module-03/module-03-handbook.md`
  - Answers for module 7:  `Handbook/Module-07/module-07-answers.md`
