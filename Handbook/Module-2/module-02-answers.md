# Module 2: Answers

## Exercise 1 — Locate a button by role and assert visibility

```ts
import { test, expect } from '@playwright/test';

test('Add new user button is visible', async ({ page }) => {
  await page.goto('http://localhost:8081');
  const addButton = page.getByRole('button', { name: 'Add new user' });
  await expect(addButton).toBeVisible();
});
```

**Explanation:** `getByRole('button', { name: 'Add new user' })` finds the `<button>` element whose accessible name is "Add new user". `toBeVisible()` retries until the element appears in the viewport and is not hidden by CSS. Using role-based locators mirrors how screen readers and accessibility tools perceive the page, making tests both robust and accessible.

---

## Exercise 2 — Fill a form field and assert the value

```ts
import { test, expect } from '@playwright/test';

test('Name input accepts text', async ({ page }) => {
  await page.goto('http://localhost:8081/add-user.html');
  const nameInput = page.getByLabel('Name');
  await nameInput.fill('John');
  await expect(nameInput).toHaveValue('John');
});
```

**Explanation:** `getByLabel('Name')` locates the input associated with the "Name" label via the `for`/`id` relationship. `fill()` clears any existing content and types the new value in one step. `toHaveValue()` asserts the current `value` property of the input element (not its visible text), which is the correct way to verify form field content programmatically.

---

## Exercise 3 — Click a link and assert the new URL

```ts
import { test, expect } from '@playwright/test';

test('Add new user button navigates to add-user page', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await page.getByRole('button', { name: 'Add new user' }).click();
  await expect(page).toHaveURL(/add-user/);
});
```

**Explanation:** After `click()` Playwright automatically waits for the navigation to complete before evaluating the next assertion. `toHaveURL(/add-user/)` uses a regex partial match so it passes regardless of any surrounding path segments, making it resilient to minor URL restructuring.

---

## Exercise 4 — Count table header columns

```ts
import { test, expect } from '@playwright/test';

test('users table has 4 column headers', async ({ page }) => {
  await page.goto('http://localhost:8081');
  const headers = page.locator('th');
  await expect(headers).toHaveCount(4);
  await expect(headers.first()).toHaveText('Name');
});
```

**Explanation:** `toHaveCount(4)` asserts that the locator matches exactly four elements in the DOM. `headers.first()` narrows the locator to the first matching element, and `toHaveText('Name')` checks its full trimmed text content. Together these two assertions confirm both the table structure and the label of the first column.

---

## Exercise 5 — Assert a validation alert is hidden by default

```ts
import { test, expect } from '@playwright/test';

test('validation alert is not visible on page load', async ({ page }) => {
  await page.goto('http://localhost:8081/add-user.html');
  await expect(page.getByRole('alert')).not.toBeVisible();
});
```

**Explanation:** The `.not` modifier inverts any Playwright assertion. `not.toBeVisible()` passes when the element either does not exist in the DOM or exists but is hidden (e.g. `display: none`, `visibility: hidden`). This pattern is useful for verifying that validation error messages are absent before the user has interacted with the form.

---

## Exercise 6 — Open a second tab and assert its heading

```ts
import { test, expect } from '@playwright/test';

test('open a second tab and check its heading', async ({ page, context }) => {
  await page.goto('http://localhost:8081');

  const secondPage = await context.newPage();
  await secondPage.goto('http://localhost:8081/add-user.html');

  await expect(secondPage.getByRole('heading', { name: 'Add new user' })).toBeVisible();
  await secondPage.close();
});
```

**Explanation:** `context.newPage()` creates a new tab inside the same `BrowserContext`, sharing cookies and storage with the first tab. Because both pages are in the same context, you can use them to simulate multi-tab workflows (e.g. opening a page in a new tab). `getByRole('heading', { name: 'Add new user' })` locates the heading on the second tab. Always `close()` extra pages to keep tests clean.

---

## Exercise 7 — Chain locators

```ts
import { test, expect } from '@playwright/test';

test('brand link is visible in the nav', async ({ page }) => {
  await page.goto('http://localhost:8081');
  const brandLink = page.locator('nav').getByRole('link', { name: 'Test Application' });
  await expect(brandLink).toBeVisible();
});
```

**Explanation:** Chaining locators narrows the search scope: `page.locator('nav')` limits the DOM to the navigation element, then `getByRole('link', { name: 'Test Application' })` finds a link within that scope. This prevents false positives when the same link text appears in multiple places on the page, making the locator precise and intentional.

---

## Exercise 8 — Navigation flow without a Page Object

```ts
import { test, expect } from '@playwright/test';

test('clicking Add new user navigates to the form', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await page.getByRole('link', { name: 'Add new user' }).click();
  await expect(page).toHaveURL(/add-user\.html/);
  await expect(page.getByRole('heading', { name: 'Add new user' })).toBeVisible();
});
```

**Explanation:** Writing locators inline in a test is fine for exploratory or one-off tests. Navigation via link click causes a URL change, which can be asserted with a regex to allow for slight URL variations. Asserting the heading is visible confirms the correct page has loaded.

---

## Exercise 9 — Form interaction test

```ts
import { test, expect } from '@playwright/test';

test('fill add-user form and assert values', async ({ page }) => {
  await page.goto('http://localhost:8081/add-user.html');

  await page.getByLabel('Name').fill('Jane');
  await page.getByLabel('Surname').fill('Doe');
  await page.getByLabel('Email').fill('jane.doe@example.com');
  await page.getByLabel('Position').selectOption('Test Engineer');

  await expect(page.getByLabel('Name')).toHaveValue('Jane');
  await expect(page.getByLabel('Surname')).toHaveValue('Doe');
  await expect(page.getByLabel('Email')).toHaveValue('jane.doe@example.com');
  await expect(page.getByLabel('Position')).toHaveValue('Test Engineer');
});
```

**Explanation:** `fill()` followed by `toHaveValue()` is the standard pattern for verifying form field content. `selectOption()` chooses a `<select>` option by its visible text or value. Asserting each field individually ensures the form state is exactly what the test set.

---

## Exercise 10 — Wait for the users table to load

```ts
import { test, expect } from '@playwright/test';

test('users table loads at least one row', async ({ page }) => {
  await page.goto('http://localhost:8081');

  const firstRow = page.locator('#users-table-body tr').first();
  await firstRow.waitFor({ state: 'visible' });
  await expect(firstRow).toBeVisible();
});
```

**Explanation:** `waitFor({ state: 'visible' })` blocks the test until the element appears in the DOM and is visible — ideal when the table is populated by an async API call. Once the row is visible, the final `toBeVisible()` assertion confirms it. In most cases Playwright's auto-waiting inside `toBeVisible()` alone is sufficient, but an explicit `waitFor` makes the intent clear.

---

## Exercise 11 — Assert the user list is not empty

```ts
import { test, expect } from '@playwright/test';

test('user list has more than 0 rows', async ({ page }) => {
  await page.goto('http://localhost:8081');

  const rows = page.locator('#users-table-body tr');
  await expect(rows.first()).toBeVisible();

  const count = await rows.count();
  expect(count).toBeGreaterThan(0);
});
```

**Explanation:** `locator.count()` returns a `Promise<number>` with the current number of matching elements. Note that this is a regular (non-retrying) JavaScript assertion — because we already waited for the first row to be visible, the list is stable. `expect(count).toBeGreaterThan(0)` is a standard Jest-style numeric assertion available in Playwright.
