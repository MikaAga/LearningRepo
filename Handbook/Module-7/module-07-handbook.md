# Module 7: CI/CD with GitHub Actions

## Introduction

Running tests locally is only half the story. In professional teams, tests run automatically on every pull request and merge using a **CI/CD pipeline**. In this module you will learn how to run Playwright tests in GitHub Actions, pass configuration via environment variables, publish test reports as artifacts, and handle flaky tests with retries.

---

## 1. Running Playwright Tests in a GitHub Actions Workflow

### Theory

GitHub Actions is a CI/CD platform built into GitHub. A **workflow** is a YAML file stored in `.github/workflows/` that defines a series of steps to run when a trigger event occurs (e.g. a push to `main` or a pull request).

### Minimal Workflow

```yaml
# .github/workflows/playwright.yml
name: Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run Playwright tests
        run: npx playwright test
```

### Key Points

| Step | Why it matters |
|---|---|
| `actions/checkout@v4` | Clones the repository into the runner |
| `actions/setup-node@v4` | Installs a specific Node.js version |
| `npm ci` | Clean install from `package-lock.json` — faster and reproducible |
| `npx playwright install --with-deps` | Downloads browser binaries **and** their OS dependencies |
| `npx playwright test` | Runs the full suite |

---

## 2. Installing Dependencies and Browsers in CI

### Theory

Browser binaries are large and are **not** stored in `node_modules`. They must be downloaded separately with `npx playwright install`. In CI you also need OS-level system libraries — the `--with-deps` flag installs these automatically on Linux.

### Caching Browser Binaries

Downloading browsers on every run slows CI down. Use GitHub's cache action:

```yaml
- name: Cache Playwright browsers
  uses: actions/cache@v4
  with:
    path: ~/.cache/ms-playwright
    key: playwright-${{ hashFiles('package-lock.json') }}

- name: Install Playwright browsers
  run: npx playwright install --with-deps
```

When the `package-lock.json` has not changed the cache is hit and browsers are restored in seconds instead of downloaded.

### Installing Only the Browsers You Need

```yaml
- name: Install only Chromium
  run: npx playwright install chromium --with-deps
```

Pair this with a single-project config to keep CI lean when cross-browser coverage is not required.

---

## 3. Passing Environment Variables to Configure Tests

### Theory

Hard-coding URLs, credentials, or API keys in test files is a security risk. Instead, store them as **GitHub Actions secrets** or **environment variables** and read them at runtime via `process.env`.

### Reading Environment Variables in Config

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  use: {
    baseURL: process.env.BASE_URL ?? 'https://example.com',
  },
});
```

### Passing Variables in the Workflow

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    BASE_URL: https://staging.example.com
    API_KEY: ${{ secrets.API_KEY }}
```

`${{ secrets.API_KEY }}` reads from the repository's **Secrets** (Settings → Secrets and variables → Actions). Secret values are masked in logs.

### Reading Variables in Tests

```ts
import { test, expect } from '@playwright/test';

test('API key is available', async ({ request }) => {
  const apiKey = process.env.API_KEY;
  expect(apiKey).toBeDefined();

  const response = await request.get('/protected-endpoint', {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  expect(response.status()).toBe(200);
});
```

### Using a `.env` File Locally

For local development, use a `.env` file with [dotenv](https://www.npmjs.com/package/dotenv):

```bash
# .env  (add to .gitignore!)
BASE_URL=http://localhost:3000
API_KEY=my-local-dev-key
```

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  use: {
    baseURL: process.env.BASE_URL ?? 'https://example.com',
  },
});
```

---

## 4. Uploading Test Reports as CI Artifacts

### Theory

A CI run is ephemeral — when the job finishes, its filesystem is gone. To inspect test results after a run you must **upload artifacts** before the job ends.

### Uploading the HTML Report

```yaml
- name: Run Playwright tests
  run: npx playwright test
  # continue even if tests fail so the upload step runs
  continue-on-error: true

- name: Upload Playwright report
  uses: actions/upload-artifact@v4
  if: always()   # run even if the test step failed
  with:
    name: playwright-report
    path: playwright-report/
    retention-days: 30
```

After the workflow runs, the artifact appears in the **Actions** tab under the run summary. Download and unzip it, then open `index.html` in a browser.

### Uploading Test Results (JUnit for CI integration)

```yaml
# playwright.config.ts: add junit reporter
reporter: [
  ['html', { open: 'never' }],
  ['junit', { outputFile: 'results.xml' }],
],
```

```yaml
- name: Upload JUnit results
  uses: actions/upload-artifact@v4
  if: always()
  with:
    name: junit-results
    path: results.xml
```

Some CI dashboards (e.g. GitHub's test summary feature) can parse JUnit XML to display test pass/fail counts natively in the PR view.

---

## 5. Handling Flaky Tests and Retries in CI

### Theory

A **flaky test** passes sometimes and fails other times, usually due to timing, network variability, or test order dependencies. Retries give flaky tests a second chance without hiding genuine failures.

### Config-level Retries (Recommended)

```ts
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
});
```

### CLI-level Retries

```yaml
- name: Run tests with retries
  run: npx playwright test --retries=2
```

### Sharding — Running Tests Faster in CI

For large suites, split the tests across multiple parallel CI jobs using **sharding**:

```yaml
# .github/workflows/playwright.yml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        shard: [1, 2, 3, 4]   # 4 parallel jobs

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps
      - name: Run shard
        run: npx playwright test --shard=${{ matrix.shard }}/4
```

Each shard runs roughly a quarter of the tests in parallel, cutting total CI time significantly.

### Complete Production-Ready Workflow

```yaml
name: Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 60

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Cache Playwright browsers
        uses: actions/cache@v4
        with:
          path: ~/.cache/ms-playwright
          key: playwright-${{ hashFiles('package-lock.json') }}

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run Playwright tests
        run: npx playwright test
        continue-on-error: true
        env:
          CI: true
          BASE_URL: ${{ vars.BASE_URL }}
          API_KEY: ${{ secrets.API_KEY }}

      - name: Upload report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

---

## Summary

- A GitHub Actions workflow lives in `.github/workflows/` as a YAML file.
- Always install browsers with `npx playwright install --with-deps` in CI.
- Use browser caching to speed up runs when dependencies have not changed.
- Pass environment-specific values (URLs, API keys) via `env:` in the workflow; read secrets with `${{ secrets.NAME }}`.
- Upload `playwright-report/` as an artifact with `if: always()` so you can inspect failures.
- Set `retries: 2` in CI via `process.env.CI` to handle flaky tests gracefully.
- Use **sharding** to split a large suite across multiple parallel CI jobs.
