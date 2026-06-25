# Module 5: Exercises

## Exercise 1 — Use `beforeEach` to share navigation

Create a spec file with two tests about the application homepage (`http://localhost:8081`). Use `test.beforeEach` to navigate to the page once, shared between both tests. The tests should:
1. Assert the page title is `"Journey Blog"`.
2. Assert the `<h1>` element contains the text `"Kainos Test Application"`.

---

## Exercise 2 — Use `afterAll` for cleanup

Write a test that POSTs to `http://localhost:8080/users` to create a new user. Store the returned `id`. Use `test.afterAll` to send a DELETE request to `http://localhost:8080/users/{id}` to remove that user after all tests in the describe block have run.

---

## Exercise 3 — Create a custom fixture

Create a custom fixture called `userListPage` that:
1. Creates an instance of the `UserListPage` Page Object from Module 3.
2. Calls `goto()` before providing it to the test.

Write a test that uses `{ userListPage }` directly in the test signature (without calling `goto()` inside the test) and asserts the **"Add new user"** button is visible.

---

## Exercise 4 — Organise tests with `test.describe`

Create a single spec file with **two** `test.describe` blocks:
- `"API"` — containing one test that GETs `http://localhost:8080/users` and asserts status `200`.
- `"UI"` — containing one test that navigates to `http://localhost:8081` and asserts the page title is `"Journey Blog"`.

Verify the terminal output shows the describe group names as prefixes.

---

## Exercise 5 — Tag tests and filter with `--grep`

In the same spec file as Exercise 4, add the tag `@smoke` to the API test and `@ui` to the UI test (using either the title convention or the `tag` option).

Run only the `@smoke` test using the `--grep` CLI flag and confirm only one test executes.

---

## Exercise 6 — Nested `test.describe`

Create a spec with the following nested structure:

```
Users
  └── API
        ├── GET /users returns 200
        └── POST /users creates a user
```

Use `test.describe` nesting so the terminal output shows the full path for each test. Both inner tests should target `http://localhost:8080/users`.

---

## Exercise 7 — Skip a test conditionally

Write a test that uses `test.skip()` to skip itself when the `browserName` fixture is not `"chromium"`. Inside the test (when it runs) navigate to `http://localhost:8081` and assert the page title is `"Journey Blog"`. Run the suite on multiple browsers and verify the test only executes on Chromium.
