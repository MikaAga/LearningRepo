# Module 1: Introduction to Testing & Playwright

## Introduction

Welcome to the Playwright course! In this first module you will learn what automated testing is, why it matters, and where Playwright fits in. By the end of the module you will have a working Playwright project and will have run your very first test.

---

## 1. What is End-to-End Testing and Why It Matters

### Theory

Software testing can be divided into several layers:

| Layer | What it tests |
|---|---|
| **Unit tests** | Individual functions or classes in isolation |
| **Integration tests** | How two or more units work together |
| **End-to-end (E2E) tests** | The entire application from the user's perspective |

**End-to-end testing** simulates real user behaviour. A test might open a browser, navigate to your site, fill in a login form, click a button, and verify that the correct page is shown — exactly as a human tester would.

**Why does it matter?**

- Catches regressions that unit and integration tests miss.
- Validates complete user journeys (e.g. sign-up → checkout → confirmation).
- Gives confidence before releasing to production.
- Can test both the UI *and* the backend (APIs) in a single tool.

### Key Terms

- **Test runner** — the tool that discovers and executes your tests (Playwright is both a browser automation library *and* a test runner).
- **Assertion** — a check that a condition is true, e.g. the page title equals "Home".
- **Regression** — a bug introduced by a change that broke something that previously worked.

---

## 2. Overview of Playwright

### Theory

[Playwright](https://playwright.dev) is an open-source end-to-end testing framework created by Microsoft. It lets you write tests in **TypeScript**, JavaScript, Python, Java, or C#.

**Key features:**

- **Cross-browser** — runs on Chromium, Firefox, and WebKit (Safari engine) from a single API.
- **Auto-waiting** — Playwright automatically waits for elements to be ready before interacting with them.
- **Parallel execution** — tests can run concurrently across multiple workers.
- **API testing** — built-in HTTP client so you can test REST APIs without a browser.
- **Tracing & screenshots** — capture screenshots, videos, and traces for debugging.
- **Codegen** — record your actions in a browser and generate test code automatically.

### Browser Support

| Browser engine | Covers |
|---|---|
| Chromium | Google Chrome, Microsoft Edge |
| Firefox | Mozilla Firefox |
| WebKit | Apple Safari |

### Language Support

Playwright officially supports TypeScript/JavaScript, Python, Java, and .NET. This course uses **TypeScript**.

---

## 3. Setting Up the Environment

### Prerequisites

- **Node.js** version 18 or later — download from [nodejs.org](https://nodejs.org).
- **VS Code** — download from [code.visualstudio.com](https://code.visualstudio.com).
- The **Playwright Test for VS Code** extension (optional but recommended).

### Step-by-Step: Create a New Playwright Project

1. Open a terminal and create a new folder for your project:

```bash
mkdir playwright-demo
cd playwright-demo
```

2. Initialise a new Playwright project:

```bash
npm init playwright@latest
```

3. Answer the prompts:
   - **Language**: TypeScript
   - **Tests folder**: `tests` (default)
   - **GitHub Actions**: No (we cover this in Module 7)
   - **Install browsers**: Yes

4. Playwright installs its dependencies and downloads browser binaries. This may take a minute.

### What Gets Created

After initialisation your project structure looks like this:

```
playwright-demo/
├── tests/
│   └── example.spec.ts      ← sample test file
├── playwright.config.ts     ← configuration file
├── package.json
└── node_modules/
```

### Example: `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'https://playwright.dev',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

---

## 4. Project Structure and First Test Run

### The Sample Test

Open `tests/example.spec.ts`. It looks like this:

```ts
import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page).toHaveURL(/.*intro/);
});
```

### Key Parts Explained

| Part | Description |
|---|---|
| `import { test, expect }` | Import the test runner and assertion library |
| `test('name', async ({ page }) => {})` | Define a test with a name and async function |
| `page` | A browser tab — the main object you interact with |
| `await page.goto(url)` | Navigate the browser to a URL |
| `expect(page).toHaveTitle(...)` | Assert the page title matches a pattern |

### Running Tests

Run all tests from the terminal:

```bash
npx playwright test
```

Run tests with the interactive UI mode (great for beginners):

```bash
npx playwright test --ui
```

Run a single test file:

```bash
npx playwright test tests/example.spec.ts
```

Show the HTML report after a run:

```bash
npx playwright show-report
```

### Example: Writing Your Own First Test

Create `tests/my-first.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('homepage has correct title', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
});
```

Run it:

```bash
npx playwright test tests/my-first.spec.ts
```

You should see a green pass result in the terminal.

---

## Summary

- End-to-end tests validate complete user flows from the browser perspective.
- Playwright is a cross-browser, cross-language testing framework by Microsoft.
- A new project is created with `npm init playwright@latest`.
- Tests live in `.spec.ts` files and are run with `npx playwright test`.
- The `page` object represents a browser tab and is the central tool you use.
