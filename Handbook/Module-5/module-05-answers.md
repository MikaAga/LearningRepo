# Module 5: Answers

## Exercise 1 — Use `beforeEach` to share navigation

```ts
import { test, expect } from '@playwright/test';

test.describe('Application homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8081');
  });

  test('has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Journey Blog');
  });

  test('h1 contains correct text', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Kainos Test Application');
  });
});
```

**Explanation:** `test.beforeEach` runs the provided function before every test in the enclosing `describe` block. Both tests receive the `page` fixture already navigated to `http://localhost:8081`. This eliminates duplicated `goto()` calls and ensures a consistent starting state. If the URL ever changes, you update it in one place.

---

## Exercise 2 — Use `afterAll` for cleanup

```ts
import { test, expect } from '@playwright/test';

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
    });
    expect(response.status()).toBe(201);
    const body = await response.json();
    createdId = body.id;
  });

  test.afterAll(async ({ request }) => {
    if (createdId) {
      const response = await request.delete(`http://localhost:8080/users/${createdId}`);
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
```

```ts
// tests/custom-fixture.spec.ts
import { test, expect } from './fixtures';

test('Add new user button is visible', async ({ userListPage }) => {
  await expect(userListPage.addUserButton).toBeVisible();
});
```

**Explanation:** `test.extend()` merges new fixture definitions with the built-in ones. Inside the fixture function, the `UserListPage` is instantiated and navigated before being handed to the test via `use()`. The test file imports `test` from `./fixtures` instead of `@playwright/test`, gaining access to the custom fixture while keeping the built-in ones. The test signature uses `{ userListPage }` directly, so no `goto()` call is needed inside the test body.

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
  test('GET /users returns 200', async ({ request }) => {
    const response = await request.get('http://localhost:8080/users');
    expect(response.status()).toBe(200);
  });
});

test.describe('UI', () => {
  test('homepage has correct title', async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page).toHaveTitle('Journey Blog');
  });
});
```

**Explanation:** When you run this file the terminal output shows:
```
API > GET /users returns 200
UI > homepage has correct title
```
The group prefix makes it immediately clear which layer is being tested without reading the full test title. In larger suites with dozens of tests per file this is invaluable for navigating output.

---

## Exercise 6 — Tag tests and filter with `--grep`

```ts
// tests/organised.spec.ts
import { test, expect } from '@playwright/test';

test.describe('API', () => {
  test('GET /users returns 200 @smoke', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('http://localhost:8080/users');
    expect(response.status()).toBe(200);
  });
});

test.describe('UI', () => {
  test('homepage has correct title @ui', { tag: '@ui' }, async ({ page }) => {
    await page.goto('http://localhost:8081');
    await expect(page).toHaveTitle('Journey Blog');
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
    });
  });
});
```

Terminal output:
```
Users > API > GET /users returns 200
Users > API > POST /users creates a user
```

**Explanation:** `test.describe` nesting creates a hierarchy that mirrors the application structure — `Users > API` tells you both the feature area and the layer being tested. The full path is shown for each test in the terminal output, making large test suites much easier to navigate.

---

## Exercise 8 — Skip a test conditionally

```ts
import { test, expect } from '@playwright/test';

test('Chromium-only test', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'This test runs on Chromium only');

  await page.goto('http://localhost:8081');
  await expect(page).toHaveTitle('Journey Blog');
});
```

Run on multiple browsers:

```bash
npx playwright test --project=chromium --project=firefox --project=webkit
```

**Explanation:** `test.skip(condition, reason)` skips the test when the condition is `true`. The `browserName` fixture contains the name of the current browser (`"chromium"`, `"firefox"`, or `"webkit"`). When running on Firefox or WebKit the test is marked as skipped in the report with the provided reason message. This is useful for browser-specific behaviour that has not yet been implemented cross-browser, or for features only available in certain engines.
