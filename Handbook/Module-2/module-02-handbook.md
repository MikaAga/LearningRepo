# Module 2: Core Playwright Concepts

## Introduction

In this module you will learn the fundamental building blocks used in almost every Playwright test: browsers, contexts, and pages; locators for finding elements; actions for interacting with them; and assertions for verifying results. Mastering these four areas gives you everything you need to write reliable tests.

---

## 1. Browsers, Contexts, and Pages

### Theory

Playwright models the browser in three layers:

```
Browser
  └── BrowserContext  (like an incognito window — isolated cookies/storage)
        └── Page      (a single browser tab)
```

| Object | What it represents |
|---|---|
| `Browser` | A running browser instance (Chromium, Firefox, or WebKit) |
| `BrowserContext` | An isolated session inside the browser (separate cookies, localStorage, auth state) |
| `Page` | A single tab within a context |

In everyday tests written with `@playwright/test` the `page` fixture is created automatically — you do not need to manage browsers or contexts yourself. However, understanding the hierarchy helps when you need multiple tabs or isolated sessions.

### Example: Default usage (automatic context and page)

```ts
import { test, expect } from '@playwright/test';

test('uses the default page fixture', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
});
```

### Example: Opening a second tab within the same context

```ts
import { test, expect } from '@playwright/test';

test('open a second tab', async ({ page, context }) => {
  await page.goto('https://example.com');

  // Open a new page (tab) in the same browser context
  const secondPage = await context.newPage();
  await secondPage.goto('https://playwright.dev');

  await expect(secondPage).toHaveTitle(/Playwright/);
  await secondPage.close();
});
```

**Key point:** Both tabs share the same cookies and session because they are in the same `BrowserContext`.

---

## 2. Locators — Finding Elements

### Theory

A **locator** is Playwright's way of finding an element on a page. Unlike a one-time query, a locator is lazy — it only interacts with the DOM when you call an action or assertion on it, and it automatically retries until the element is found or a timeout is reached.

### Recommended Locator Strategies (in order of preference)

| Strategy | Method | Example |
|---|---|---|
| By ARIA role | `getByRole()` | `page.getByRole('button', { name: 'Submit' })` |
| By visible text | `getByText()` | `page.getByText('Sign in')` |
| By label | `getByLabel()` | `page.getByLabel('Email address')` |
| By placeholder | `getByPlaceholder()` | `page.getByPlaceholder('Search...')` |
| By test ID | `getByTestId()` | `page.getByTestId('submit-btn')` |
| By CSS selector | `locator()` | `page.locator('.nav-link')` |

**Prefer semantic locators** (`getByRole`, `getByLabel`) over CSS/XPath — they are more resilient to UI changes and reflect how users perceive the page.

### Example: Locating elements

```ts
import { test, expect } from '@playwright/test';

test('locator examples', async ({ page }) => {
  await page.goto('https://playwright.dev');

  // By role
  const link = page.getByRole('link', { name: 'Get started' });

  // By text
  const heading = page.getByText('Playwright enables reliable');

  // By CSS
  const nav = page.locator('nav');

  // Chain locators — find a button inside a specific section
  const sectionButton = page.locator('section').getByRole('button');
});
```

---

## 3. Actions — Interacting with Elements

### Theory

Once you have a locator you can perform **actions** on it. Playwright auto-waits for the element to be visible and stable before acting.

| Action | Method | Description |
|---|---|---|
| Click | `.click()` | Left-click an element |
| Type text | `.fill(value)` | Clear and type into an input |
| Select dropdown | `.selectOption(value)` | Choose an `<option>` in a `<select>` |
| Hover | `.hover()` | Move the mouse over an element |
| Press key | `.press(key)` | Press a keyboard key (e.g. `'Enter'`, `'Tab'`) |
| Check checkbox | `.check()` | Tick a checkbox |
| Uncheck checkbox | `.uncheck()` | Untick a checkbox |

### Example: Form interaction

```ts
import { test, expect } from '@playwright/test';

test('fill and submit a form', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');

  // Fill a text input located by its placeholder
  await page.getByPlaceholder('Search').fill('Hammer');

  // Press Enter to submit the search
  await page.getByPlaceholder('Search').press('Enter');

  // Click a button by its role and name
  await page.getByRole('button', { name: 'Search' }).click();
});
```

### Example: Keyboard and hover

```ts
import { test } from '@playwright/test';

test('keyboard and hover actions', async ({ page }) => {
  await page.goto('https://example.com');

  // Press Tab to move focus
  await page.keyboard.press('Tab');

  // Hover over the h1 element
  await page.locator('h1').hover();
});
```

---

## 4. Assertions with `expect`

### Theory

Playwright's `expect` function provides **web-first assertions** that automatically retry until the condition is met or the timeout expires. This makes tests resilient to timing issues without explicit `sleep` calls.

### Common Assertions

| Assertion | What it checks |
|---|---|
| `expect(page).toHaveTitle(text)` | Page `<title>` |
| `expect(page).toHaveURL(url)` | Current URL |
| `expect(locator).toBeVisible()` | Element is visible |
| `expect(locator).toBeHidden()` | Element is not visible |
| `expect(locator).toHaveText(text)` | Element's text content |
| `expect(locator).toHaveValue(value)` | Input's current value |
| `expect(locator).toBeEnabled()` | Element is not disabled |
| `expect(locator).toBeChecked()` | Checkbox is checked |
| `expect(locator).toHaveCount(n)` | Number of matching elements |
| `expect(locator).toContainText(text)` | Element contains substring |

### Example: Multiple assertions

```ts
import { test, expect } from '@playwright/test';

test('assertions example', async ({ page }) => {
  await page.goto('https://example.com');

  // Page-level assertions
  await expect(page).toHaveTitle('Example Domain');
  await expect(page).toHaveURL('https://example.com/');

  // Element assertions
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText('Example Domain');

  // Count — there should be exactly one <h1>
  await expect(page.locator('h1')).toHaveCount(1);
});
```

### Negating Assertions

Use `.not` to assert the opposite:

```ts
await expect(page.getByRole('alert')).not.toBeVisible();
```

### Soft Assertions

With `expect.soft()` the test continues even if the assertion fails, collecting all failures at the end:

```ts
test('soft assertions', async ({ page }) => {
  await page.goto('https://example.com');
  await expect.soft(page).toHaveTitle('Example Domain');
  await expect.soft(page.locator('h1')).toHaveText('Example Domain');
  // Both are checked; failures are reported together
});
```

---

## 5. Writing Tests for a Real Web Page

### Theory

A realistic test covers user journeys: navigate to a page, interact with elements, and verify the outcome. Common journeys include:

- **Navigation** — clicking links and checking the resulting page.
- **Forms** — filling inputs, selecting options, submitting, and verifying feedback.
- **Lists** — verifying items appear, counting them, or finding a specific entry.

### Example: Navigation test

```ts
import { test, expect } from '@playwright/test';

test('navigating to the docs page', async ({ page }) => {
  await page.goto('https://playwright.dev');
  await page.getByRole('link', { name: 'Docs' }).click();
  await expect(page).toHaveURL(/docs/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
```

### Example: Form test

```ts
import { test, expect } from '@playwright/test';

test('search form returns results', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');
  await page.getByPlaceholder('Search').fill('Hammer');
  await page.getByPlaceholder('Search').press('Enter');

  // Verify results list is not empty
  const results = page.locator('[data-test="product-name"]');
  await expect(results).not.toHaveCount(0);
});
```

### Example: List test

```ts
import { test, expect } from '@playwright/test';

test('product list contains at least one item', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');
  const products = page.locator('[data-test="product-name"]');
  await expect(products.first()).toBeVisible();
});
```

---

## 6. Handling Dynamic Content and Waiting Strategies

### Theory

Modern web applications load content asynchronously — a list might populate after an API call, a button might be disabled until a form is valid, or an element might animate in after a delay.

<<<<<<< Updated upstream
Playwright's **auto-waiting** handles most of this automatically: every action and assertion retries until the element is ready or a timeout is hit (default: 30 seconds). However, sometimes you need more control.
=======
Playwright's **auto-waiting** handles most of this automatically: every action and assertion retries until the element is ready or a timeout is hit (default: 5 seconds). However, sometimes you need more control.
>>>>>>> Stashed changes

### Built-in Waiting (Automatic)

You generally do **not** need manual waits. Playwright auto-waits for:
- Element to exist in the DOM.
- Element to be visible.
- Element to be stable (not animating).
- Element to be enabled.
- Element to be editable (for `fill`).

### Waiting for a Specific State

**When to use:** Use `.waitFor()` when an element's visibility or presence is the signal that a background operation has finished. Common cases include: waiting for a loading spinner to disappear after submitting a form, waiting for a success banner to appear after saving data, or waiting for a modal to become visible after clicking a trigger button.

```ts
// Wait until the element is visible before continuing
await page.locator('.spinner').waitFor({ state: 'hidden' });

// Wait until a new element appears
await page.locator('[data-test="success-message"]').waitFor({ state: 'visible' });
```

### Waiting for Network Requests

**When to use:** Use `waitForResponse` when you need to verify what the server returned, or when a user action triggers an API call and you want to be certain the response has arrived before asserting on the UI. Typical scenarios include: clicking a "Search" button and waiting for the results API call to complete before checking the displayed items, or submitting a form and confirming the POST response was successful before asserting a redirect.

```ts
// Wait for the next network response matching a URL pattern
const [response] = await Promise.all([
  page.waitForResponse('**/api/products'),
  page.getByRole('button', { name: 'Load products' }).click(),
]);
console.log(await response.json());
```

### Waiting for Navigation

<<<<<<< Updated upstream
**When to use:** Use `waitForURL` when a button or link triggers a full-page navigation and you want to assert the new URL before doing anything else. This is common when testing checkout flows, login redirects, or any action that takes the user from one route to another. Wrapping the click and the `waitForURL` in `Promise.all` ensures both are started at the same time — if you awaited `waitForURL` after the click, the navigation could complete before the wait is registered and the test would time out.

```ts
// Wait for a full page navigation after clicking
await Promise.all([
  page.waitForURL('**/checkout'),
  page.getByRole('button', { name: 'Checkout' }).click(),
]);
=======
**When to use:** Use `waitForURL` when a button or link triggers a full-page navigation and you want to assert the new URL before doing anything else. This is common when testing checkout flows, login redirects, or any action that takes the user from one route to another. Simply `await` the click first, then `await` `waitForURL` — Playwright buffers navigation events so the wait will not be missed even on fast machines.

```ts
// Wait for a full page navigation after clicking
await page.getByRole('button', { name: 'Checkout' }).click();
await page.waitForURL('**/checkout');
>>>>>>> Stashed changes
```

### What to Avoid

**Why fixed waits are harmful:** `waitForTimeout` pauses the test for a fixed number of milliseconds regardless of whether the page is ready. On a fast machine the wait may be longer than needed, slowing the suite unnecessarily. On a slow CI server the wait may not be long enough, causing flaky failures. Unlike Playwright's built-in waiting mechanisms, a fixed sleep gives you no signal about *why* the wait ended — the page might still be loading when the timeout expires.

```ts
// ❌ Never use fixed sleeps — they make tests slow and fragile
await page.waitForTimeout(2000);
```

Use `waitFor`, network waiting, or assertions instead.

### Example: Dynamic content test

```ts
import { test, expect } from '@playwright/test';

test('search results appear after typing', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');
  await page.getByPlaceholder('Search').fill('Pliers');
  await page.getByPlaceholder('Search').press('Enter');

  // Wait for the loading spinner to disappear
  await page.locator('[data-test="loader"]').waitFor({ state: 'hidden' });

  // Now assert the results
  const items = page.locator('[data-test="product-name"]');
  await expect(items.first()).toBeVisible();
});
```

---

## Summary

- The Browser → BrowserContext → Page hierarchy gives Playwright fine control over isolation.
- Locators lazily find elements and retry automatically — prefer semantic ones like `getByRole`.
- Actions (`click`, `fill`, `press`, etc.) interact with elements after auto-waiting.
- Web-first assertions with `expect` retry until the condition is true, removing the need for manual waits.
- Real-world UI tests cover navigation, form interactions, and list verification.
- Playwright **auto-waits** by default — avoid `waitForTimeout` and use `waitFor`, network helpers, or assertions instead.
