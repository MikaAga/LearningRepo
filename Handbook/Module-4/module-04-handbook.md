# Module 4: API Testing with Playwright

## Introduction

Playwright is not just a browser automation tool — it includes a powerful HTTP client for testing REST APIs directly, without a browser. In this module you will learn how to make API requests, assert responses, and combine API calls with UI tests for more efficient and reliable test scenarios.

---

## 1. Introduction to API Testing with `request` Context

### Theory

Playwright exposes an `APIRequestContext` object that lets you send HTTP requests and inspect responses. In tests you access it via the `request` fixture.

**Why test APIs?**
- Faster than UI tests — no browser rendering.
- Pinpoints backend bugs independently of the frontend.
- Useful for setting up or tearing down test data (seeding).

### The `request` Fixture

```ts
import { test, expect } from '@playwright/test';

test('API request example', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/todos/1');
  expect(response.status()).toBe(200);
});
```

The `request` fixture is automatically created and disposed by Playwright. It shares no cookies or auth state with the `page` fixture by default.

### Standalone API Request Context

You can also create a standalone context without a test, e.g. in `globalSetup`:

```ts
import { request } from '@playwright/test';

const apiContext = await request.newContext({
  baseURL: 'https://jsonplaceholder.typicode.com',
});
```

---

## 2. Making GET, POST, PUT, and DELETE Requests

### Theory

| Method | Use case |
|---|---|
| `GET` | Retrieve a resource |
| `POST` | Create a new resource |
| `PUT` | Replace an existing resource |
| `DELETE` | Remove a resource |

We will use [JSONPlaceholder](https://jsonplaceholder.typicode.com) — a free public fake REST API — for all examples. 

**PLEASE NOTE:** In the exercises we are going to use API of the Test Application.

### GET Request

```ts
import { test, expect } from '@playwright/test';

test('GET single todo', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/todos/1');
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(body.id).toBe(1);
  expect(body).toHaveProperty('title');
});
```

### POST Request

```ts
import { test, expect } from '@playwright/test';

test('POST create a new post', async ({ request }) => {
  const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
    data: {
      title: 'Playwright API Test',
      body: 'Testing with Playwright request context',
      userId: 1,
    },
  });

  expect(response.status()).toBe(201);
  const body = await response.json();
  expect(body.title).toBe('Playwright API Test');
  expect(body.id).toBeDefined();
});
```

### PUT Request

```ts
import { test, expect } from '@playwright/test';

test('PUT update a post', async ({ request }) => {
  const response = await request.put('https://jsonplaceholder.typicode.com/posts/1', {
    data: {
      id: 1,
      title: 'Updated Title',
      body: 'Updated body content',
      userId: 1,
    },
  });

  expect(response.status()).toBe(200);
  const body = await response.json();
  expect(body.title).toBe('Updated Title');
});
```

### DELETE Request

```ts
import { test, expect } from '@playwright/test';

test('DELETE a post', async ({ request }) => {
  const response = await request.delete('https://jsonplaceholder.typicode.com/posts/1');
  expect(response.status()).toBe(200);
});
```

---

## 3. Asserting API Responses

### Theory

A well-rounded API test checks:
- **Status code** — did the server respond correctly?
- **Response body** — is the data correct?
- **Headers** — is the content type what you expect?

### Status Code

```ts
expect(response.status()).toBe(200);
expect(response.ok()).toBeTruthy(); // true for 200-299
```

### Response Body

```ts
const body = await response.json(); // parse JSON body
expect(body.id).toBe(1);
expect(body.title).toContain('sunt');
expect(body).toHaveProperty('completed', false);
```

### Headers

```ts
expect(response.headers()['content-type']).toContain('application/json');
```

### Full Example

```ts
import { test, expect } from '@playwright/test';

test('GET list of users — full assertion', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/users');

  // Status
  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  // Headers
  expect(response.headers()['content-type']).toContain('application/json');

  // Body
  const users = await response.json();
  expect(Array.isArray(users)).toBeTruthy();
  expect(users.length).toBeGreaterThan(0);
  expect(users[0]).toHaveProperty('email');
});
```

---

## 4. Combining UI and API Testing

### Theory

A common pattern is to use the API to **set up test data** before a UI test, or to **verify the result** of a UI action at the API level. This gives you:

- Faster setup (no need to click through a UI form to create data).
- More reliable verification (the API response is the ground truth).

In the Test Application:
- API runs on `http://localhost:8080`.
- Frontend runs on `http://localhost:8081`.

### Pattern 1: Create user via API, verify in UI

```ts
import { test, expect } from '@playwright/test';

test('user created via API is visible on the users list page', async ({ page, request }) => {
  // 1. Create a user directly through the backend API
  const uniqueEmail = `api.ui.${Date.now()}@example.com`;
  const createUserResponse = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Anna',
      surname: 'API',
      email: uniqueEmail,
      position: 'Test Engineer',
    },
  });
  expect(createUserResponse.status()).toBe(202);
  const createdUser = await createUserResponse.json() as { id: string };

  // 2. Open the frontend and verify the created user is rendered in the table
  await page.goto('http://localhost:8081');

  const createdRow = page.locator('#users-table-body tr', { hasText: uniqueEmail });
  await expect(createdRow).toBeVisible();
  await expect(createdRow).toContainText('Anna');

  // 3. Cleanup test data
  await request.delete(`http://localhost:8080/users/${createdUser.id}`);
});
```

### Pattern 2: Update user via UI, verify via API

```ts
import { test, expect } from '@playwright/test';

test('user updated in UI has updated data in API', async ({ page, request }) => {
  // 1. Create a user via API (test setup)
  const uniqueEmail = `ui.api.${Date.now()}@example.com`;
  const createResponse = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Before',
      surname: 'Update',
      email: uniqueEmail,
      position: 'Junior Developer',
    },
  });
  expect(createResponse.status()).toBe(202);
  const created = await createResponse.json() as { id: string };

  // 2. Update this user through the UI form
  await page.goto(`http://localhost:8081/update-user.html?id=${created.id}`);
  await page.locator('#name').fill('After');
  await page.locator('#surname').fill('Update');
  await page.locator('#email').fill(uniqueEmail);
  await page.locator('#position').selectOption('Senior Developer');
  await page.getByRole('button', { name: 'Update user' }).click();

  // 3. Verify persisted data via API
  const getResponse = await request.get(`http://localhost:8080/users/${created.id}`);
  expect(getResponse.status()).toBe(200);
  const user = await getResponse.json() as {
    id: string;
    name: string;
    surname: string;
    email: string;
    position: string;
  };

  expect(user.name).toBe('After');
  expect(user.surname).toBe('Update');
  expect(user.email).toBe(uniqueEmail);
  expect(user.position).toBe('Senior Developer');

  // 4. Cleanup
  await request.delete(`http://localhost:8080/users/${created.id}`);
});
```

### Using `baseURL` in Config for APIs

In `playwright.config.ts` you can set a `baseURL` for the `request` context separately:

```ts
export default defineConfig({
  use: {
    baseURL: 'http://localhost:8080',
  },
});
```

Then in tests:

```ts
const response = await request.get('/users'); // relative URL
```

---

## 5. Typing API Responses with Data Models

### Theory

When you call `response.json()`, Playwright returns `any` by default. Working with untyped data means TypeScript cannot catch typos in property names and your IDE offers no autocomplete.

By defining a TypeScript **interface** that matches the API response shape you get:
- **Type safety** — the compiler catches mistakes like `user.eamil` instead of `user.email`.
- **Autocomplete** — your IDE knows what properties are available.
- **Self-documenting tests** — the interface makes the expected data structure explicit.

The same interface can be used both to type the **response** you read and to construct the **request body** you send.

### Defining a Data Model

```ts
// tests/models/User.ts
export interface User {
  id?: string;       // optional — not present on outgoing create requests
  name: string;
  surname: string;
  email: string;
  position: string;
}
```

### Typing a GET Response

Cast the parsed JSON to your interface with `as`. TypeScript will then enforce property access throughout the test.

```ts
import { test, expect } from '@playwright/test';
import { User } from './models/User';

test('GET /users returns typed users', async ({ request }) => {
  const response = await request.get('http://localhost:8080/users');
  const users = await response.json() as User[];

  expect(users.length).toBeGreaterThan(0);

  // TypeScript now knows every element is a User
  const first: User = users[0];
  expect(first.email).toContain('@');
  expect(first.name).toBeDefined();
});
```

### Using a Data Model as a Request Body

Pass a typed object directly to the `data` option — Playwright serialises it to JSON automatically.

```ts
import { test, expect } from '@playwright/test';
import { User } from './models/User';

test('POST /users using a typed User object', async ({ request }) => {
  const newUser: User = {
    name: 'Jane',
    surname: 'Doe',
    email: 'jane.doe@example.com',
    position: 'Test Engineer',
  };

  const response = await request.post('http://localhost:8080/users', {
    data: newUser,   // typed object — no risk of sending the wrong shape
  });

  expect(response.status()).toBe(201);

  const created = await response.json() as User;
  expect(created.id).toBeDefined();       // server assigned an id
  expect(created.email).toBe(newUser.email);
});
```

**Why this matters:** If the `User` interface changes (e.g. `position` is renamed to `role`), TypeScript will report a compile error on every test that constructs a `User` object — giving you a checklist of all the places that need updating, rather than silent runtime failures.

### Typing a Single Resource Response

```ts
test('GET /users/{id} returns a typed User', async ({ request }) => {
  // First create a user so we have a valid id
  const created = await (await request.post('http://localhost:8080/users', {
    data: { name: 'Tom', surname: 'Smith', email: 'tom@example.com', position: 'Developer' },
  })).json() as User;

  const response = await request.get(`http://localhost:8080/users/${created.id}`);
  const user = await response.json() as User;

  expect(user.id).toBe(created.id);
  expect(user.email).toBe('tom@example.com');
});
```

---

## 6. API Service Classes

### Theory

Just as the Page Object Model encapsulates UI interactions behind reusable methods, you can apply the same principle to API calls with **API service classes**. Each service class owns all the HTTP interactions for one resource or domain area.

**Benefits:**
- **Single source of truth** — the base URL and endpoint paths live in one place. If the API changes, you update one file.
- **Reusable across tests** — any test that needs to create a user calls `userApiService.create(user)` instead of repeating the raw `request.post(...)` call.
- **Cleaner tests** — tests describe *what* is being verified, not *how* the HTTP call is constructed.

### Creating a `UserApiService`

Place service classes in a dedicated folder, e.g. `tests/services/`:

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

`Omit<User, 'id'>` removes the `id` field from the type, reflecting that `id` is assigned by the server and should not be sent in a create request.

### Using the Service in Tests

Instantiate the service inside `beforeEach` by passing the `request` fixture, then use its methods throughout the test:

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

  test('GET /users returns a list of users', async () => {
    const users = await userService.getAll();

    expect(users.length).toBeGreaterThan(0);
    expect(users[0].email).toContain('@');
  });

  test('POST /users creates a new user', async () => {
    const newUser: Omit<User, 'id'> = {
      name: 'Jane',
      surname: 'Doe',
      email: `jane.${Date.now()}@example.com`,
      position: 'QA Engineer',
    };

    const created = await userService.create(newUser);

    expect(created.id).toBeDefined();
    expect(created.email).toBe(newUser.email);

    // Clean up — service method keeps the test body free of raw HTTP calls
    await userService.delete(created.id!);
  });
});
```

Notice that neither test contains a single `request.get(...)` or `request.post(...)` call — all HTTP details are hidden inside `UserApiService`. If the users endpoint ever moves, only the `baseUrl` constant needs updating.

---

## Summary

- The `request` fixture gives you a full HTTP client inside Playwright tests.
- Use `get()`, `post()`, `put()`, `delete()` to call REST APIs.
- Assert `status()`, `ok()`, `json()`, and `headers()` for complete response validation.
- Combine `request` and `page` fixtures in the same test to seed data via API and verify it in the UI (or vice versa).
- Define TypeScript **interfaces** for your API resources and cast `response.json()` with `as` to get type-safe, autocomplete-friendly tests.
- Encapsulate all HTTP calls for a resource in an **API service class** — this keeps tests clean, removes duplication, and gives you a single place to update when endpoints change.
