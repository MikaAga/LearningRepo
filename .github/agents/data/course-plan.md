# Playwright for Beginners — Course Plan

## Overview

This course is designed for beginners who want to learn automated testing using Playwright. It covers both UI and API testing, progressing from foundational concepts to practical configuration and CI/CD integration. Each module consists of a handbook, coding exercises, and answer files.

---

## Module 1: Introduction to Testing & Playwright

**Purpose:** Introduce the student to the concept of automated testing and Playwright as a tool. Set up the development environment and run the first test.

### Topics
- What is end-to-end testing and why it matters
- Overview of Playwright: features, browser support, language support
- Setting up the environment (Node.js, VS Code, Playwright installation)
- Project structure and first test run

### Deliverables
- `module-01-handbook.md`
- `module-01-exercises.md`
- `module-01-answers.md`

---

## Module 2: Core Playwright Concepts

**Purpose:** Build a solid understanding of the fundamental Playwright APIs that are used in every test — browsers, locators, actions, and assertions.

### Topics
- Browsers, contexts, and pages
- Locators: finding elements (by role, text, CSS, test ID)
- Actions: click, fill, select, hover, keyboard
- Assertions with `expect`

### Deliverables
- `module-02-handbook.md`
- `module-02-exercises.md`
- `module-02-answers.md`

---

## Module 3: Writing Your First UI Tests

**Purpose:** Apply core concepts to write real UI tests. Introduce the Page Object Model pattern and techniques for dealing with dynamic content.

### Topics
- Page Object Model (POM) pattern
- Writing tests for a real web page (navigation, forms, lists)
- Handling dynamic content and waiting strategies

### Deliverables
- `module-03-handbook.md`
- `module-03-exercises.md`
- `module-03-answers.md`

---

## Module 4: API Testing with Playwright

**Purpose:** Teach students how to test APIs directly using Playwright's `request` context, and how to combine API and UI testing for more robust test scenarios.

### Topics
- Introduction to API testing with `request` context
- Making GET, POST, PUT, DELETE requests
- Asserting API responses (status codes, body, headers)
- Combining UI and API testing (e.g., seed data via API, verify in UI)

### Deliverables
- `module-04-handbook.md`
- `module-04-exercises.md`
- `module-04-answers.md`

---

## Module 5: Test Organisation

**Purpose:** Teach students how to structure and manage their test suites effectively using Playwright's built-in organisational features.

### Topics
- Fixtures and test hooks (`beforeEach`, `afterAll`)
- Grouping tests into spec files and folders
- Tagging tests and filtering by tag or title
- Using `test.describe` to structure specs

### Deliverables
- `module-05-handbook.md`
- `module-05-exercises.md`
- `module-05-answers.md`

---

## Module 6: Framework Configuration

**Purpose:** Give students a thorough understanding of the Playwright configuration file and how to tailor the framework to different project needs.

### Topics
- Playwright config file (`playwright.config.ts`) overview
- Running tests on multiple browsers (Chromium, Firefox, WebKit)
- Configuring screenshots, videos, and traces
- HTML and other built-in reporters
- Parallel execution and worker configuration

### Deliverables
- `module-06-handbook.md`
- `module-06-exercises.md`
- `module-06-answers.md`

---

## Module 7: CI/CD with GitHub Actions *(Final module)*

**Purpose:** Show students how to integrate Playwright tests into a CI/CD pipeline using GitHub Actions, including environment configuration and report publishing.

### Topics
- Running Playwright tests in a GitHub Actions workflow
- Installing dependencies and browsers in CI
- Passing environment variables to configure tests (base URL, credentials, etc.)
- Uploading test reports as CI artifacts
- Handling flaky tests and retries in CI

### Deliverables
- `module-07-handbook.md`
- `module-07-exercises.md`
- `module-07-answers.md`

### Trainer note — end of course
Module 7 is the last module of the course. After the student completes it, the trainer should:
1. Deliver a summary of the full course — key concepts covered, how each module built on the previous one, and what the student can explore next.
2. Recommend that the student attempts **Module 8** independently in their own time as a consolidation challenge.
3. Make clear that Module 8 is optional and self-paced, but that the trainer is available to support the student if they choose to start it.

---

## Module 8: Putting It All Together *(Optional post-course tasks)*

**Purpose:** Give students who have completed the course a set of consolidation exercises that combine all the skills learned across Modules 1–7. These tasks are not part of the structured course delivery and are intended to be completed independently after the course ends.

### Topics
- Writing pure UI tests for the full Test Application (users and projects)
- Writing hybrid tests (API setup + UI verification)
- Writing end-to-end tests that cover complete user journeys
- Cross-feature scenarios combining users and projects

### Deliverables
- `module-08-handbook.md`
- `module-08-exercises.md`
- `module-08-answers.md`

### Trainer note
This module is **not delivered during the course**. After completing Module 7 and the course summary, the trainer should recommend these tasks to the student and confirm that support is available if the student chooses to work through them. The trainer does not need to schedule dedicated sessions for Module 8 unless the student requests it.

---

## Content Structure per Module

Every module produces three files:

### Handbook (`module-XX-handbook.md`)
- Theory explaining the concepts covered in the module
- Code examples illustrating each concept
- Step-by-step walkthroughs where applicable

### Exercises (`module-XX-exercises.md`)
- Minimum 5 coding exercises per module
- Each exercise targets a different aspect of the module topic
- Exercises do not repeat tasks covered in previous exercises within the same module

### Answers (`module-XX-answers.md`)
- Expected code answer for each exercise
- Explanation of why the solution works and what it demonstrates
