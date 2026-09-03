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
  id: playwright-cache
  with:
    path: ~/.cache/ms-playwright
    key: playwright-${{ hashFiles('package-lock.json') }}

- name: Install Playwright browsers
  run: npx playwright install --with-deps
  if: steps.playwright-cache.outputs.cache-hit != 'true'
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
```

### Using a `.env` File Locally

For local development, use a `.env` file with [dotenv](https://www.npmjs.com/package/dotenv):

```bash
# .env  (add to .gitignore!)
BASE_URL=http://localhost:8081
API_KEY=my-local-dev-key
```

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8081',
  },
});
```

### Using Multiple `.env` Files per Environment

In real projects you often target different environments (local, staging, production) without changing any test or config code. Create one env file per environment, named with the environment as a suffix, and select which file to load via a single `ENV` environment variable.

**Create the env files:**

```bash
# .env.local  (add to .gitignore!)
BASE_URL=http://localhost:8081

# .env.staging
BASE_URL=https://staging.example.com

# .env.test
BASE_URL=https://test.example.com
```

**Update `playwright.config.ts` to load the right file:**

```ts
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

const env = process.env.ENV ?? 'local';
dotenv.config({ path: path.resolve(__dirname, `.env.${env}`) });

export default defineConfig({
  use: {
    baseURL: process.env.BASE_URL,
  },
});
```

**Run against different environments:**

```bash
npx playwright test               # uses .env.local (default)
ENV=staging npx playwright test   # uses .env.staging
ENV=test npx playwright test      # uses .env.test
```

**In CI, pass `ENV` as a workflow environment variable:**

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    ENV: staging
```

> **Note:** Add any env file that contains credentials or API keys to `.gitignore`. Files with only public URLs (e.g. `.env.staging`) may be committed, but `.env.local` and any file with secrets should always be ignored.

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



---

## 6. Parametrizing the Pipeline with User Input

### Theory

While workflows typically run automatically on push or pull request, you can allow manual triggers with **`workflow_dispatch`**. This event lets users select input parameters (e.g. which environment to test against) directly from the **Actions** tab on GitHub.

### Defining Input Parameters

Use the `inputs:` section to define which parameters users can provide:

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment'
        required: true
        type: choice
        default: test
        options:
          - staging
          - test
```

### Accessing Input in Workflow Steps

Reference input values with `${{ github.event.inputs.environment }}`:

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    ENV: ${{ github.event.inputs.environment }}
```

### Complete Example with Parametrized Environment

```yaml
name: Playwright Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:
    inputs:
      environment:
        description: 'Target environment for tests'
        required: true
        type: choice
        default: test
        options:
          - staging
          - test

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run Playwright tests
        run: npx playwright test
        env:
          ENV: ${{ github.event.inputs.environment || 'test' }}
          CI: true

      - name: Upload report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

### Triggering a Manual Workflow Run

1. Go to your repository on GitHub.
2. Click the **Actions** tab.
3. On the left, select the **Playwright Tests** workflow.
4. Click **Run workflow** and a dropdown will appear with the input options.
5. Select the desired environment and click **Run workflow**.

The workflow will start with that environment passed to the test step.

### Key Points

- `workflow_dispatch` is optional and does not affect automatic triggers (push/PR).
- Use `${{ github.event.inputs.PARAM || 'default' }}` to provide a fallback when manually triggered.
- For automatic runs (push/PR), `github.event.inputs` is empty, so the fallback is used.
- Input types include `string`, `choice`, `boolean`, and `environment`.

---
## Complete Production-Ready Workflow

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

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run Playwright tests
        run: npx playwright test
        continue-on-error: true
        env:
          CI: true
          BASE_URL: http://staging.example.com

      - name: Upload report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
      
      - name: Upload JUnit results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: junit-results
          path: results.xml
```

---

## Summary

- A GitHub Actions workflow lives in `.github/workflows/` as a YAML file.
- Always install browsers with `npx playwright install --with-deps` in CI.
- Use browser caching to speed up runs when dependencies have not changed.
- Pass environment-specific values (URLs, API keys) via `env:` in the workflow; read secrets with `${{ secrets.NAME }}`.
- Upload `playwright-report/` as an artifact with `if: always()` so you can inspect failures.
- Set `retries: 2` in CI via `process.env.CI` to handle flaky tests gracefully.
