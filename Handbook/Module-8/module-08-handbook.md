# Module 8: Putting It All Together — Full Application Test Suite

## Introduction

<<<<<<< Updated upstream
In the previous modules you learned individual Playwright techniques: locating elements, writing assertions, testing APIs, organising tests with page objects, and configuring the runner. In this final module you will apply all of those skills together to build a realistic test suite for the full test application.
=======
In the previous modules you learned individual Playwright techniques: locating elements, writing assertions, testing APIs, organising tests with page objects, and configuring the runner. In this final module you will apply all of those skills together to build a realistic test suite for the full Test Application.
>>>>>>> Stashed changes

You will write tests across three categories:

| Category | Description |
|---|---|
| **Pure UI** | Every step performed through the browser |
| **Hybrid** | API calls to create test data, UI interactions to verify or act on it |
| **End-to-end (E2E)** | Full user journeys that span multiple pages and multiple features |

---

## 1. Test Application Overview

<<<<<<< Updated upstream
The test application has two main features: **users** and **projects**. Both expose a REST API (port 8080) and a browser UI (port 8081).
=======
The Test Application has two main features: **users** and **projects**. Both expose a REST API (port 8080) and a browser UI (port 8081).
>>>>>>> Stashed changes

### Users API

| Endpoint | Method | Status | Description |
|---|---|---|---|
| `/users` | GET | 200 | Get all users |
| `/users/:id` | GET | 200 | Get a user by ID |
<<<<<<< Updated upstream
| `/users` | POST | 202 | Create a user |
| `/users/:id` | PATCH | 202 | Update a user |
| `/users/:id` | DELETE | 202 | Delete a user |
=======
| `/users` | POST | 201 | Create a user |
| `/users/:id` | PATCH | 201 | Update a user |
| `/users/:id` | DELETE | 201 | Delete a user |
>>>>>>> Stashed changes

User payload: `{ name, surname, email, position }`

### Projects API

| Endpoint | Method | Status | Description |
|---|---|---|---|
| `/projects` | GET | 200 | Get all projects |
| `/projects/:id` | GET | 200 | Get a project by ID |
<<<<<<< Updated upstream
| `/projects` | POST | 202 | Create a project |
| `/projects/:id` | PATCH | 202 | Update a project |
| `/projects/:id` | DELETE | 202 | Delete a project |
=======
| `/projects` | POST | 201 | Create a project |
| `/projects/:id` | PATCH | 201 | Update a project |
| `/projects/:id` | DELETE | 201 | Delete a project |
>>>>>>> Stashed changes

Project payload: `{ name, description, owner_id }`

### UI Pages

| Page | URL | Purpose |
|---|---|---|
| User list | `/index.html` | Table of users; Add, View details, Update, Remove actions |
| Add user | `/add-user.html` | Form to create a user |
| View user | `/view-user.html?userId=X` | Read-only user details |
| Update user | `/update-user.html?userId=X` | Edit user form |
| Project list | `/projects.html` | Table of projects; Add, View details, Update, Remove actions |
| Add project | `/add-project.html` | Form to create a project |
| View project | `/view-project.html?projectId=X` | Read-only project details |
| Update project | `/update-project.html?projectId=X` | Edit project form |

---

## 2. Structuring Page Objects for This Module

Before writing any tests, create a Page Object for each page of the application. Store them in `tests/pages/`. Each class should follow the same structure you practised in Module 3.

### Good practices for Page Objects

**Declare locators as `readonly` properties in the constructor.** This makes every selector visible in one place. If an element's `id` or text ever changes, you update it in the Page Object and all tests automatically pick up the fix.

```ts
// Declare locators once — not inside every method
constructor(page: Page) {
  this.page = page;
  this.tableBody = page.locator('/* the table body selector */');
  this.submitButton = page.locator('/* the submit button selector */');
}
```

**Expose actions as methods, not raw locators.** A test should call `addPage.submit()` rather than `page.locator('#btn').click()`. This keeps the test focused on *what* it is doing and hides *how*.

```ts
async submit() {
  await this.submitButton.click();
}
```

**Group related interactions into one method.** A form page usually has a `fillForm()` method that accepts an object with all the field values. This prevents tests from repeating four `fill()` calls every time.

```ts
async fillForm(data: { name: string; email: string }) {
  await this.nameInput.fill(data.name);
  await this.emailInput.fill(data.email);
}
```

**Accept an ID parameter in `goto()` for detail and edit pages.** Pages that require a query parameter (e.g. `?userId=5`) should have a `goto(id: number)` method that constructs the URL.

```ts
async goto(id: number) {
  await this.page.goto(`http://localhost:8081/some-page.html?itemId=${id}`);
}
```

**Return a row locator from list pages.** When a table row needs to be located by the content it contains, a helper method that returns a scoped locator is cleaner than re-writing the `{ hasText }` filter in every test.

```ts
getRow(identifier: string): Locator {
  return this.tableBody.locator('tr', { hasText: identifier });
}
```

### Page Objects to create for this module

You will need **eight** Page Objects — four for users, four for projects:

| Class | File | Purpose |
|---|---|---|
| `UserListPage` | `tests/pages/UserListPage.ts` | Navigate to the list; locate rows; click View/Update/Remove actions |
| `AddUserPage` | `tests/pages/AddUserPage.ts` | Navigate to the form; fill fields; submit |
| `ViewUserPage` | `tests/pages/ViewUserPage.ts` | Navigate by user ID; expose the details table; click Update |
| `UpdateUserPage` | `tests/pages/UpdateUserPage.ts` | Navigate by user ID; change individual fields; submit |
| `ProjectListPage` | `tests/pages/ProjectListPage.ts` | Navigate to the list; locate rows; click View/Update/Remove actions |
| `AddProjectPage` | `tests/pages/AddProjectPage.ts` | Navigate to the form; fill fields including owner; submit |
| `ViewProjectPage` | `tests/pages/ViewProjectPage.ts` | Navigate by project ID; expose the details table; click Update |
| `UpdateProjectPage` | `tests/pages/UpdateProjectPage.ts` | Navigate by project ID; change individual fields; submit |

Inspect the HTML source of each page to find the correct element IDs and button text before writing the locators.

---

## 3. Choosing the Right Test Strategy

A common mistake when writing application tests is to use the browser for everything. Browser tests are slower, more brittle, and harder to diagnose when they fail. A practical rule of thumb:

> **Use the API to set up state. Use the UI to verify or act on what the user sees.**

### When to write a pure UI test

Write a pure UI test when you are specifically testing the form itself — that filling in the fields and clicking the button produces the correct outcome visible in the browser.

The structure of a pure UI test looks like this:

```ts
test('description', async ({ page }) => {
  const formPage = new SomeFormPage(page);
  const listPage = new SomeListPage(page);

  await formPage.goto();
  await formPage.fillForm({ /* field values */ });
  await formPage.submit();

  await expect(page).toHaveURL(/* expected URL pattern */);
  await expect(listPage.tableBody).toContainText(/* value you just entered */);
});
```

Notice that:
- Two Page Objects are used: one to drive the form, one to verify the result in the list.
- The URL is asserted before the table, so a redirect failure is caught early.

### When to write a hybrid test

Write a hybrid test when you want to test a UI interaction but the creation of the prerequisite data is not what you are testing. Creating data via the API is faster and more reliable than driving the UI twice.

The structure of a hybrid test looks like this:

```ts
test('description', async ({ page, request }) => {
  // 1. Create the record via API and capture its ID
  const response = await request.post('http://localhost:8080/resource', {
    data: { /* payload */ },
  });
  const { id } = await response.json();

  // 2. Navigate directly to the relevant UI page using that ID
  const detailsPage = new SomeDetailsPage(page);
  await detailsPage.goto(id);

  // 3. Assert what the user would see
  await expect(detailsPage.tableBody).toContainText(/* expected value */);
});
```

Notice that:
- The API call is only for data setup — you do not assert on the API response here.
- Navigation uses the ID returned by the API, which avoids searching the table for the row.

---

## 4. Cleaning Up Test Data

Tests that create data must clean it up to prevent test pollution — leftover records from one run can cause failures in the next.

### Cleanup in `afterEach`

Use `afterEach` when each test creates its own data that must be removed independently. Declare the ID variable in the `describe` scope so both the test and the hook can access it.

```ts
test.describe('some feature', () => {
  let createdId: number;

  test.afterEach(async ({ request }) => {
    if (createdId) {
      await request.delete(`http://localhost:8080/resource/${createdId}`);
      createdId = 0;  // reset so a second run of afterEach does not double-delete
    }
  });

  test('some test', async ({ page, request }) => {
    // create a record and store its id in createdId
    // ...
  });
});
```

The guard `if (createdId)` prevents the hook from attempting a delete if the test failed before the record was created.

### Cleanup in `afterAll`

Use `afterAll` when the entire `describe` block shares one piece of data created in `beforeAll`. There is only one record to delete, so you only need to clean up once.

```ts
test.describe('some feature', () => {
  let sharedId: number;

  test.beforeAll(async ({ request }) => {
    const res = await request.post('http://localhost:8080/resource', {
      data: { /* payload */ },
    });
    sharedId = (await res.json()).id;
  });

  test.afterAll(async ({ request }) => {
    await request.delete(`http://localhost:8080/resource/${sharedId}`);
  });

  test('uses the shared record', async ({ page }) => {
    // navigate using sharedId and assert
  });
});
```

### When the UI itself performs the deletion

If a test removes the record through the UI (e.g. clicking a **Remove** button), no API cleanup hook is needed — the deletion already happened inside the test.

---

## 5. Writing End-to-End Tests

An E2E test exercises an entire user journey — from creation through to deletion — in the browser. These tests are the most realistic and the most expensive to run; use them for critical paths only.

### Key principles

| Principle | Why it matters |
|---|---|
| Use unique test data | Prevents collisions when tests run in parallel |
| Assert between steps | Catch failures at the exact step that broke, not at a later assertion |
| Minimise scope | If a test covers two journeys, split it into two tests |

### Unique test data

Use `Date.now()` in any value that must be unique across runs:

```ts
const email = `test.${Date.now()}@example.com`;
const projectName = `Project ${Date.now()}`;
```

This avoids collisions without needing any external library.

### Structuring an E2E test

An E2E test for a full CRUD lifecycle follows a predictable four-step pattern. Each step should end with an assertion so that a failure points to the exact step that broke:

```ts
test('full lifecycle', async ({ page }) => {
  const identifier = `unique-value-${Date.now()}`;

  // Step 1 — Create
  // use the form Page Object to create the record
  // assert it appears in the list

  // Step 2 — View
  // navigate to the details page (via the list or directly)
  // assert the details page shows the expected data

  // Step 3 — Edit
  // navigate to the edit page
  // change a value and submit
  // assert the updated value appears in the list

  // Step 4 — Delete
  // click Remove in the list
  // assert the row is no longer present
});
```

> **Note:** When you navigate away from the list and then return to it (e.g. after editing), the list page reloads its data. Your locators should be scoped precisely enough to find the correct row even if other rows exist in the table.

### Locating a specific row

When a table has multiple rows, scope your row locator to the one containing a unique identifier, then chain further locators from it:

```ts
// find the row that contains a unique value, then act on it
const row = listPage.getRow(uniqueIdentifier);
await row.locator('button', { hasText: 'Some Action' }).click();
```

---

## 6. Combining Users and Projects

The most complex tests link two features together. The pattern is to create supporting data via the API (fast), then exercise the feature under test through the UI.

### Good practice: create dependencies via the API

If a test is about assigning a user to a project, the user is a *dependency* — not the thing being tested. Create it via the API to keep the test focused.

```ts
test('assign an owner to a project', async ({ page, request }) => {
  // Create the dependency via API
  const userRes = await request.post('http://localhost:8080/users', {
    data: { /* user payload */ },
  });
  const { id: userId } = await userRes.json();

  // Exercise the feature under test in the UI
  const addProjectPage = new AddProjectPage(page);
  await addProjectPage.goto();
  await addProjectPage.fillForm({ /* project data, including the userId as owner */ });
  await addProjectPage.submit();

  // Assert the result
  // ...

  // Clean up both records — delete the project first, then the user
  await request.delete(`http://localhost:8080/projects/${projectId}`);
  await request.delete(`http://localhost:8080/users/${userId}`);
});
```

### Cleanup order matters

When two records are linked by a foreign key (a project references a user), always delete the *dependent* record first (the project) before deleting the record it depends on (the user). Reversing the order may cause a database constraint error.

### Selecting a dropdown option by ID

When an owner dropdown is populated from the API, each option's `value` attribute is usually the record's numeric ID. Select it by value rather than by visible text — this is more robust because display text can change:

```ts
await ownerSelect.selectOption({ value: String(userId) });
```

---

## 7. Summary

| Test type | Setup | Verify | When to use |
|---|---|---|---|
| Pure UI | Browser form via Page Object | Table/page via Page Object | Testing a specific form flow |
| Hybrid | API POST | Page Object assertion | Testing what the user sees for given data |
| E2E | Page Object actions | Page Object assertions | Critical user journeys |
| Cross-feature E2E | Mix of API + Page Objects | Page Object assertions | Workflows that touch multiple entities |

In a real project you would have many more unit and integration tests beneath these. Browser-level tests are the top of the pyramid — valuable, but expensive. Keep them focused, clean them up after each run, and use Page Objects to keep the test code readable and maintainable.
