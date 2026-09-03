# Module 7: Answers

> These answers assume a clean repository created via `npm init playwright@latest` (see the **Setup** section in `module-07-exercises.md`), so every example targets the public site `https://playwright.dev/` — a real target reachable from the CI runner.

## Exercise 1 — Review and run the generated GitHub Actions workflow

`npm init playwright@latest` generates this file automatically when you answer **yes** to the GitHub Actions prompt during the Setup step — you don't write it from scratch. Do not check the file, it is created correctly.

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
          node-version: lts/*

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run Playwright tests
        run: npx playwright test
```

**Explanation:** The `on` block defines when the workflow runs — on any push to `main` or any PR targeting `main`. Each `step` runs sequentially. `npm ci` (clean install) is preferred over `npm install` in CI because it uses the exact versions from `package-lock.json`, making builds reproducible. `--with-deps` installs the OS-level system libraries required by browser engines on Linux runners. The generated file may pin a different Node.js version (e.g. 18) — bump it to `20` to match the rest of this module. Pushing this file on a feature branch and opening a PR is what triggers the first pipeline run; every later exercise edits this same file and relies on another push to verify the change.

---

## Exercise 2 — Pass a `BASE_URL` environment variable

```ts
// playwright.config.ts (relevant section)
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.BASE_URL ?? 'https://playwright.dev',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

```ts
// tests/base-url.spec.ts
import { test, expect } from '@playwright/test';

test('relative goto resolves via BASE_URL', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Playwright/);
});
```

```yaml
# Workflow step
- name: Run Playwright tests
  run: npx playwright test
  env:
    BASE_URL: https://playwright.dev
```

**Explanation:** Using `process.env.BASE_URL` with a fallback (`??`) means the config works both locally (without the variable set, defaulting to `https://playwright.dev`) and in CI (where the workflow provides it). This is the key pattern for environment-aware configuration: the same test file and config file work against different environments simply by changing the environment variable — no code changes required. Unlike a locally hosted app, `https://playwright.dev` is reachable from the CI runner, so the pipeline can actually pass.

---

## Exercise 3 — Pass a secret to the workflow

```yaml
# Workflow step
- name: Run Playwright tests
  run: npx playwright test
  env:
    API_KEY: ${{ secrets.API_KEY }}
```

```ts
// tests/secret.spec.ts
import { test, expect } from '@playwright/test';

test('API_KEY environment variable is available', async () => {
  const apiKey = process.env.API_KEY;
  expect(apiKey).toBeDefined();
  expect(apiKey!.length).toBeGreaterThan(0);
});
```

Simulate locally:

```bash
API_KEY=test-secret-123 npx playwright test tests/secret.spec.ts
```

**Explanation:** GitHub Secrets are encrypted at rest and automatically masked in log output — if a secret value accidentally appears in a log line, GitHub replaces it with `***`. The syntax `${{ secrets.API_KEY }}` retrieves the secret and injects it as an environment variable for that step only. Tests read it via `process.env.API_KEY`. Never log secret values in tests; only assert that they are defined.

---

## Exercise 4 — Upload the HTML report as an artifact

```yaml
- name: Run Playwright tests
  run: npx playwright test
  continue-on-error: true

- name: Upload Playwright report
  uses: actions/upload-artifact@v4
  if: always()
  with:
    name: playwright-report
    path: playwright-report/
    retention-days: 7
```

**Explanation:** `continue-on-error: true` prevents a test failure from marking the entire job as failed immediately — it allows subsequent steps to run. However, GitHub still marks the job as failed after all steps complete if this step had an error. `if: always()` ensures the upload step runs regardless of whether the test step passed or failed. Without these two settings, a test failure would skip the upload, leaving you with no artifacts to diagnose the problem. `retention-days: 7` keeps the artifact for a week, balancing storage costs with availability.

---

## Exercise 5 — Configure retries based on the `CI` environment variable

```ts
// playwright.config.ts (relevant section)
export default defineConfig({
  retries: process.env.CI ? 2 : 0,
});
```

```yaml
# Workflow step
- name: Run Playwright tests
  run: npx playwright test
  env:
    CI: true
```

```ts
// tests/example.spec.ts — temporarily broken to observe retries
import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  // temporarily wrong on purpose — revert to /Playwright/ once you've seen the retries
  await expect(page).toHaveTitle('Wrong Title That Does Not Exist');
});
```

Local simulation:

```bash
CI=true npx playwright test tests/example.spec.ts
```

Terminal output will show `3/3` attempts: one initial run plus two retries. Once confirmed, revert the assertion back to `await expect(page).toHaveTitle(/Playwright/);` so the test passes again.

**Explanation:** Retries in CI compensate for genuine flakiness (network timeouts, race conditions in animations). Keeping retries at `0` locally gives instant feedback and prevents hiding bugs. Breaking an existing test rather than adding a new dedicated one keeps the suite clean — the retry mechanism is a config-level concern, not something that needs its own permanent test file. The `process.env.CI` pattern is recognised by most CI platforms which set this variable automatically, so you often don't need to set it explicitly in the workflow — but doing so makes the intention explicit in your config.

---

## Exercise 6 — Load environment-specific `.env` files

**Env files:**

```bash
# .env.node
BASE_URL=https://playwright.dev

# .env.java
BASE_URL=https://playwright.dev/java

# .env.python
BASE_URL=https://playwright.dev/python
```

**`playwright.config.ts`:**

```ts
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

const env = process.env.ENV ?? 'node';
dotenv.config({ path: path.resolve(__dirname, `.env.${env}`) });

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.BASE_URL,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

**`tests/env-switch.spec.ts`:**

```ts
import { test, expect } from '@playwright/test';

test('home page loads from configured environment', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Playwright/);
});
```

**Running locally:**

```bash
npx playwright test              # loads .env.node → https://playwright.dev (passes)
ENV=java npx playwright test     # loads .env.java → https://playwright.dev/java (passes)
ENV=python npx playwright test   # loads .env.python → https://playwright.dev/python (passes)
```

**CI workflow step:**

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    ENV: node
```

**Explanation:** `dotenv.config({ path: ... })` loads the specified file into `process.env` before `defineConfig` evaluates. The `ENV` variable acts as a selector — it never appears in test files, only in the config. This means the entire test suite can be pointed at any environment without touching a single line of test code. Unlike placeholder domains, `.env.node`, `.env.java`, and `.env.python` all point at real, working pages on `playwright.dev`, so every run actually passes and exercises a genuinely different page per language. In CI, `ENV: node` selects the Node.js docs page. Keep any `.env.*` file containing credentials in `.gitignore`; files with only public URLs may be committed safely.

---

## Exercise 7 — Parametrize the workflow with user inputs

```yaml
# .github/workflows/playwright.yml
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
        default: node
        options:
          - node
          - java
          - python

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
        continue-on-error: true
        env:
          ENV: ${{ github.event.inputs.environment || 'node' }}
          CI: true

      - name: Upload report
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

**Explanation:** The `workflow_dispatch:` event with `inputs:` allows users to trigger the workflow manually from GitHub's **Actions** tab and select a value from a dropdown. The `environment` input is of type `choice` with three options corresponding to the `.env.{ENV}` files created in Exercise 6, each pointing at a real Playwright language docs page. In the test step, `${{ github.event.inputs.environment || 'node' }}` reads the selected value when manually triggered; for automatic runs (push/PR), `github.event.inputs.environment` is empty so the fallback `'node'` is used. This allows the same workflow to test against different Playwright docs pages without any code changes — just select the language in GitHub and run.
