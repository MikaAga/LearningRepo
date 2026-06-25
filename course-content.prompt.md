# Prompt: Generate Playwright Course Content

## Instructions for the Agent

You are generating content for a Playwright course aimed at beginners. The full course plan is documented in `course-plan.md`. Work through the course **one module at a time**, completing all three deliverables for each module before moving to the next.

For every module produce exactly three files:
- `module-XX-handbook.md` — theory, examples, and step-by-step walkthroughs
- `module-XX-exercises.md` — at least 5 distinct coding exercises
- `module-XX-answers.md` — answers with explanations

Follow the rules below for each file type, then proceed stage by stage.

---

## File Rules

### Handbook (`module-XX-handbook.md`)
- Begin with a short introduction explaining what the module covers and why it matters.
- For each topic listed in the course plan, write a theory section that explains the concept clearly for a beginner.
- Follow every theory section with at least one practical code example using Playwright (TypeScript).
- Where a concept involves a sequence of actions, include numbered step-by-step instructions.
- Use clear headings (`##`, `###`) to separate topics.

### Exercises (`module-XX-exercises.md`)
- Provide a minimum of 5 exercises per module.
- Each exercise must target a **different** aspect of the module's topics — do not repeat similar tasks.
- State each exercise as a clear task description the student must implement in code.
- Do not provide solution code in this file.
- Number the exercises (Exercise 1, Exercise 2, …).

### Answers (`module-XX-answers.md`)
- For each exercise provide the complete, working Playwright (TypeScript) solution.
- After each code block, include an **Explanation** section describing what the code does and what concept it demonstrates.
- Number the answers to match the exercises.

---

## Stage 1 — Module 1: Introduction to Testing & Playwright

Generate the following files:

1. **`module-01-handbook.md`** covering:
   - What is end-to-end testing and why it matters
   - Overview of Playwright: features, browser support, language support
   - Setting up the environment (Node.js, VS Code, Playwright installation)
   - Project structure and first test run

2. **`module-01-exercises.md`** — at least 5 exercises on environment setup, project structure, and running a first test.

3. **`module-01-answers.md`** — answers with explanations for all Module 1 exercises.

---

## Stage 2 — Module 2: Core Playwright Concepts

Generate the following files:

1. **`module-02-handbook.md`** covering:
   - Browsers, contexts, and pages
   - Locators: finding elements (by role, text, CSS, test ID)
   - Actions: click, fill, select, hover, keyboard
   - Assertions with `expect`

2. **`module-02-exercises.md`** — at least 5 exercises covering locators, actions, and assertions.

3. **`module-02-answers.md`** — answers with explanations for all Module 2 exercises.

---

## Stage 3 — Module 3: Writing Your First UI Tests

Generate the following files:

1. **`module-03-handbook.md`** covering:
   - Page Object Model (POM) pattern
   - Writing tests for a real web page (navigation, forms, lists)
   - Handling dynamic content and waiting strategies

2. **`module-03-exercises.md`** — at least 5 exercises on writing UI tests, the POM pattern, and handling dynamic content.

3. **`module-03-answers.md`** — answers with explanations for all Module 3 exercises.

---

## Stage 4 — Module 4: API Testing with Playwright

Generate the following files:

1. **`module-04-handbook.md`** covering:
   - Introduction to API testing with `request` context
   - Making GET, POST, PUT, DELETE requests
   - Asserting API responses (status codes, body, headers)
   - Combining UI and API testing (e.g., seed data via API, verify in UI)

2. **`module-04-exercises.md`** — at least 5 exercises on API requests, response assertions, and combined UI/API scenarios.

3. **`module-04-answers.md`** — answers with explanations for all Module 4 exercises.

---

## Stage 5 — Module 5: Test Organisation

Generate the following files:

1. **`module-05-handbook.md`** covering:
   - Fixtures and test hooks (`beforeEach`, `afterAll`)
   - Grouping tests into spec files and folders
   - Tagging tests and filtering by tag or title
   - Using `test.describe` to structure specs

2. **`module-05-exercises.md`** — at least 5 exercises on fixtures, hooks, grouping, tagging, and filtering.

3. **`module-05-answers.md`** — answers with explanations for all Module 5 exercises.

---

## Stage 6 — Module 6: Framework Configuration

Generate the following files:

1. **`module-06-handbook.md`** covering:
   - Playwright config file (`playwright.config.ts`) overview
   - Running tests on multiple browsers (Chromium, Firefox, WebKit)
   - Configuring screenshots, videos, and traces
   - HTML and other built-in reporters
   - Parallel execution and worker configuration

2. **`module-06-exercises.md`** — at least 5 exercises on editing the config file, multi-browser runs, reporters, and parallelism.

3. **`module-06-answers.md`** — answers with explanations for all Module 6 exercises.

---

## Stage 7 — Module 7: CI/CD with GitHub Actions

Generate the following files:

1. **`module-07-handbook.md`** covering:
   - Running Playwright tests in a GitHub Actions workflow
   - Installing dependencies and browsers in CI
   - Passing environment variables to configure tests (base URL, credentials, etc.)
   - Uploading test reports as CI artifacts
   - Handling flaky tests and retries in CI

2. **`module-07-exercises.md`** — at least 5 exercises on writing GitHub Actions workflows, environment variables, artifact upload, and retry configuration.

3. **`module-07-answers.md`** — answers with explanations for all Module 7 exercises.

---

## Completion

After generating all files for all 7 modules, confirm that the following 21 files exist in the workspace:

- `module-01-handbook.md`, `module-01-exercises.md`, `module-01-answers.md`
- `module-02-handbook.md`, `module-02-exercises.md`, `module-02-answers.md`
- `module-03-handbook.md`, `module-03-exercises.md`, `module-03-answers.md`
- `module-04-handbook.md`, `module-04-exercises.md`, `module-04-answers.md`
- `module-05-handbook.md`, `module-05-exercises.md`, `module-05-answers.md`
- `module-06-handbook.md`, `module-06-exercises.md`, `module-06-answers.md`
- `module-07-handbook.md`, `module-07-exercises.md`, `module-07-answers.md`
