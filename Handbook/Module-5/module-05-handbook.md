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

### Example: `beforeEach` and `afterEach` to create and clean up test data per test

```ts
import { test, expect } from '@playwright/test';

test.describe('User verification', () => {
  let userId: number;

  test.beforeEach(async ({ request }) => {
    // Create a new user before each test
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: 'Test',
        surname: 'User',
        email: `test-${Date.now()}-${Math.random()}@example.com`,
        position: 'Tester',
      },
    });
    const body = await response.json();
    userId = body.id;
  });

  test('user can be retrieved by GET', async ({ request }) => {
    const response = await request.get(`http://localhost:8080/users/${userId}`);
    expect(response.status()).toBe(200);
    const user = await response.json();
    expect(user.id).toBe(userId);
  });

  test('user email is set correctly', async ({ request }) => {
    const response = await request.get(`http://localhost:8080/users/${userId}`);
    const user = await response.json();
    expect(user.email).toContain('test-');
  });

  test.afterEach(async ({ request }) => {
    // Clean up the user after each test
    if (userId) {
      await request.delete(`http://localhost:8080/users/${userId}`);
    }
  });
});
```

**Key difference:** `beforeEach` / `afterEach` run **before and after every test** in the block. This is useful when each test needs its own fresh test data that is completely independent from other tests. In this example, a new user is created and then immediately deleted for each test, ensuring isolation.

### Example: `beforeAll` and `afterAll` to seed shared data once

Please note that current API is not supporting this scenario, it's only for showcase purpose.

```ts
import { test, expect } from '@playwright/test';

test.describe('Duplicate user prevention', () => {
  let seedUserId: number;
  const seedEmail = `seed-${Date.now()}@example.com`;
  const seedName = 'Seed';
  const seedSurname = 'User';

  test.beforeAll(async ({ request }) => {
    // Create one user before all tests run — it persists across all tests in this block
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: seedName,
        surname: seedSurname,
        email: seedEmail,
        position: 'Test Engineer',
      },
    });
    const body = await response.json();
    seedUserId = body.id;
  });

  test('cannot create user with duplicate email', async ({ request }) => {
    // Try to create a user with the same email as the seeded user
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: 'Different',
        surname: 'Name',
        email: seedEmail, // Same email as seed
        position: 'Tester',
      },
    });
    // Assuming the API rejects duplicate emails with 409 Conflict
    expect(response.status()).toBe(404);
  });

  test.afterAll(async ({ request }) => {
    // Clean up the seeded user once after all tests in this block complete
    if (seedUserId) {
      await request.delete(`http://localhost:8080/users/${seedUserId}`);
    }
  });
});
```

**Key difference:** `beforeAll` / `afterAll` run **once per describe block**, not per test. This is useful when multiple tests need to validate behaviour against the same piece of data. In this example, we create a single user once, then run multiple tests to verify that the system rejects attempts to create duplicate users with the same email or name-surname combination. The seeded user persists through all tests and is cleaned up only once at the end.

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
    await use(examplePage); // provide the fixture to the test
    // teardown code here if needed
  },
});
```

```ts
// tests/example.spec.ts
import { test } from './fixtures';
import { expect } from '@playwright/test';

test('custom fixture provides page object', async ({ examplePage }) => {
  await expect(examplePage.heading).toBeVisible();
});
```

### Custom Fixtures with Data Objects

Fixtures are not limited to page objects — they are equally useful for providing **typed test data**. Defining a `testUser` fixture gives every test a consistent, reusable user object without repeating the same literal values.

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
      email: `jane-${Date.now()}@example.com`, // unique per test run
      position: 'Test Engineer',
    };
    await use(user);
  },
});

export { expect } from '@playwright/test';
```

The `testUser` fixture is now available to any test that imports from `fixtures.ts`:

```ts
// tests/ui/add-user.spec.ts
import { test, expect } from '../fixtures';
import { AddUserPage } from '../pages/AddUserPage';

test('form accepts valid user data', async ({ page, testUser }) => {
  const addUserPage = new AddUserPage(page);
  await addUserPage.goto();
  await addUserPage.fillForm(testUser);    // testUser is already typed as User
  await addUserPage.clickCreateUser();
  await expect(page).toHaveURL('http://localhost:8081/');
});
```

```ts
// tests/api/users.spec.ts
import { test, expect } from '../fixtures';
import { User } from '../models/User';

test('POST /users creates the user', async ({ request, testUser }) => {
  const response = await request.post('http://localhost:8080/users', {
    data: testUser,
  });

  expect(response.status()).toBe(201);

  const created = await response.json() as User;
  expect(created.name).toBe(testUser.name);
  expect(created.email).toBe(testUser.email);
});
```

**Benefits:**
- **Single source of truth** — change the default test user in one place and every test that uses `testUser` picks up the change automatically.
- **No repeated literals** — fields like `'Test Engineer'` are not scattered across dozens of test files.
- **Unique data per run** — using `Date.now()` in the email inside the fixture ensures each test gets a fresh address, preventing conflicts when tests run in parallel.
- **Type safety** — because the fixture is typed as `User`, passing `testUser` to `fillForm(data: User)` or `request.post({ data: testUser })` is checked by TypeScript at compile time.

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
  ui/
    login.spec.ts
    search.spec.ts
  api/
    posts.spec.ts
    users.spec.ts
fixtures/
  fixture.ts
api/
  user.service.ts
models/
  user.ts
utils/
  date.util.ts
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

### Scoping Hooks to a `describe` Block

Hooks placed **inside** a `test.describe` only run for tests within that block. This lets different groups of tests have independent setup and teardown without interfering with each other.

```ts
import { test, expect } from '@playwright/test';

test.describe('User list', () => {
  let userId: string;

  test.beforeAll(async ({ request }) => {
    // Runs once before all tests in this describe — seed data
    const response = await request.post('http://localhost:8080/users', {
      data: { name: 'Seed', surname: 'User', email: `seed-${Date.now()}@example.com`, position: 'Test Engineer' },
    });
    const body = await response.json();
    userId = body.id;
  });

  test.beforeEach(async ({ page }) => {
    // Runs before every test in this describe — navigate to the list
    await page.goto('http://localhost:8081');
  });

  test.afterEach(async ({ page }) => {
    // Runs after every test in this describe — take a screenshot on any state
    await page.screenshot({ path: 'screenshots/after-test.png' });
  });

  test.afterAll(async ({ request }) => {
    // Runs once after all tests in this describe — clean up seeded data
    await request.delete(`http://localhost:8080/users/${userId}`);
  });

  test('users table is visible', async ({ page }) => {
    await expect(page.locator('#users-table')).toBeVisible();
  });

  test('seeded user appears in the list', async ({ page }) => {
    await expect(page.locator('#users-table')).toContainText('Seed');
  });
});
```

**Scoping rules:**
- Hooks inside a `describe` apply **only to tests within that describe** — they do not affect tests in sibling or parent describe blocks.
- `beforeAll` / `afterAll` run **once per describe block**, not once per test.
- `beforeEach` / `afterEach` run **for every individual test** inside the block.
- Hooks in an outer `describe` also run for tests in nested `describe` blocks.

### Nested `test.describe`

`test.describe` blocks can be nested to reflect the structure of the application. Hooks at each level compose — an outer `beforeEach` runs before the inner `beforeEach`.

```ts
import { test, expect } from '@playwright/test';

test.describe('Users', () => {
  // Outer beforeEach — runs before every test in Users and all nested describes
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8081');
  });

  test('home page is accessible', async ({ page }) => {
    await expect(page).toHaveURL('http://localhost:8081/');
  });

  test.describe('Add user form', () => {
    // Inner beforeEach — runs after the outer beforeEach for tests in this block
    test.beforeEach(async ({ page }) => {
      await page.getByRole('link', { name: 'Add new user' }).click();
    });

    test('form heading is visible', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Add new user' })).toBeVisible();
    });

    test('validation error appears on empty submit', async ({ page }) => {
      await page.getByRole('button', { name: 'Create user' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
    });
  });
});
```

For the two tests inside `Add user form`, the execution order per test is:

```
outer beforeEach → goto('http://localhost:8081')
inner beforeEach → click 'Add new user'
test body
```

Terminal output mirrors the nesting:
```
Users > home page is accessible
Users > Add user form > form heading is visible
Users > Add user form > validation error appears on empty submit
```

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

## 4. Focusing and Skipping Tests

### Theory

During development you often need to run a single test or describe block in isolation, or temporarily exclude a test that is known to be broken. Playwright provides `.only` and `.skip` modifiers for both individual tests and describe blocks.

### `test.only` and `test.describe.only`

Appending `.only` makes Playwright run **only** the marked tests within the current file. Everything else in the file is skipped.

```ts
import { test, expect } from '@playwright/test';

// Only this test runs — all other tests in the file are skipped
test.only('focused test', async ({ page }) => {
  await page.goto('http://localhost:8081');
  await expect(page.locator('#users-table')).toBeVisible();
});

test('this test is skipped while .only is present', async ({ page }) => {
  // ...
});
```

`test.describe.only` does the same at the describe level — all tests inside the marked block run, all tests outside it are skipped.

```ts
test.describe.only('Add user form', () => {
  // Only tests inside here run
  test('heading is visible', async ({ page }) => { ... });
  test('validation error on empty submit', async ({ page }) => { ... });
});

test.describe('User list', () => {
  // Skipped while .only is present above
  test('table is visible', async ({ page }) => { ... });
});
```

> **Warning:** Never commit `.only` to version control — it will silently prevent the rest of the suite from running in CI.

### `test.skip` and `test.describe.skip`

`.skip` marks a test or block as intentionally excluded. Skipped tests appear in the report with a skip status rather than simply disappearing.

```ts
// Skip unconditionally — useful for a known broken test
test.skip('known bug #123 — broken until fix is deployed', async ({ page }) => {
  // ...
});

// Skip an entire describe block
test.describe.skip('Feature not yet implemented', () => {
  test('placeholder test A', async ({ page }) => { ... });
  test('placeholder test B', async ({ page }) => { ... });
});
```

### Conditional Skip

Pass a boolean condition and a reason string to skip a test only in certain circumstances — for example when running on a specific browser or environment.

```ts
import { test, expect } from '@playwright/test';

test('Chromium-only feature', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'This feature is Chromium-only');

  await page.goto('http://localhost:8081');
  await expect(page.locator('#users-table')).toBeVisible();
});
```

The reason string appears in the test report, making it clear to the team why the test was skipped rather than leaving them to guess.

### When to Use Each

| Modifier | Use case |
|---|---|
| `test.only` | Temporarily focus on one test while developing or debugging |
| `test.describe.only` | Focus on one feature area while ignoring the rest of the file |
| `test.skip` | Known bug, pending feature, or test that needs rework |
| `test.skip(condition, reason)` | Browser-specific, environment-specific, or data-dependent exclusions |

---

## Summary

- `beforeEach` / `afterEach` / `beforeAll` / `afterAll` hooks share setup and teardown without repetition.
- Custom fixtures extend `test.extend()` and inject reusable objects (like Page Objects) into tests.
- Organise tests into spec files per feature and folders per area.
- `test.describe` creates named groups that appear in test output; hooks scoped inside a `describe` only affect tests in that block.
- Tags (`@smoke`, `@regression`) and `--grep` let you run focused subsets of the suite.
- Use `.only` to focus during development and `.skip` to exclude known failures — never commit `.only` to CI.
