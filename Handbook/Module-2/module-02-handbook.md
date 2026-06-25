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

## Summary

- The Browser → BrowserContext → Page hierarchy gives Playwright fine control over isolation.
- Locators lazily find elements and retry automatically — prefer semantic ones like `getByRole`.
- Actions (`click`, `fill`, `press`, etc.) interact with elements after auto-waiting.
- Web-first assertions with `expect` retry until the condition is true, removing the need for manual waits.
