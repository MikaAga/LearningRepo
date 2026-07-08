# Module 4: Answers

## Exercise 1 — GET request and status assertion

```ts
import { test, expect } from '@playwright/test';

test('GET /users returns 200', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();
});
```

**Explanation:** `request.get()` sends an HTTP GET request and returns an `APIResponse` object. `response.status()` returns the numeric HTTP status code. `response.ok()` is a convenience method that returns `true` for any status in the 200–299 range. Using both gives you a precise assertion (`toBe(200)`) and a readable semantic one (`ok()`).

---

## Exercise 2 — Assert response body fields

```ts
import { test, expect } from '@playwright/test';

test('GET /users body has expected structure', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  const body = await response.json();

  expect(Array.isArray(body)).toBeTruthy();
  if (body.length > 0) {
    expect(body[0]).toHaveProperty('name');
    expect(body[0]).toHaveProperty('email');
  }
});
```

**Explanation:** `response.json()` parses the response body as JSON and returns a plain JavaScript object. `Array.isArray()` confirms the root value is an array rather than an object. `toHaveProperty('name')` checks the key exists on the first element regardless of its value. Wrapping assertions in an `if` guard means the test does not fail on an empty database.

---

## Exercise 3 — Assert response headers

```ts
import { test, expect } from '@playwright/test';

test('GET /users returns JSON content-type', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  const contentType = response.headers()['content-type'];
  expect(contentType).toContain('application/json');
});
```

**Explanation:** `response.headers()` returns an object where all header names are lower-cased. We read `content-type` and use `toContain('application/json')` rather than an exact match because the header often includes additional values like `; charset=utf-8`. A substring check is more resilient to server-side formatting variations.

---

## Exercise 4 — POST request and verify created resource

```ts
import { test, expect } from '@playwright/test';

test('POST /users creates a new user', async ({ request }) => {
  const response = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Test',
      surname: 'User',
      email: 'test.user@example.com',
      position: 'Test Engineer',
    },
  });

  expect(response.status()).toBe(201);

  const body = await response.json();
  expect(body.name).toBe('Test');
  expect(body.id).toBeDefined();
});
```

**Explanation:** The `data` option in `request.post()` accepts a plain object and automatically serialises it to JSON, setting the `Content-Type: application/json` header. A `201 Created` status confirms a resource was created. The server echoes back the request data plus a generated `id`, so we assert both to verify the creation was successful.

---

## Exercise 5 — DELETE request

```ts
import { test, expect } from '@playwright/test';

test('DELETE /users/{id} removes the user', async ({ request }) => {
  // 1. Create a user so we have a valid id to delete
  const createResponse = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Temp',
      surname: 'User',
      email: `temp-${Date.now()}@example.com`,
      position: 'Test Engineer',
    },
  });
  const { id } = await createResponse.json();

  // 2. Delete the user
  const deleteResponse = await request.delete(`http://localhost:8080/users/${id}`);
  expect(deleteResponse.status()).toBe(200);
});
```

**Explanation:** Rather than relying on a pre-existing record, the test first creates a user so it controls the `id`. Using `Date.now()` in the email keeps addresses unique across test runs and avoids conflicts. Destructuring `{ id }` from the create response is cleaner than `body.id`. A `200` status on DELETE confirms the server removed the record.

---

## Exercise 6 — GET a user by ID

```ts
import { test, expect } from '@playwright/test';

test('GET /users/{id} returns the created user', async ({ request }) => {
  // 1. Create a user and capture the returned id
  const createResponse = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Jane',
      surname: 'Doe',
      email: `jane-${Date.now()}@example.com`,
      position: 'Business Analyst',
    },
  });
  const created = await createResponse.json();

  // 2. Fetch by id
  const getResponse = await request.get(`http://localhost:8080/users/${created.id}`);
  expect(getResponse.status()).toBe(200);

  const body = await getResponse.json();
  expect(body.id).toBe(created.id);
  expect(body).toHaveProperty('email');
});
```

**Explanation:** Creating the user inside the test makes it self-contained — no dependency on pre-existing data. The `id` returned by the POST is used to construct the GET URL, then we confirm the fetched user's `id` matches. `toHaveProperty('email')` verifies the field exists without coupling the assertion to a specific value.

---

## Exercise 7 — Combine API setup with a UI assertion

```ts
import { test, expect } from '@playwright/test';

test('user created via API appears in the UI table', async ({ page, request }) => {
  // 1. Create a user with a unique email
  const email = `playwright-${Date.now()}@example.com`;
  const createResponse = await request.post('http://localhost:8080/users', {
    data: { name: 'Test', surname: 'User', email, position: 'Test Engineer' },
  });
  expect(createResponse.status()).toBe(201);

  // 2. Open the UI
  await page.goto('http://localhost:8081');

  // 3. Assert the email is visible in the users table
  await expect(page.locator('#users-table')).toContainText(email);
});
```

**Explanation:** Using `Date.now()` in the email guarantees uniqueness across parallel test runs — no two tests will create the same address. The API call is much faster than navigating a form via the browser, so the test stays quick while still exercising the full stack. `toContainText(email)` on the table locator confirms the UI fetched and rendered the newly created record.

---

## Exercise 8 — Define a User interface and type a GET response

```ts
// tests/models/User.ts
export interface User {
  id?: string;
  name: string;
  surname: string;
  email: string;
  position: string;
}
```

```ts
// tests/users-api.spec.ts
import { test, expect } from '@playwright/test';
import { User } from './models/User';

test('GET /users response is typed as User[]', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  const users = await response.json() as User[];

  expect(Array.isArray(users)).toBeTruthy();

  if (users.length > 0) {
    const firstUser: User = users[0];
    expect(firstUser.email).toContain('@');
    expect(firstUser.name).toBeDefined();
  }
});
```

**Explanation:** Casting with `as User[]` tells TypeScript the shape of the parsed JSON. From that point, accessing `firstUser.email` or `firstUser.name` is type-checked — a typo like `firstUser.eamil` is caught at compile time rather than producing a silent `undefined` at runtime. Storing the first element in a `const firstUser: User` variable makes the type annotation explicit and the intent of the test clear.

---

## Exercise 9 — Use the User interface as a POST request body

```ts
// tests/users-api.spec.ts
import { test, expect } from '@playwright/test';
import { User } from './models/User';

test('POST /users using a typed User object', async ({ request }) => {
  const newUser: User = {
    name: 'Jane',
    surname: 'Doe',
    email: `jane-${Date.now()}@example.com`,
    position: 'Test Engineer',
  };

  const response = await request.post('http://localhost:8080/users', {
    data: newUser,
  });

  expect(response.status()).toBe(201);

  const created = await response.json() as User;
  expect(created.id).toBeDefined();
  expect(created.email).toBe(newUser.email);
  expect(created.name).toBe(newUser.name);
});
```

**Explanation:** Constructing the request body as a typed `User` object means TypeScript enforces the correct fields — passing `{ userName: 'Jane' }` would be a compile error. Playwright's `request.post()` serialises the object to JSON automatically. The response is cast to `User` so the assertions `created.email` and `created.name` are also type-safe. Comparing `created.email` against `newUser.email` (rather than a string literal) keeps the test DRY: if the email changes, only the `newUser` definition needs updating.

---

## Exercise 10 — Create a `UserApiService` class

```ts
// tests/services/UserApiService.ts
import { APIRequestContext } from '@playwright/test';
import { User } from '../models/User';

export class UserApiService {
  private readonly baseUrl = 'http://localhost:8080/users';

  constructor(private readonly request: APIRequestContext) {}

  async getAll(): Promise<User[]> {
    const response = await this.request.get(this.baseUrl);
    return (await response.json()) as User[];
  }

  async getById(id: string): Promise<User> {
    const response = await this.request.get(`${this.baseUrl}/${id}`);
    return (await response.json()) as User;
  }

  async create(user: Omit<User, 'id'>): Promise<User> {
    const response = await this.request.post(this.baseUrl, { data: user });
    return (await response.json()) as User;
  }

  async delete(id: string): Promise<void> {
    await this.request.delete(`${this.baseUrl}/${id}`);
  }
}
```

**Explanation:** The service follows the same principle as a Page Object — it encapsulates *how* HTTP calls are made so that tests only care about *what* they verify. Storing `baseUrl` as a private field means changing the endpoint requires one edit, not a search-and-replace across every test. `Omit<User, 'id'>` is used for the `create` parameter because the server generates the `id` and it must not be included in the request body. Each method awaits `response.json()` and casts it to the correct type so callers get a fully typed return value with no `any` leaking out of the service.

---

## Exercise 11 — Use `UserApiService` in tests

```ts
// tests/users.api.spec.ts
import { test, expect } from '@playwright/test';
import { UserApiService } from './services/UserApiService';
import { User } from './models/User';

test.describe('Users API', () => {
  let userService: UserApiService;

  test.beforeEach(async ({ request }) => {
    userService = new UserApiService(request);
  });

  test('getAll returns a non-empty list', async () => {
    const users = await userService.getAll();

    expect(users.length).toBeGreaterThan(0);
    expect(users[0].email).toContain('@');
  });

  test('create then delete a user', async () => {
    const newUser: Omit<User, 'id'> = {
      name: 'Jane',
      surname: 'Doe',
      email: `jane.${Date.now()}@example.com`,
      position: 'QA Engineer',
    };

    const created = await userService.create(newUser);

    expect(created.id).toBeDefined();
    expect(created.email).toBe(newUser.email);

    await userService.delete(created.id!);
  });
});
```

**Explanation:** Declaring `userService` outside `beforeEach` and assigning it inside keeps the variable accessible to all tests in the `describe` block. The `request` fixture passed to `beforeEach` is scoped to each test, so each test gets its own `APIRequestContext` — preventing auth state or session bleed between tests. Neither test body contains a `request.get(...)` or `request.post(...)` call; all HTTP details are hidden inside `UserApiService`, making the intent of each test immediately clear from its method calls alone. The `created.id!` non-null assertion is safe here because the preceding `expect(created.id).toBeDefined()` would have already failed the test if `id` were absent.
