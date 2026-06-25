# Module 3: Writing Your First UI Tests

## Introduction

In this module you will apply everything from Module 2 to write structured, maintainable UI tests. You will learn the **Page Object Model** — the industry-standard pattern for organising test code — and techniques for dealing with dynamic content that changes after the page loads.

---

## 1. The Page Object Model (POM)

### Theory

As your test suite grows, duplicating locators and actions across many test files makes maintenance painful. If a button changes its label, you have to update every test that uses it.

The **Page Object Model** solves this by creating a class for each page (or major component) that:
- Encapsulates all locators for that page.
- Exposes readable methods for common actions.
- Keeps test files clean and focused on *what* is being tested, not *how*.

### Structure

```
tests/
  pages/
    LoginPage.ts       ← Page Object
    HomePage.ts        ← Page Object
  login.spec.ts        ← Test file — uses Page Objects
```

### Example: Creating a Page Object

```ts
// tests/pages/ExamplePage.ts
import { Page, Locator } from '@playwright/test';

export class ExamplePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly moreInfoLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.moreInfoLink = page.getByRole('link', { name: 'More information' });
  }

  async goto() {
    await this.page.goto('https://example.com');
  }

  async clickMoreInfo() {
    await this.moreInfoLink.click();
  }
}
```

### Example: Using a Page Object in a test

```ts
// tests/example.spec.ts
import { test, expect } from '@playwright/test';
import { ExamplePage } from './pages/ExamplePage';

test('example page heading is visible', async ({ page }) => {
  const examplePage = new ExamplePage(page);
  await examplePage.goto();
  await expect(examplePage.heading).toBeVisible();
  await expect(examplePage.heading).toHaveText('Example Domain');
});

test('more info link navigates away', async ({ page }) => {
  const examplePage = new ExamplePage(page);
  await examplePage.goto();
  await examplePage.clickMoreInfo();
  await expect(page).not.toHaveURL('https://example.com/');
});
```

**Benefits:**
- Change the locator once in the Page Object, all tests update automatically.
- Test files read like plain English.
- Page Objects are independently testable.

---

## 2. Writing Tests for a Real Web Page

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

## 3. Handling Dynamic Content and Waiting Strategies

### Theory

Modern web applications load content asynchronously — a list might populate after an API call, a button might be disabled until a form is valid, or an element might animate in after a delay.

Playwright's **auto-waiting** handles most of this automatically: every action and assertion retries until the element is ready or a timeout is hit (default: 30 seconds). However, sometimes you need more control.

### Built-in Waiting (Automatic)

You generally do **not** need manual waits. Playwright auto-waits for:
- Element to exist in the DOM.
- Element to be visible.
- Element to be stable (not animating).
- Element to be enabled.
- Element to be editable (for `fill`).

### Waiting for a Specific State

```ts
// Wait until the element is visible before continuing
await page.locator('.spinner').waitFor({ state: 'hidden' });

// Wait until a new element appears
await page.locator('[data-test="success-message"]').waitFor({ state: 'visible' });
```

### Waiting for Network Requests

```ts
// Wait for the next network response matching a URL pattern
const [response] = await Promise.all([
  page.waitForResponse('**/api/products'),
  page.getByRole('button', { name: 'Load products' }).click(),
]);
console.log(await response.json());
```

### Waiting for Navigation

```ts
// Wait for a full page navigation after clicking
await Promise.all([
  page.waitForURL('**/checkout'),
  page.getByRole('button', { name: 'Checkout' }).click(),
]);
```

### What to Avoid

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

- The **Page Object Model** keeps locators and actions in dedicated classes, making tests readable and easy to maintain.
- Real-world UI tests cover navigation, form interactions, and list verification.
- Playwright **auto-waits** by default — avoid `waitForTimeout` and use `waitFor`, network helpers, or assertions instead.
- Expose navigation and actions as methods on Page Objects; expose locators as readonly properties.
