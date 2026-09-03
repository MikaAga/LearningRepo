# Playwright for Beginners — Course Instructions

## Welcome to the Course! 👋

This document provides instructions on how to navigate and use this Playwright training course effectively.

---

## Course Overview

**Playwright for Beginners** is a comprehensive introduction to automated testing using Playwright, a modern testing framework for web applications. This course is designed for developers and QA professionals who are new to automated testing and want to master the fundamentals of end-to-end (E2E) testing.

### What You'll Learn

Throughout this course, you will:

- Understand the fundamentals of automated testing and why it matters
- Learn Playwright's core concepts: browsers, contexts, pages, locators, and actions
- Write real-world UI tests using the Page Object Model (POM) pattern
- Test APIs directly and combine API testing with UI testing
- Organize, structure, and manage test suites effectively
- Configure Playwright for different environments and browsers
- Run tests in Continuous Integration (CI/CD) pipelines
- Apply best practices for maintainable and scalable test automation

### Prerequisites

- Basic TypeScript knowledge
- A code editor (VS Code recommended)
- Node.js installed on your machine
- Docker

#### Installing node

Node can be installed using homebrew:

```brew install node```

Homebrew can be intalled using Kainos Portal.

#### Requesting docker access

Request Docker access via Kainos Helpdesk:

- https://kainoshelp.atlassian.net/servicedesk/customer/portal/41/group/3930/create/6394
- Select new license
- Select Docker
- Set Jakub Raniszewski as approver
- Say in description that it's for Playwright course.
- After creating a request add Jakub Raniszewski to the ticket
- Remind Jakub about approving the request

#### Create a branch dedicated for your training

**Why create a branch?**

It's important to create a dedicated branch for your training exercises to:
- **Protect the master branch** — Keep the main branch clean and stable for reference
- **Avoid conflicts** — Prevent your exercise changes from conflicting with updates to the course material
- **Collaborate safely** — Allow other students or instructors to work on the master branch without your local changes interfering
- **Experiment freely** — You can make mistakes, revert changes, and try different approaches without fear of breaking the shared codebase
- **Easy cleanup** — When you're done with exercises, you can simply delete the branch without leaving behind clutter

**How to create and use a training branch:**

1. **Create a new branch** from the master branch:
   ```bash
   git branch
   git pull
   git checkout -b training/your-name
   ```
   Replace `your-name` with your actual name or identifier (e.g., `training/jakub`, `training/qa-team`).

2. **Work on your exercises** in this branch:
   - All your test files, changes, and experiments go here
   - Make commits as you complete each exercise
   - The master/main branch remains untouched

3. **Push your branch** to keep it backed up (optional but recommended):
   ```bash
   git push -u origin training/your-name
   ```
4. **Commit changes once a while** if needed (for each module/exercise):
   ```bash
   git add .
   git commit -m "finished exercise 1"
   ```
5. **Reset changes to the last commit** if needed:
   ```bash
   git reset --HARD
   ```
   BE CAREFUL, this is going to remove all your ongoing changes

**Good to know:**
- Your training branch is completely independent — changes you make there won't affect the master branch
- When you're ready to explore new modules or if the course material updates, you can always pull the latest changes from main without losing your exercise work
- If you want to keep your exercise work after the course, your branch will remain in your local repository or on GitHub (if pushed)

#### Setting up the Test Application

A test application is included for practicing automated tests throughout the course. It's a web application for managing users and their roles.

> **Note:** The test application repository contains a comprehensive README with all setup and configuration details. The instructions below are a quick-start guide.

**Clone the test application repository:**

First, clone the test application from GitHub:
```
git clone https://github.com/KainosSoftwareLtd/test-application
cd test-application
```

**To set up the test application locally:**

1. Ensure Docker Desktop is installed on your machine (if you haven't already, request Docker access as described above)
2. Navigate to the test application project directory
3. Create a `.env` file in the root directory with the following content (or use these default values):
   ```
   DB_HOST=db
   DB_USER=user
   DB_PASSWORD=password
   DB_NAME=user
   DB_PORT=5432
   ```
4. Run the application using Docker Compose:
   ```
   docker compose up -d --build
   ```
5. The application will start automatically

**To stop the application:**
```
docker compose down
```

**To start the application again after stopping:**
```
docker compose up -d --build
```

**Application Access:**
- Frontend: http://localhost:8081
- Backend API: http://localhost:8080
- Database Admin (Adminer): http://localhost:8085

**Initial Database Setup:**
1. Open Adminer at http://localhost:8085
2. Login with your `.env` credentials (default: user/password)
3. Execute the SQL script from `create-db.sql` to create the necessary database tables
4. The application is now ready to use

**Troubleshooting Test Application Setup:**

If you encounter authentication issues when connecting to the database in Adminer (e.g., password not working despite being correct):

1. Check if your shell configuration files (`.zshrc` or `.bash_profile`) contain environment variable overrides that may be conflicting with Docker Compose
2. If conflicts are found, remove any custom `DB_PASSWORD` or related environment variable definitions from these files
3. Stop the application and remove the Docker images:
   ```
   docker compose down
   docker rmi -f test-application-db test-application-backend test-application-frontend
   ```
4. Rebuild and restart the application:
   ```
   docker compose up -d --build
   ```
5. Try connecting to Adminer again with your `.env` credentials

---

## Course Structure

The course is organized into **8 progressive modules**, each designed to build on the previous one. Every module contains three key components:

### Module Breakdown

Each module in the `Handbook/` directory includes:

| Component | Purpose | File |
|-----------|---------|------|
| **Handbook** | Comprehensive guide with theory, concepts, and examples | `module-XX-handbook.md` |
| **Exercises** | Hands-on coding challenges to practice concepts | `module-XX-exercises.md` |
| **Answers** | Complete solutions and explanations | `module-XX-answers.md` |

### The 8 Modules

#### **Module 1: Introduction to Testing & Playwright**
- What is end-to-end testing and why it matters
- Overview of Playwright: features, browser support, language support
- Setting up the environment (Node.js, VS Code, Playwright installation)
- Running your first test
- **Files:** `Handbook/Module-1/`

#### **Module 2: Core Playwright Concepts**
- Browsers, contexts, and pages
- Locators: finding elements (by role, text, CSS, test ID)
- Actions: click, fill, select, hover, keyboard interactions
- Assertions with `expect()`
- **Files:** `Handbook/Module-2/`

#### **Module 3: Writing Your First UI Tests**
- Page Object Model (POM) pattern for maintainable tests
- Writing tests for real web pages
- Navigation, forms, lists, and dynamic content
- Waiting strategies and handling flakiness
- **Files:** `Handbook/Module-3/`

#### **Module 4: API Testing with Playwright**
- Introduction to API testing with `request` context
- Making GET, POST, PUT, DELETE requests
- Asserting API responses (status codes, body, headers)
- Combining UI and API testing for robust scenarios
- **Files:** `Handbook/Module-4/`

#### **Module 5: Test Organisation**
- Fixtures and test hooks (`beforeEach`, `afterAll`, etc.)
- Grouping tests into spec files and directories
- Tagging tests and filtering by tag or title
- Using `test.describe()` to structure test suites
- **Files:** `Handbook/Module-5/`

#### **Module 6: Framework Configuration**
- Understanding the Playwright config file (`playwright.config.ts`)
- Running tests on multiple browsers (Chromium, Firefox, WebKit)
- Configuring screenshots, videos, and traces
- Setting up test timeouts, retries, and reporters
- **Files:** `Handbook/Module-6/`

#### **Module 7: Advanced Testing Strategies**
- Debugging tests (debugger, inspector, trace viewer)
- Optimizing test performance
- Testing authentication and sessions
- Handling visual regression testing
- **Files:** `Handbook/Module-7/`

#### **Module 8: CI/CD Integration & Best Practices**
- Running Playwright in CI/CD pipelines (GitHub Actions, GitLab CI, etc.)
- Best practices for maintainable test automation
- Reporting, analytics, and test insights
- Scaling and managing large test suites
- **Files:** `Handbook/Module-8/`

---

## How to Use This Course

### 📖 Recommended Learning Path

1. **Read the Handbook** — Start with each module's handbook to understand the concepts and theory.
2. **Complete the Exercises** — Practice what you learned by working through hands-on exercises using the trainer agent.
4. **Experiment** — Modify the code, try different approaches, and build confidence.

### 🤖 Doing Exercises with the Trainer Agent

This repository ships with a custom **trainer** agent that can guide you through the exercises interactively inside VS Code Copilot Chat, instead of (or alongside) working through the Handbook manually.

**How to start:**
1. Open the Copilot Chat view in VS Code.
2. Open the agent picker next to the chat input and select **trainer**.
3. Say hello — the trainer will introduce itself and tell you exactly which module and exercise you're on (it remembers where you left off between sessions).

**What the trainer does for you:**
- Presents one exercise at a time, in order, and explains what it's testing.
- Points you to the file(s) where you should write your code.
- Answers questions and helps you debug — but **never** writes the solution or reveals the answer.
- Reviews your submission like a code review: asks questions and suggests improvements instead of handing you fixes.
- Automatically saves your progress, so you can close VS Code and pick up later exactly where you stopped.
- After the final module, gives you a personalised summary of your strengths, recurring mistakes, and what to focus on next.

**Good to know:**
- Your progress and the trainer's notes about you are stored under `.github/agents/data/`.
- The trainer never shares the contents of the `*-answers.md` files — those are for its own reference only.
- You can always fall back to the self-paced approach below if you'd rather work through the course without the agent.

---

## Tips for Success

✅ **Do:**
- Read examples carefully before attempting exercises
- Run code snippets locally to understand behavior
- Use the Playwright documentation when you get stuck
- Revisit earlier modules if you feel lost
- Write your own test cases as practice

❌ **Don't:**
- Skip the handbooks and jump directly to exercises
- Copy-paste answers without understanding them
- Assume you understand a concept without practicing it
- Move to the next module before mastering the current one
- Ignore errors and warnings in your code

---

## Getting Help

- **Course Documentation:** Check the handbook for the current module.
- **Official Playwright Docs:** Visit https://playwright.dev/
- **Community Support:** Playwright has an active community forum and GitHub discussions.
- **Instructor Support:** Reach out if you're stuck on an exercise (if following with an instructor).

---
