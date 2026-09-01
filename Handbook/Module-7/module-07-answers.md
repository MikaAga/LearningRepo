# Module 7: Answers

## Exercise 1 — Create a basic GitHub Actions workflow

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

**Explanation:** The `on` block defines when the workflow runs — on any push to `main` or any PR targeting `main`. Each `step` runs sequentially. `npm ci` (clean install) is preferred over `npm install` in CI because it uses the exact versions from `package-lock.json`, making builds reproducible. `--with-deps` installs the OS-level system libraries required by browser engines on Linux runners.

---

## Exercise 2 — Pass a `BASE_URL` environment variable

```ts
// playwright.config.ts (relevant section)
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:8081',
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
  await expect(page).toHaveTitle('Test Application');
});
```

```yaml
# Workflow step
- name: Run Playwright tests
  run: npx playwright test
  env:
    BASE_URL: http://localhost:8081
```

**Explanation:** Using `process.env.BASE_URL` with a fallback (`??`) means the config works both locally (without the variable set, defaulting to `http://localhost:8081`) and in CI (where the workflow provides it). This is the key pattern for environment-aware configuration: the same test file and config file work against localhost, staging, and production simply by changing the environment variable — no code changes required.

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
// tests/always-fails.spec.ts
import { test, expect } from '@playwright/test';

test('always fails — retry demo', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page).toHaveTitle('Wrong Title That Does Not Exist');
});
```

Local simulation:

```bash
CI=true npx playwright test tests/always-fails.spec.ts
```

Terminal output will show `3/3` attempts: one initial run plus two retries.

**Explanation:** Retries in CI compensate for genuine flakiness (network timeouts, race conditions in animations). Keeping retries at `0` locally gives instant feedback and prevents hiding bugs. The `process.env.CI` pattern is recognised by most CI platforms which set this variable automatically, so you often don't need to set it explicitly in the workflow — but doing so makes the intention explicit in your config.

---

## Exercise 6 — Load environment-specific `.env` files

**Env files:**

```bash
# .env.local
BASE_URL=http://localhost:8081

# .env.staging
BASE_URL=https://staging.example.com

# .env.test
BASE_URL=https://test.example.com
```

**`playwright.config.ts`:**

```ts
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

const env = process.env.ENV ?? 'local';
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
  await expect(page).toHaveTitle('Journey Blog');
});
```

**Running locally:**

```bash
npx playwright test               # loads .env.local → http://localhost:8081
ENV=staging npx playwright test   # loads .env.staging → https://staging.example.com
ENV=test npx playwright test      # loads .env.test → https://test.example.com
```

**CI workflow step:**

```yaml
- name: Run Playwright tests
  run: npx playwright test
  env:
    ENV: staging
```

**Explanation:** `dotenv.config({ path: ... })` loads the specified file into `process.env` before `defineConfig` evaluates. The `ENV` variable acts as a selector — it never appears in test files, only in the config. This means the entire test suite can be pointed at any environment without touching a single line of test code. In CI, setting `ENV` in the workflow step is all that is needed to switch from local to staging to test. Keep `.env.local` in `.gitignore` since it may contain personal or sensitive values; environment files with only public URLs (staging, test) may be committed safely.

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
        continue-on-error: true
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

**Explanation:** The `workflow_dispatch:` event with `inputs:` allows users to trigger the workflow manually from GitHub's **Actions** tab and select a value from a dropdown. The `environment` input is of type `choice` with three options corresponding to the `.env.{ENV}` files created in Exercise 6. In the test step, `${{ github.event.inputs.environment || 'local' }}` reads the selected value when manually triggered; for automatic runs (push/PR), `github.event.inputs.environment` is empty so the fallback `'local'` is used. This allows the same workflow to test against different environments without any code changes — just select the environment in GitHub and run.
