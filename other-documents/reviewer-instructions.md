# Reviewer Instructions — Playwright for Beginners Course

Thank you for taking the time to review this course material. This document gives you everything you need to provide useful, focused feedback.

---

## How to Submit Your Review

The course content is published in a pull request on GitHub:
**https://github.com/KainosSoftwareLtd/jakub-playwright-training/pull/1**

Please leave your feedback as comments on the PR. Note that the diff in the PR shows files as *removed* — this is expected, because the changes are already merged into the `main` branch and the PR reflects that diff direction. Use the file view on `main` or the handbook files directly when reading content.

---

## About the Course

**Playwright for Beginners** is a structured, practical course targeting people with little or no experience in automated testing. It assumes no prior knowledge of Playwright or testing frameworks — only basic familiarity with JavaScript/TypeScript.

The course is designed to be completed with the help of an **AI trainer agent** built into VS Code. The agent reads the student's progress, presents exercises one by one, reviews submitted code, and provides guidance — without ever handing over the answer directly. Reviewers do not need to evaluate the trainer agent itself, only the written course content.

---

## Course Structure

The course is divided into **8 modules**. Modules 1–7 are delivered in sequence during the course. Module 8 is optional and intended for independent practice after the course ends.

| Module | Title | Purpose |
|--------|-------|---------|
| **1** | Introduction to Testing & Playwright | Set up the environment, understand what E2E testing is, and run the first test |
| **2** | Core Playwright Concepts | Learn browsers, contexts, locators, actions, and assertions |
| **3** | Writing Your First UI Tests | Apply core concepts to real UI tests; introduce the Page Object Model |
| **4** | API Testing with Playwright | Test APIs with Playwright's `request` context; combine UI and API testing |
| **5** | Test Organisation | Structure test suites with fixtures, hooks, tags, and `test.describe` |
| **6** | Framework Configuration | Explore `playwright.config.ts`, multi-browser runs, reporters, and parallelism |
| **7** | CI/CD with GitHub Actions | Run tests in a pipeline, upload reports, handle retries and environment variables |
| **8** *(Optional)* | Putting It All Together | Consolidation exercises combining all skills from Modules 1–7 |

Each module contains three files:

- **`module-XX-handbook.md`** — Theory, code examples, and walkthroughs
- **`module-XX-exercises.md`** — Coding exercises (at least 5 per module)
- **`module-XX-answers.md`** — Reference solutions for all exercises

---

## What to Review

For each module, please focus on the following areas:

### Handbooks
- Is the theory accurate and up to date with current Playwright APIs?
- Are the code examples correct, idiomatic, and easy to follow for a beginner?
- Is the explanation clear to someone with no prior testing experience?
- Is the progression logical — does each section build naturally on the previous?

### Exercises
- Are the exercise instructions unambiguous? Could a beginner follow them without additional context?
- Is the difficulty appropriate for the module's position in the course?
- Are there at least 5 exercises per module?
- Do the exercises reinforce the concepts introduced in the handbook?

### Answers
- Are the provided solutions correct?
- Do they reflect good Playwright practices (e.g., using recommended locator strategies)?
- Are there explanatory comments where a beginner might need them?

---

## Tone and Target Audience Reminder

Please keep in mind that **this course targets complete beginners**. When reviewing, ask yourself:

- Would someone who has never written an automated test understand this?
- Is any assumed knowledge left unexplained?
- Is the language encouraging and accessible, without being condescending?

---

## Out of Scope

You do not need to review:

- The trainer agent configuration (`trainer/` folder)
- The `course-plan.md` or other meta files
- CI or repository setup

---

Thank you again for your time. Any feedback — large or small — is appreciated.
