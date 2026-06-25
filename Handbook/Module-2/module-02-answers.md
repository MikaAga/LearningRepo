# Module 2: Answers

## Exercise 1 — Locate by role and assert visibility

```ts
import { test, expect } from '@playwright/test';

test('Docs link is visible on playwright.dev', async ({ page }) => {
  await page.goto('https://playwright.dev');
  const docsLink = page.getByRole('link', { name: 'Docs' });
  await expect(docsLink).toBeVisible();
});
```

**Explanation:** `getByRole('link', { name: 'Docs' })` finds the first `<a>` element whose accessible name is "Docs". `toBeVisible()` retries until the element appears in the viewport and is not hidden by CSS. Using role-based locators mirrors how screen readers and accessibility tools perceive the page, making tests both robust and accessible.

---

## Exercise 2 — Fill a form field and assert the value

```ts
import { test, expect } from '@playwright/test';

test('search input accepts text', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');
  const searchInput = page.getByPlaceholder('Search');
  await searchInput.fill('Pliers');
  await expect(searchInput).toHaveValue('Pliers');
});
```

**Explanation:** `fill()` clears any existing content and types the new value in one step — it is equivalent to selecting all text and typing. `toHaveValue()` asserts the current `value` property of the input element (not its visible text), which is the correct way to verify form field content programmatically.

---

## Exercise 3 — Click a link and assert the new URL

```ts
import { test, expect } from '@playwright/test';

test('Get started link navigates to intro page', async ({ page }) => {
  await page.goto('https://playwright.dev');
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page).toHaveURL(/intro/);
});
```

**Explanation:** After `click()` Playwright automatically waits for the navigation to complete before evaluating the next assertion. `toHaveURL(/intro/)` uses a regex partial match so it passes regardless of any surrounding path segments, making it resilient to minor URL restructuring.

---

## Exercise 4 — Count elements on a page

```ts
import { test, expect } from '@playwright/test';

test('example.com has exactly one h1', async ({ page }) => {
  await page.goto('https://example.com');
  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText('Example Domain');
});
```

**Explanation:** `toHaveCount(1)` asserts that the locator matches exactly one element in the DOM. `toHaveText()` on a single-element locator checks the full trimmed text content. Together these two assertions confirm both uniqueness and content of the heading — a useful pattern for verifying page structure.

---

## Exercise 5 — Assert an element is hidden

```ts
import { test, expect } from '@playwright/test';

test('no alert is visible on example.com', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page.getByRole('alert')).not.toBeVisible();
});
```

**Explanation:** The `.not` modifier inverts any Playwright assertion. `not.toBeVisible()` passes when the element either does not exist in the DOM or exists but is hidden (e.g. `display: none`, `visibility: hidden`). This pattern is useful for verifying that error messages, modals, or alerts are absent after an action.

---

## Exercise 6 — Open a second tab and assert its title

```ts
import { test, expect } from '@playwright/test';

test('open a second tab and check its title', async ({ page, context }) => {
  await page.goto('https://example.com');

  const secondPage = await context.newPage();
  await secondPage.goto('https://playwright.dev');

  await expect(secondPage).toHaveTitle(/Playwright/);
  await secondPage.close();
});
```

**Explanation:** `context.newPage()` creates a new tab inside the same `BrowserContext`, sharing cookies and storage with the first tab. Because both pages are in the same context, you can use them to simulate multi-tab workflows (e.g. opening a product in a new tab). Always `close()` extra pages to keep tests clean.

---

## Exercise 7 — Chain locators

```ts
import { test, expect } from '@playwright/test';

test('GitHub link is visible in the footer', async ({ page }) => {
  await page.goto('https://playwright.dev');
  const githubLink = page.locator('footer').getByRole('link', { name: 'GitHub' });
  await expect(githubLink).toBeVisible();
});
```

**Explanation:** Chaining locators narrows the search scope: `page.locator('footer')` limits the DOM to the footer element, then `getByRole('link', { name: 'GitHub' })` finds a link within that scope. This prevents false positives when the same link text appears in multiple places on the page (e.g. both header and footer), making the locator precise and intentional.
