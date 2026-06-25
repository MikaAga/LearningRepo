# Module 5: Test Organisation

## Introduction

As your test suite grows, organising tests well becomes as important as writing them. In this module you will learn how to use fixtures and hooks to manage shared setup, how to group and structure tests inside spec files, and how to tag and filter tests so you can run only the subset you need.

---

## 1. Fixtures and Test Hooks

### Theory

**Hooks** are functions that run at specific points in the test lifecycle. They let you share setup and teardown code without repeating it in every test.

| Hook | When it runs |
|---|---|
| `test.beforeEach` | Before every test in the current scope |
| `test.afterEach` | After every test in the current scope |
| `test.beforeAll` | Once before all tests in the current scope |
| `test.afterAll` | Once after all tests in the current scope |

**Fixtures** are Playwright's dependency-injection system. The built-in fixtures (`page`, `request`, `context`, `browser`) are provided automatically. You can also define **custom fixtures** to share objects or state across tests.

### Example: `beforeEach` to navigate before every test

```ts
import { test, expect } from '@playwright/test';

test.describe('Example page tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://example.com');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Example Domain');
  });

  test('has an h1', async ({ page }) => {
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

Both tests start already on the page — no duplication of `goto`.

### Example: `afterAll` to clean up

```ts
import { test, expect } from '@playwright/test';

test.describe('API tests with cleanup', () => {
  let createdId: number;

  test.afterAll(async ({ request }) => {
    // Clean up the resource created during tests
    if (createdId) {
      await request.delete(`https://jsonplaceholder.typicode.com/posts/${createdId}`);
    }
  });

  test('creates a post', async ({ request }) => {
    const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
      data: { title: 'Temp', body: 'Temp', userId: 1 },
    });
    const body = await response.json();
    createdId = body.id;
    expect(response.status()).toBe(201);
  });
});
```

### Custom Fixtures

Custom fixtures let you inject reusable objects (like Page Objects) directly into tests via the same destructuring syntax as built-in fixtures.

```ts
// tests/fixtures.ts
import { test as base } from '@playwright/test';
import { ExamplePage } from './pages/ExamplePage';

type MyFixtures = {
  examplePage: ExamplePage;
};

export const test = base.extend<MyFixtures>({
  examplePage: async ({ page }, use) => {
    const examplePage = new ExamplePage(page);
    await examplePage.goto();
    await use(examplePage); // provide the fixture to the test
    // teardown code here if needed
  },
});

export { expect } from '@playwright/test';
```

```ts
// tests/example.spec.ts
import { test, expect } from './fixtures';

test('custom fixture provides page object', async ({ examplePage }) => {
  await expect(examplePage.heading).toBeVisible();
});
```

---

## 2. Grouping Tests into Spec Files and Folders

### Theory

Good organisation makes a large suite navigable. The conventions are:

- **One spec file per feature or page** (e.g. `login.spec.ts`, `search.spec.ts`).
- **Folders per area** (e.g. `tests/ui/`, `tests/api/`).
- Use `test.describe` to create named groups within a file.

### Recommended Folder Structure

```
tests/
  pages/            ← Page Objects
  fixtures.ts       ← Custom fixtures
  ui/
    login.spec.ts
    search.spec.ts
  api/
    posts.spec.ts
    users.spec.ts
```

### Example: Multiple `test.describe` blocks in one file

```ts
import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('home page loads', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle('Example Domain');
  });
});

test.describe('Content', () => {
  test('h1 is visible', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page.locator('h1')).toBeVisible();
  });
});
```

Output in the terminal shows `Navigation > home page loads` and `Content > h1 is visible`, making it immediately clear what each test covers.

---

## 3. Tagging Tests and Filtering

### Theory

Playwright supports **tags** so you can categorise tests and run only a subset. Common uses:

- `@smoke` — fast, critical-path tests run before every deployment.
- `@regression` — full suite run on a schedule.
- `@api` — API-only tests.

Tags are added to the test title using the `@` prefix convention, or via the `tag` option.

### Adding Tags

```ts
test('login works @smoke', async ({ page }) => { ... });

// Or using the options object (Playwright 1.42+)
test('login works', { tag: '@smoke' }, async ({ page }) => { ... });
```

### Filtering by Tag at Runtime

```bash
# Run only smoke tests
npx playwright test --grep @smoke

# Exclude smoke tests
npx playwright test --grep-invert @smoke

# Combine tags (AND)
npx playwright test --grep "@smoke.*@api"
```

### Filtering by Title

```bash
# Run tests whose title contains "login"
npx playwright test --grep login
```

---

## 4. Using `test.describe` to Structure Specs

### Theory

`test.describe` can be nested, allowing hierarchical grouping. It also accepts configuration options that apply to all tests inside it.

### Nested `describe`

```ts
import { test, expect } from '@playwright/test';

test.describe('Products', () => {
  test.describe('Search', () => {
    test('returns results for Hammer @smoke', async ({ page }) => {
      await page.goto('https://practicesoftwaretesting.com');
      await page.getByPlaceholder('Search').fill('Hammer');
      await page.getByPlaceholder('Search').press('Enter');
      await expect(page.locator('[data-test="product-name"]').first()).toBeVisible();
    });
  });

  test.describe('Listing', () => {
    test('shows products on home page', async ({ page }) => {
      await page.goto('https://practicesoftwaretesting.com');
      await expect(page.locator('[data-test="product-name"]').first()).toBeVisible();
    });
  });
});
```

Terminal output: `Products > Search > returns results for Hammer`, giving full context at a glance.

### `test.describe.only` and `test.skip`

```ts
// Run only this describe block (useful while developing)
test.describe.only('Focus on this', () => { ... });

// Skip a specific test
test.skip('known bug — skip for now', async ({ page }) => { ... });

// Skip conditionally
test('mobile only', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'Safari only test');
  // ...
});
```

---

## Summary

- `beforeEach` / `afterEach` / `beforeAll` / `afterAll` hooks share setup and teardown without repetition.
- Custom fixtures extend `test.extend()` and inject reusable objects (like Page Objects) into tests.
- Organise tests into spec files per feature and folders per area.
- `test.describe` creates named groups that appear in test output.
- Tags (`@smoke`, `@regression`) and `--grep` let you run focused subsets of the suite.
