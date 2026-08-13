# Module 5: Answers

## Exercise 1 — Use `beforeEach` to share navigation

```ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test.describe('Example.com page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://example.com');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Example Domain');
  });

  test('h1 contains correct text', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Example Domain');
=======
test.describe('Application homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8081');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Journey Blog');
  });

  test('h1 contains correct text', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Kainos Test Application');
>>>>>>> Stashed changes
  });
});
```

<<<<<<< Updated upstream
**Explanation:** `test.beforeEach` runs the provided function before every test in the enclosing `describe` block. Both tests receive the `page` fixture already navigated to `https://example.com`. This eliminates duplicated `goto()` calls and ensures a consistent starting state. If the URL ever changes, you update it in one place.
=======
**Explanation:** `test.beforeEach` runs the provided function before every test in the enclosing `describe` block. Both tests receive the `page` fixture already navigated to `http://localhost:8081`. This eliminates duplicated `goto()` calls and ensures a consistent starting state. If the URL ever changes, you update it in one place.
>>>>>>> Stashed changes

---

## Exercise 2 — Use `afterAll` for cleanup

```ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test.describe('Post lifecycle', () => {
  let createdId: number;

  test('creates a post via POST', async ({ request }) => {
    const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
      data: { title: 'Cleanup Test', body: 'Will be deleted', userId: 1 },
=======
test.describe('User lifecycle', () => {
  let createdId: number;

  test('creates a user via POST', async ({ request }) => {
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: 'Cleanup',
        surname: 'Test',
        email: `cleanup-${Date.now()}@example.com`,
        position: 'Tester',
      },
>>>>>>> Stashed changes
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    createdId = body.id;
  });

  test.afterAll(async ({ request }) => {
    if (createdId) {
<<<<<<< Updated upstream
      const response = await request.delete(
        `https://jsonplaceholder.typicode.com/posts/${createdId}`
      );
=======
      const response = await request.delete(`http://localhost:8080/users/${createdId}`);
>>>>>>> Stashed changes
      expect(response.status()).toBe(200);
    }
  });
});
```

**Explanation:** `test.afterAll` runs once after all tests in the `describe` block complete. The `createdId` variable is declared in the `describe` scope so both the test and the hook can access it. This pattern ensures test data is cleaned up even if a later test fails, preventing test pollution in environments with persistent state.

---

## Exercise 3 — Create a custom fixture

```ts
// tests/fixtures.ts
<<<<<<< Updated upstream
import { test as base, expect } from '@playwright/test';

// Simplified inline Page Object for this exercise
class ExamplePage {
  constructor(private page: import('@playwright/test').Page) {}
  readonly heading = this.page.locator('h1');
  async goto() { await this.page.goto('https://example.com'); }
}

type MyFixtures = { examplePage: ExamplePage };

export const test = base.extend<MyFixtures>({
  examplePage: async ({ page }, use) => {
    const ep = new ExamplePage(page);
    await ep.goto();
    await use(ep);
  },
});

export { expect };
=======
import { test as base } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

type MyFixtures = { userListPage: UserListPage };

export const test = base.extend<MyFixtures>({
  userListPage: async ({ page }, use) => {
    const ul = new UserListPage(page);
    await ul.goto();
    await use(ul);
  },
});

export { expect } from '@playwright/test';
>>>>>>> Stashed changes
```

```ts
// tests/custom-fixture.spec.ts
import { test, expect } from './fixtures';

<<<<<<< Updated upstream
test('heading is visible via custom fixture', async ({ examplePage }) => {
  await expect(examplePage.heading).toBeVisible();
  await expect(examplePage.heading).toHaveText('Example Domain');
});
```

**Explanation:** `test.extend()` merges new fixture definitions with the built-in ones. Inside the fixture function, call `use(value)` to provide the fixture to the test and optionally run teardown code after `use` returns. The test file imports `test` from `./fixtures` instead of `@playwright/test`, gaining access to the custom fixture while keeping the built-in ones.
=======
test('Add new user button is visible', async ({ userListPage }) => {
  await expect(userListPage.addUserButton).toBeVisible();
});
```

**Explanation:** `test.extend()` merges new fixture definitions with the built-in ones. Inside the fixture function, the `UserListPage` is instantiated and navigated before being handed to the test via `use()`. The test file imports `test` from `./fixtures` instead of `@playwright/test`, gaining access to the custom fixture while keeping the built-in ones. The test signature uses `{ userListPage }` directly, so no `goto()` call is needed inside the test body.
>>>>>>> Stashed changes

---

## Exercise 4 — Create a data fixture

```ts
// tests/fixtures.ts
import { test as base } from '@playwright/test';
import { User } from './models/User';

type MyFixtures = {
  testUser: User;
};

export const test = base.extend<MyFixtures>({
  testUser: async ({}, use) => {
    const user: User = {
      name: 'Jane',
      surname: 'Doe',
      email: `jane-${Date.now()}@example.com`,
      position: 'Test Engineer',
    };
    await use(user);
  },
});

export { expect } from '@playwright/test';
```

```ts
// tests/api/users.spec.ts
import { test, expect } from '../fixtures';
import { User } from '../models/User';

test('POST /users using testUser fixture', async ({ request, testUser }) => {
  const response = await request.post('http://localhost:8080/users', {
    data: testUser,
  });

  expect(response.status()).toBe(201);

  const created = await response.json() as User;
  expect(created.email).toBe(testUser.email);
  expect(created.name).toBe(testUser.name);
});
```

**Explanation:** The fixture function receives `{}` as its first argument because `testUser` does not depend on any other fixture. The `User` object is constructed fresh for each test execution, so `Date.now()` is evaluated anew each time — keeping email addresses unique across parallel runs. Any test that imports `test` from `fixtures.ts` can request `testUser` alongside built-in fixtures like `request` or `page`; Playwright merges them transparently. Because the fixture is typed as `User`, references like `testUser.email` in both the request body and the assertion are checked by TypeScript at compile time.

---

## Exercise 5 — Organise tests with `test.describe`

```ts
// tests/organised.spec.ts
import { test, expect } from '@playwright/test';

test.describe('API', () => {
<<<<<<< Updated upstream
  test('GET /posts/1 returns 200', async ({ request }) => {
    const response = await request.get('https://jsonplaceholder.typicode.com/posts/1');
=======
  test('GET /users returns 200', async ({ request }) => {
    const response = await request.get('http://localhost:8080/users');
>>>>>>> Stashed changes
    expect(response.status()).toBe(200);
  });
});

test.describe('UI', () => {
<<<<<<< Updated upstream
  test('example.com has correct title', async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle('Example Domain');
=======
  test('homepage has correct title', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page).toHaveTitle('Journey Blog');
>>>>>>> Stashed changes
  });
});
```

**Explanation:** When you run this file the terminal output shows:
```
<<<<<<< Updated upstream
API > GET /posts/1 returns 200
UI > example.com has correct title
=======
API > GET /users returns 200
UI > homepage has correct title
>>>>>>> Stashed changes
```
The group prefix makes it immediately clear which layer is being tested without reading the full test title. In larger suites with dozens of tests per file this is invaluable for navigating output.

---

## Exercise 6 — Tag tests and filter with `--grep`

```ts
// tests/organised.spec.ts
import { test, expect } from '@playwright/test';

test.describe('API', () => {
<<<<<<< Updated upstream
  test('GET /posts/1 returns 200 @smoke', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('https://jsonplaceholder.typicode.com/posts/1');
=======
  test('GET /users returns 200 @smoke', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('http://localhost:8080/users');
>>>>>>> Stashed changes
    expect(response.status()).toBe(200);
  });
});

test.describe('UI', () => {
<<<<<<< Updated upstream
  test('example.com has correct title @ui', { tag: '@ui' }, async ({ page }) => {
    await page.goto('https://example.com');
    await expect(page).toHaveTitle('Example Domain');
=======
  test('homepage has correct title @ui', { tag: '@ui' }, async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page).toHaveTitle('Journey Blog');
>>>>>>> Stashed changes
  });
});
```

Run only smoke tests:

```bash
npx playwright test --grep @smoke
```

**Explanation:** The `tag` option (Playwright 1.42+) is the canonical way to add tags — it appears in reports and is queryable with `--grep`. The `@smoke` naming convention is a community standard: smoke tests are fast, critical tests run on every deployment. Running `--grep @smoke` filters the suite to only matching tests, dramatically reducing CI runtime for quick feedback loops.

---

## Exercise 7 — Nested `test.describe`

```ts
import { test, expect } from '@playwright/test';

<<<<<<< Updated upstream
test.describe('Products', () => {
  test.describe('Search', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('https://practicesoftwaretesting.com');
    });

    test('finds results for "Hammer"', async ({ page }) => {
      await page.getByPlaceholder('Search').fill('Hammer');
      await page.getByPlaceholder('Search').press('Enter');
      await expect(page.locator('[data-test="product-name"]').first()).toBeVisible();
    });

    test('finds results for "Pliers"', async ({ page }) => {
      await page.getByPlaceholder('Search').fill('Pliers');
      await page.getByPlaceholder('Search').press('Enter');
      await expect(page.locator('[data-test="product-name"]').first()).toBeVisible();
=======
test.describe('Users', () => {
  test.describe('API', () => {
    test('GET /users returns 200', async ({ request }) => {
      const response = await request.get('http://localhost:8080/users');
      expect(response.status()).toBe(200);
    });

    test('POST /users creates a user', async ({ request }) => {
      const response = await request.post('http://localhost:8080/users', {
        data: {
          name: 'Nested',
          surname: 'Test',
          email: `nested-${Date.now()}@example.com`,
          position: 'Tester',
        },
      });
      expect(response.status()).toBe(201);
>>>>>>> Stashed changes
    });
  });
});
```

Terminal output:
```
<<<<<<< Updated upstream
Products > Search > finds results for "Hammer"
Products > Search > finds results for "Pliers"
```

**Explanation:** `beforeEach` in a nested `describe` only applies to tests within that nested block, not the outer one. Nesting creates a hierarchy that mirrors the application structure — `Products > Search` tells you both the feature area and the specific behaviour being tested. This makes large test suites much easier to navigate.
=======
Users > API > GET /users returns 200
Users > API > POST /users creates a user
```

**Explanation:** `test.describe` nesting creates a hierarchy that mirrors the application structure — `Users > API` tells you both the feature area and the layer being tested. The full path is shown for each test in the terminal output, making large test suites much easier to navigate.
>>>>>>> Stashed changes

---

## Exercise 8 — Skip a test conditionally

```ts
import { test, expect } from '@playwright/test';

test('Chromium-only test', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'This test runs on Chromium only');

<<<<<<< Updated upstream
  await page.goto('https://example.com');
  await expect(page).toHaveTitle('Example Domain');
=======
  await page.goto('http://localhost:8081');
  await expect(page).toHaveTitle('Journey Blog');
>>>>>>> Stashed changes
});
```

Run on multiple browsers:

```bash
npx playwright test --project=chromium --project=firefox --project=webkit
```

**Explanation:** `test.skip(condition, reason)` skips the test when the condition is `true`. The `browserName` fixture contains the name of the current browser (`"chromium"`, `"firefox"`, or `"webkit"`). When running on Firefox or WebKit the test is marked as skipped in the report with the provided reason message. This is useful for browser-specific behaviour that has not yet been implemented cross-browser, or for features only available in certain engines.
