# Module 1: Answers

## Exercise 1 — Verify Node.js and npm versions

```ts
// tests/nodejs-title.spec.ts
import { test, expect } from '@playwright/test';

test('nodejs.org title contains Node.js', async ({ page }) => {
  await page.goto('https://nodejs.org');
  await expect(page).toHaveTitle(/Node\.js/);
});
```

**Explanation:** `page.goto()` navigates the browser to the given URL. `expect(page).toHaveTitle()` asserts against the document `<title>` element. Passing a regular expression allows a partial match, so any title that includes "Node.js" will pass. This is a minimal smoke test that proves Playwright can launch a browser and communicate with a real site.

---

## Exercise 2 — Navigate and check the URL

```ts
// tests/url-check.spec.ts
import { test, expect } from '@playwright/test';

test('example.com URL is correct', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveURL('https://example.com/');
});
```

**Explanation:** `expect(page).toHaveURL()` asserts the full current URL of the page. When you navigate to `https://example.com` the server redirects to `https://example.com/` (with a trailing slash), so that is the URL we assert against. This teaches students to be precise with trailing slashes and redirects.

---

## Exercise 3 — Assert page title with an exact string

```ts
// tests/title-checks.spec.ts
import { test, expect } from '@playwright/test';

test('example.com has exact title', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
});
```

**Explanation:** Passing a plain string to `toHaveTitle()` performs an exact, case-sensitive match against the page title. This is stricter than a regex and is useful when you want to guarantee the title has not changed unexpectedly.

---

## Exercise 4 — Assert page title with a regular expression

```ts
// tests/title-checks.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Title checks', () => {
  test('example.com has exact title', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle('Example Domain');
  });

  test('playwright.dev title matches regex', async ({ page }) => {
    await page.goto('https://playwright.dev');
    await expect(page).toHaveTitle(/Playwright/);
  });
});
```

**Explanation:** `test.describe()` creates a named group of related tests. This makes the test output easier to read and allows you to run just the group later with `--grep`. The regex `/Playwright/` matches any title containing that word, which is more resilient to minor title wording changes than an exact string.

---

## Exercise 5 — Create a second spec file

```ts
// tests/navigation.spec.ts
import { test, expect } from '@playwright/test';

test('Playwright intro page loads correctly', async ({ page }) => {
  await page.goto('https://playwright.dev/docs/intro');
  await expect(page).toHaveURL(/intro/);
  await expect(page).toHaveTitle(/Installation/);
});
```

Run command:

```bash
npx playwright test tests/navigation.spec.ts
```

**Explanation:** This test combines two assertions on the same navigation. `toHaveURL(/intro/)` checks the URL contains "intro"; `toHaveTitle(/Installation/)` checks the page title contains "Installation". Running a single file with the CLI (`npx playwright test <path>`) is useful when iterating on one area without running the whole suite.

---

## Exercise 6 — Use `--headed` mode

```ts
// Command used: npx playwright test tests/url-check.spec.ts --headed
// In headed mode the browser window opens visibly and closes after the test.

import { test, expect } from '@playwright/test';

test('example.com URL is correct', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveURL('https://example.com/');
});
```

**Explanation:** By default Playwright runs in **headless** mode — no visible browser window. Adding `--headed` makes the browser window appear, which is helpful when learning or debugging. You can see the page load in real time. The test code itself does not change; only the execution mode differs.

---

## Exercise 7 — Run tests in UI mode

```ts
// I noticed that each `await` call appears as a separate step in the UI mode timeline,
// showing exactly how long each action took (e.g., goto, assertion).

import { test, expect } from '@playwright/test';

test('example.com has exact title', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
});
```

**Explanation:** Playwright's UI mode (`npx playwright test --ui`) provides a graphical interface showing all test files and individual tests. When you run a test you can inspect each step in the timeline, see before/after screenshots, and view the DOM at any point. This makes it far easier to understand what your test is doing compared to reading terminal output alone.
