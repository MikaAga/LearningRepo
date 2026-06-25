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

### Pattern 1: Seed data via API, verify in UI

```ts
import { test, expect } from '@playwright/test';

test('created post appears in UI', async ({ page, request }) => {
  // 1. Create a post via API
  const createResponse = await request.post('https://jsonplaceholder.typicode.com/posts', {
    data: { title: 'Test Post', body: 'Content', userId: 1 },
  });
  expect(createResponse.status()).toBe(201);
  const post = await createResponse.json();

  // 2. Navigate to the UI and verify (illustrative — JSONPlaceholder has no real UI)
  await page.goto(`https://jsonplaceholder.typicode.com/posts/${post.id}`);
  // In a real app you would assert the post title appears on the page
});
```

### Pattern 2: Perform UI action, verify via API

```ts
import { test, expect } from '@playwright/test';

test('UI action reflected in the API', async ({ page, request }) => {
  // Perform the UI action (e.g. submitting a form)
  await page.goto('https://practicesoftwaretesting.com');
  // ... user fills a form and submits ...

  // Verify the result by calling the API directly
  const response = await request.get('https://api.example.com/orders/latest');
  expect(response.status()).toBe(200);
  const order = await response.json();
  expect(order.status).toBe('pending');
});
```

### Using `baseURL` in Config for APIs

In `playwright.config.ts` you can set a `baseURL` for the `request` context separately:

```ts
export default defineConfig({
  use: {
    baseURL: 'https://jsonplaceholder.typicode.com',
  },
});
```

Then in tests:

```ts
const response = await request.get('/todos/1'); // relative URL
```

---

## Summary

- The `request` fixture gives you a full HTTP client inside Playwright tests.
- Use `get()`, `post()`, `put()`, `delete()` to call REST APIs.
- Assert `status()`, `ok()`, `json()`, and `headers()` for complete response validation.
- Combine `request` and `page` fixtures in the same test to seed data via API and verify it in the UI (or vice versa).
