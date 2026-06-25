# Module 4: Answers

## Exercise 1 — GET request and status assertion

```ts
import { test, expect } from '@playwright/test';

test('GET /posts/1 returns 200', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/posts/1');
  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();
});
```

**Explanation:** `request.get()` sends an HTTP GET request and returns a `APIResponse` object. `response.status()` returns the numeric HTTP status code. `response.ok()` is a convenience property that returns `true` for any status code in the 200–299 range. Using both gives you a fine-grained assertion (`toBe(200)`) and a readable semantic assertion (`ok()`).

---

## Exercise 2 — Assert response body fields

```ts
import { test, expect } from '@playwright/test';

test('GET /users/1 body fields are correct', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/users/1');
  const body = await response.json();

  expect(body.id).toBe(1);
  expect(body.name).toBeDefined();
  expect(body).toHaveProperty('email');
});
```

**Explanation:** `response.json()` parses the response body as JSON and returns a plain JavaScript object. `toBeDefined()` asserts the value is not `undefined`. `toHaveProperty('email')` checks that the key exists on the object regardless of its value. These three assertions together verify the shape and key values of the response payload.

---

## Exercise 3 — Assert response headers

```ts
import { test, expect } from '@playwright/test';

test('GET /posts returns JSON content-type', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/posts');
  const contentType = response.headers()['content-type'];
  expect(contentType).toContain('application/json');
});
```

**Explanation:** `response.headers()` returns an object where all header names are lower-cased. We read `content-type` and use `toContain('application/json')` instead of an exact match because the header often includes additional values like `; charset=utf-8`. A substring check is more resilient.

---

## Exercise 4 — POST request and verify created resource

```ts
import { test, expect } from '@playwright/test';

test('POST /posts creates a new resource', async ({ request }) => {
  const response = await request.post('https://jsonplaceholder.typicode.com/posts', {
    data: {
      title: 'My Playwright Test',
      body: 'Testing POST with Playwright',
      userId: 5,
    },
  });

  expect(response.status()).toBe(201);

  const body = await response.json();
  expect(body.title).toBe('My Playwright Test');
  expect(body.id).toBeDefined();
});
```

**Explanation:** The `data` option in `request.post()` accepts a plain object and automatically serialises it to JSON, setting the `Content-Type: application/json` header. A `201 Created` status confirms a resource was created. The server echoes back the request data plus an `id`, so we assert both to verify the creation was successful.

---

## Exercise 5 — DELETE request

```ts
import { test, expect } from '@playwright/test';

test('DELETE /posts/5 returns 200', async ({ request }) => {
  const response = await request.delete('https://jsonplaceholder.typicode.com/posts/5');
  expect(response.status()).toBe(200);
});
```

**Explanation:** `request.delete()` sends an HTTP DELETE request. JSONPlaceholder returns `200` (with an empty body `{}`) to indicate successful deletion. In real APIs this might be a `204 No Content` — always check your API's documented response code. The test documents the expected behaviour of the delete endpoint without needing a browser.

---

## Exercise 6 — GET a list and assert its structure

```ts
import { test, expect } from '@playwright/test';

test('GET /todos returns a large array with expected shape', async ({ request }) => {
  const response = await request.get('https://jsonplaceholder.typicode.com/todos');

  expect(response.status()).toBe(200);

  const todos = await response.json();
  expect(Array.isArray(todos)).toBeTruthy();
  expect(todos.length).toBeGreaterThan(50);
  expect(todos[0]).toHaveProperty('completed');
});
```

**Explanation:** `Array.isArray()` is the standard JavaScript way to confirm the parsed JSON is an array rather than an object. Asserting `length > 50` provides a reasonable sanity check without hardcoding the exact count (which could change). Checking `toHaveProperty('completed')` on the first element confirms the schema of individual items.

---

## Exercise 7 — Combine API setup with a UI assertion

```ts
import { test, expect } from '@playwright/test';

test('API title matches what is rendered in browser', async ({ page, request }) => {
  // Step 1: Get the post data via API
  const response = await request.get('https://jsonplaceholder.typicode.com/posts/1');
  const post = await response.json();
  const title = post.title as string;

  // Step 2: Navigate to the page in the browser
  await page.goto('https://jsonplaceholder.typicode.com/posts/1');

  // Step 3: Assert the title from the API appears in the page body
  await expect(page.locator('body')).toContainText(title);
});
```

**Explanation:** This test uses both the `request` and `page` fixtures in the same test function. First we fetch the expected data from the API so our assertion is data-driven rather than hardcoded. Then we navigate to the same resource in a browser and confirm the title is rendered. This pattern is powerful for verifying that the UI correctly displays what the API returns, catching mismatches between the two layers.
