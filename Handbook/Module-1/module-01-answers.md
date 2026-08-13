# Module 1: Answers

<<<<<<< Updated upstream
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
=======
## Exercise 1 — Set up a Playwright project

```bash
npm init playwright@latest
npx playwright install
npx playwright test
npx playwright show-report
```

**Explanation:** `npm init playwright@latest` scaffolds a new project, installs the `@playwright/test` package, and generates a sample `example.spec.ts`. Running `npx playwright install` downloads the browser binaries (Chromium, Firefox, WebKit). `npx playwright test` executes all discovered spec files and `npx playwright show-report` opens the HTML report in your browser so you can inspect pass/fail results.

---

## Exercise 2 — Navigate to the application and check the URL
>>>>>>> Stashed changes

```ts
// tests/url-check.spec.ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test('example.com URL is correct', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveURL('https://example.com/');
});
```

**Explanation:** `expect(page).toHaveURL()` asserts the full current URL of the page. When you navigate to `https://example.com` the server redirects to `https://example.com/` (with a trailing slash), so that is the URL we assert against. This teaches students to be precise with trailing slashes and redirects.

---

## Exercise 3 — Assert page title with an exact string
=======
test('homepage URL is correct', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page).toHaveURL(/^http:\/\/localhost:8081/);
});
```

**Explanation:** `page.goto()` navigates the browser to the given URL. `expect(page).toHaveURL()` asserts the current URL of the page. Passing a regular expression lets you check that the URL *starts with* the expected origin rather than requiring an exact match, which makes the test resilient to trailing-slash redirects.

---

## Exercise 3 — Assert the application page title
>>>>>>> Stashed changes

```ts
// tests/title-checks.spec.ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test('example.com has exact title', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
});
```

**Explanation:** Passing a plain string to `toHaveTitle()` performs an exact, case-sensitive match against the page title. This is stricter than a regex and is useful when you want to guarantee the title has not changed unexpectedly.

---

## Exercise 4 — Assert page title with a regular expression
=======
test('homepage has exact title', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page).toHaveTitle('Test Application');
});
```

**Explanation:** Passing a plain string to `toHaveTitle()` performs an exact, case-sensitive match against the document `<title>` element. This is stricter than a regex and is useful when you want to guarantee the title has not changed unexpectedly.

---

## Exercise 4 — Assert the heading with a regular expression
>>>>>>> Stashed changes

```ts
// tests/title-checks.spec.ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test.describe('Title checks', () => {
  test('example.com has exact title', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle('Example Domain');
  });

  test('playwright.dev title matches regex', async ({ page }) => {
    await page.goto('https://playwright.dev');
    await expect(page).toHaveTitle(/Playwright/);
=======
test.describe('Homepage checks', () => {
  test('homepage has exact title', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page).toHaveTitle('Test Application');
  });

  test('homepage heading matches regex', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page.locator('h1')).toHaveText(/Kainos Test Application/);
>>>>>>> Stashed changes
  });
});
```

<<<<<<< Updated upstream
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
=======
**Explanation:** `test.describe()` creates a named group of related tests, making the test output easier to read. `page.locator('h1')` selects the first `<h1>` element on the page. Passing a regex to `toHaveText()` checks that the element's text contains the expected substring, which is more resilient to minor wording changes than an exact string.

---

## Exercise 5 — Create a second spec file for the Add User page

```ts
// tests/add-user.spec.ts
import { test, expect } from '@playwright/test';

test('Add User page loads correctly', async ({ page }) => {
  await page.goto('http://localhost:8081/add-user.html');
  await expect(page).toHaveURL(/add-user/);
  await expect(page.locator('h1')).toHaveText('Add new user');
>>>>>>> Stashed changes
});
```

Run command:

```bash
<<<<<<< Updated upstream
npx playwright test tests/navigation.spec.ts
```

**Explanation:** This test combines two assertions on the same navigation. `toHaveURL(/intro/)` checks the URL contains "intro"; `toHaveTitle(/Installation/)` checks the page title contains "Installation". Running a single file with the CLI (`npx playwright test <path>`) is useful when iterating on one area without running the whole suite.
=======
npx playwright test tests/add-user.spec.ts
```

**Explanation:** This test combines two assertions on the same navigation. `toHaveURL(/add-user/)` checks the URL contains "add-user"; `toHaveText('Add new user')` checks the `<h1>` element's text exactly. Running a single file with the CLI (`npx playwright test <path>`) is useful when iterating on one area without running the whole suite.
>>>>>>> Stashed changes

---

## Exercise 6 — Use `--headed` mode

```ts
// Command used: npx playwright test tests/url-check.spec.ts --headed
// In headed mode the browser window opens visibly and closes after the test.

import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test('example.com URL is correct', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveURL('https://example.com/');
=======
test('homepage URL is correct', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page).toHaveURL(/^http:\/\/localhost:8081/);
>>>>>>> Stashed changes
});
```

**Explanation:** By default Playwright runs in **headless** mode — no visible browser window. Adding `--headed` makes the browser window appear, which is helpful when learning or debugging. You can see the page load in real time. The test code itself does not change; only the execution mode differs.

---

## Exercise 7 — Run tests in UI mode

```ts
// I noticed that each `await` call appears as a separate step in the UI mode timeline,
// showing exactly how long each action took (e.g., goto, assertion).

import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test('example.com has exact title', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
=======
test('homepage has exact title', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page).toHaveTitle('Test Application');
>>>>>>> Stashed changes
});
```

**Explanation:** Playwright's UI mode (`npx playwright test --ui`) provides a graphical interface showing all test files and individual tests. When you run a test you can inspect each step in the timeline, see before/after screenshots, and view the DOM at any point. This makes it far easier to understand what your test is doing compared to reading terminal output alone.
