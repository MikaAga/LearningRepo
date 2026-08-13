# Module 6: Answers

## Exercise 1 — Set a `baseURL` and use relative paths

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:8081',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

```ts
// tests/base-url.spec.ts
import { test, expect } from '@playwright/test';

test('relative goto uses baseURL', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Test Application');
});
```

**Explanation:** When `baseURL` is set in the config, `page.goto('/')` is resolved to `http://localhost:8081/`. This keeps test files free of environment-specific URLs — to run against a staging server you change `baseURL` in one place (or via an environment variable) rather than updating dozens of test files.

---

## Exercise 2 — Add a Firefox project

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:8081',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
```

Run only Firefox:

```bash
npx playwright test --project=firefox
```

**Explanation:** Each entry in the `projects` array is an independent browser configuration. Playwright runs all projects by default, giving cross-browser coverage from a single test suite. The `devices` dictionary provides correct viewport dimensions, user agent strings, and other browser-specific settings so you do not have to configure them manually.

---

## Exercise 3 — Configure screenshots on failure

```ts
// playwright.config.ts (relevant section)
use: {
  baseURL: 'http://localhost:8081',
  screenshot: 'only-on-failure',
},
```

```ts
// tests/intentional-fail.spec.ts
import { test, expect } from '@playwright/test';

test('intentionally fails to trigger screenshot', async ({ page }) => {
  await page.goto('/');
  // This assertion is wrong — the title is "Journey Blog"
  await expect(page).toHaveTitle('Wrong Title');
});
```

After running, look inside `test-results/<test-name>/` for a file named `test-failed-1.png`.

**Explanation:** `screenshot: 'only-on-failure'` tells Playwright to capture a full-page screenshot immediately after a test fails. The file is saved alongside any other artifacts in the `test-results/` folder. This is the most practical setting for CI because it adds no overhead to passing tests while giving you visual context for failures.

---

## Exercise 4 — Enable and view a trace

```ts
// playwright.config.ts (relevant section)
use: {
  trace: 'on-first-retry',
},
retries: 1,
```

```ts
// tests/trace-demo.spec.ts
import { test, expect } from '@playwright/test';

test('fails first time to trigger trace', async ({ page }) => {
  await page.goto('http://localhost:8081');
  // This element does not exist — test fails, gets retried, trace is captured
  await expect(page.locator('[data-test="nonexistent"]')).toBeVisible();
});
```

View the trace:

```bash
npx playwright show-trace test-results/.../trace.zip
```

**Explanation:** `trace: 'on-first-retry'` records a trace only when a test is retried, keeping storage usage minimal for healthy suites. The trace file is a zip archive containing a full recording of every Playwright action. In the trace viewer you can see the DOM snapshot before and after each step, network requests, console messages, and exact timings — making it the most powerful debugging tool in Playwright's arsenal.

---

## Exercise 5 — Configure the HTML reporter

```ts
// playwright.config.ts (relevant section)
reporter: [
  ['list'],
  ['html', { open: 'never' }],
],
```

After running any test:

```bash
npx playwright show-report
```

**Explanation:** `open: 'never'` prevents Playwright from automatically opening a browser window after the run, which is important in CI environments. The HTML report is saved to `playwright-report/index.html` and is fully self-contained — it can be shared as a CI artifact. The interactive UI shows pass/fail status, duration, steps, attachments (screenshots, traces, videos), and filtering options.

---

## Exercise 6 — Set `fullyParallel` and measure the difference

```ts
// playwright.config.ts (relevant section)
fullyParallel: true, // set to false first, then true to compare
```

```ts
// tests/parallel-demo.spec.ts
// With fullyParallel: false total time ≈ sum of all three test durations
// With fullyParallel: true  total time ≈ duration of the slowest test

import { test, expect } from '@playwright/test';

test('navigates to homepage', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Test Application');
});

test('navigates to add-user page', async ({ page }) => {
  await page.goto('/add-user.html');
  await expect(page.locator('h1')).toHaveText('Add new user');
});

test('GET /users returns 200', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  expect(response.status()).toBe(200);
});
```

**Explanation:** By default tests inside the same file run sequentially. `fullyParallel: true` runs every test — regardless of which file it lives in — as its own parallel worker. For independent tests this can dramatically reduce total suite time. The trade-off is higher resource usage; on low-powered machines or with a limited number of browser licences you may need to cap `workers`.

---

## Exercise 7 — Use environment variable to set `retries`

```ts
// playwright.config.ts (relevant section)
retries: process.env.CI ? 2 : 0,
```

```ts
// tests/always-fails.spec.ts
import { test, expect } from '@playwright/test';

test('always fails', async ({ page }) => {
<<<<<<< Updated upstream
  await page.goto('https://example.com');
=======
  await page.goto('http://localhost:8081');
>>>>>>> Stashed changes
  await expect(page).toHaveTitle('This Title Does Not Exist');
});
```

Run simulating CI:

```bash
CI=true npx playwright test tests/always-fails.spec.ts
```

The terminal will show the test failing three times (1 attempt + 2 retries).

**Explanation:** `process.env.CI` is a convention — most CI platforms (GitHub Actions, CircleCI, Jenkins) set this variable automatically. Reading it in the config means the same file works for both local development (no retries, fast feedback) and CI (retries for flakiness tolerance) without any manual changes. This pattern extends to other config values like `workers`, `screenshot`, and `trace`.
