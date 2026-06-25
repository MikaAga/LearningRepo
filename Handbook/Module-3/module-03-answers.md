# Module 3: Answers

## Exercise 1 — Create a Page Object for the Playwright homepage

```ts
// tests/pages/PlaywrightHomePage.ts
import { Page, Locator } from '@playwright/test';

export class PlaywrightHomePage {
  readonly page: Page;
  readonly getStartedLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.getStartedLink = page.getByRole('link', { name: 'Get started' });
  }

  async goto() {
    await this.page.goto('https://playwright.dev');
  }

  async clickGetStarted() {
    await this.getStartedLink.click();
  }
}
```

```ts
// tests/playwright-home.spec.ts
import { test, expect } from '@playwright/test';
import { PlaywrightHomePage } from './pages/PlaywrightHomePage';

test('Get started navigates to intro', async ({ page }) => {
  const home = new PlaywrightHomePage(page);
  await home.goto();
  await home.clickGetStarted();
  await expect(page).toHaveURL(/intro/);
});
```

**Explanation:** The Page Object constructor receives the `page` fixture and defines all locators as `readonly` properties. Methods wrap common actions so the test file never references raw locators. If the link label changes, only the Page Object needs updating — not every test.

---

## Exercise 2 — Extend the Page Object with a second action

```ts
// tests/pages/PlaywrightHomePage.ts
import { Page, Locator } from '@playwright/test';

export class PlaywrightHomePage {
  readonly page: Page;
  readonly getStartedLink: Locator;
  readonly docsLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.getStartedLink = page.getByRole('link', { name: 'Get started' });
    this.docsLink = page.getByRole('link', { name: 'Docs' });
  }

  async goto() {
    await this.page.goto('https://playwright.dev');
  }

  async clickGetStarted() {
    await this.getStartedLink.click();
  }

  async clickDocs() {
    await this.docsLink.click();
  }
}
```

```ts
// tests/playwright-home.spec.ts
import { test, expect } from '@playwright/test';
import { PlaywrightHomePage } from './pages/PlaywrightHomePage';

test('Docs link navigates to docs', async ({ page }) => {
  const home = new PlaywrightHomePage(page);
  await home.goto();
  await home.clickDocs();
  await expect(page).toHaveURL(/docs/);
});
```

**Explanation:** Extending a Page Object is as simple as adding new locator properties and methods. Existing tests are unaffected. This demonstrates how the POM scales cleanly as the application grows — each new feature of the page maps to a new property or method.

---

## Exercise 3 — Test a navigation flow across two pages

```ts
import { test, expect } from '@playwright/test';

test('clicking a category filters products', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');

  // Click the first available category link in the sidebar
  await page.getByRole('link', { name: 'Hand Tools' }).click();

  // URL should update to reflect the category
  await expect(page).toHaveURL(/hand-tools|category/i);

  // At least one product should be visible
  const products = page.locator('[data-test="product-name"]');
  await expect(products.first()).toBeVisible();
});
```

**Explanation:** Writing locators inline in a test is fine for exploratory or one-off tests. The important lesson here is that navigation via link click causes a URL change, which can be asserted with a regex to allow for slight URL variations. Asserting `.first()` is visible is more resilient than asserting an exact count, which may vary with data.

---

## Exercise 4 — Form interaction test

```ts
import { test, expect } from '@playwright/test';

test('search for Wrench shows relevant results', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');

  const searchInput = page.getByPlaceholder('Search');
  await searchInput.fill('Wrench');
  await searchInput.press('Enter');

  const results = page.locator('[data-test="product-name"]');
  await expect(results.first()).toContainText('Wrench');
});
```

**Explanation:** `fill()` followed by `press('Enter')` is the most common pattern for submitting a search. `toContainText()` checks that the element's text includes the given substring — it does not require an exact match, so it handles product names like "Combination Wrench" correctly.

---

## Exercise 5 — Wait for dynamic content

```ts
import { test, expect } from '@playwright/test';

test('search results load after spinner disappears', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');

  await page.getByPlaceholder('Search').fill('Hammer');
  await page.getByPlaceholder('Search').press('Enter');

  // If there is a loader, wait for it to be hidden
  const loader = page.locator('[data-test="loader"]');
  if (await loader.isVisible()) {
    await loader.waitFor({ state: 'hidden' });
  }

  const results = page.locator('[data-test="product-name"]');
  await expect(results.first()).toBeVisible();
});
```

**Explanation:** `waitFor({ state: 'hidden' })` blocks the test until the spinner element is no longer visible in the DOM. The conditional `isVisible()` check prevents the test from failing if the loader disappears before we even check for it. In most cases Playwright's auto-waiting in `toBeVisible()` is enough, but explicit waiting is useful when subsequent actions depend on data being fully loaded.

---

## Exercise 6 — Assert a list has a specific count

```ts
import { test, expect } from '@playwright/test';

test('product list has more than 3 items', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com');

  const products = page.locator('[data-test="product-name"]');

  // Assert at least one item exists
  await expect(products.first()).toBeVisible();

  // Assert count is greater than 3 using the count() method
  const count = await products.count();
  expect(count).toBeGreaterThan(3);
});
```

**Explanation:** `locator.count()` returns a `Promise<number>` with the current number of matching elements. Note that this is a regular (non-retrying) JavaScript assertion — because we already waited for the first item to be visible, the list is stable. `expect(count).toBeGreaterThan(3)` is a standard Jest-style numeric assertion available in Playwright.

---

## Exercise 7 — Create a Page Object for the search flow

```ts
// tests/pages/SearchPage.ts
import { Page, Locator } from '@playwright/test';

export class SearchPage {
  readonly page: Page;
  readonly results: Locator;
  private readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder('Search');
    this.results = page.locator('[data-test="product-name"]');
  }

  async goto() {
    await this.page.goto('https://practicesoftwaretesting.com');
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }
}
```

```ts
// tests/search.spec.ts
import { test, expect } from '@playwright/test';
import { SearchPage } from './pages/SearchPage';

test('search for Pliers shows results', async ({ page }) => {
  const searchPage = new SearchPage(page);
  await searchPage.goto();
  await searchPage.search('Pliers');
  await expect(searchPage.results.first()).toBeVisible();
});

test('search for Hammer shows results', async ({ page }) => {
  const searchPage = new SearchPage(page);
  await searchPage.goto();
  await searchPage.search('Hammer');
  await expect(searchPage.results.first()).toBeVisible();
});
```

**Explanation:** The `search(term)` method accepts a parameter, making it reusable for any search term. The `results` locator is exposed as a public `readonly` property so test files can make assertions directly on it without the Page Object needing to know what the test wants to assert. The `searchInput` locator is `private` because callers should use the `search()` method — not interact with the raw input — maintaining encapsulation.
