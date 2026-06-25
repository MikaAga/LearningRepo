# Module 3: Exercises

## Exercise 1 — Create a Page Object for the User List page

Create a Page Object class called `UserListPage` in `tests/pages/UserListPage.ts`. It should:
- Accept a `Page` in its constructor.
- Expose a `goto()` method that navigates to `http://localhost:8081`.
- Expose a locator property for the **"Add new user"** button.
- Expose a `clickAddNewUser()` method.

Write a test that uses this Page Object to navigate to the homepage, call `clickAddNewUser()`, and assert the URL contains `"add-user"`.

---

## Exercise 2 — Extend the Page Object with a users table locator

Extend the `UserListPage` from Exercise 1 with:
- A locator property `usersTable` pointing to the users table.
- A locator property `userRows` pointing to the table body rows.

Write a test that navigates to the homepage and asserts that `usersTable` is visible.

---

## Exercise 3 — Test the navigation from user list to add-user page

Without using a Page Object, write a test that:
1. Navigates to `http://localhost:8081`.
2. Clicks the **"Add new user"** button.
3. Asserts the URL changes to include `"add-user.html"`.
4. Asserts the `"Add new user"` heading is visible on the new page.

---

## Exercise 4 — Form interaction test

Navigate to `http://localhost:8081/add-user.html`. Fill in the form with the following details:
- **Name**: `"Jane"`
- **Surname**: `"Doe"`
- **Email**: `"jane.doe@example.com"`
- **Position**: Select `"Test Engineer"` from the dropdown.

Assert that each input reflects the value you entered (use `toHaveValue`).

---

## Exercise 5 — Wait for the users table to load

Navigate to `http://localhost:8081`. The users table is populated by an async API call after the page loads. Write a test that:
1. Waits for the table body (`#users-table-body`) to contain at least one row, using `.waitFor()` or relying on Playwright's auto-wait via an assertion.
2. Asserts that the first row in the table is visible.

If the database is empty, seed a user via the API first (use the `request` fixture to POST to `http://localhost:8080/users`).

---

## Exercise 6 — Assert the user list is not empty

Navigate to `http://localhost:8081`. Assert that the users table contains **more than 0** rows. Use `locator.count()` to retrieve the row count and assert it with `expect(count).toBeGreaterThan(0)`.

---

## Exercise 7 — Create a Page Object for the Add User form

Create an `AddUserPage` Page Object in `tests/pages/AddUserPage.ts` for `http://localhost:8081/add-user.html` that exposes:
- A `goto()` method.
- A `fillForm(name: string, surname: string, email: string, position: string)` method that fills all fields and selects the position.
- A `clickCreateUser()` method that clicks the **"Create user"** button.
- A `validationError` locator pointing to the validation alert.

Write two tests that use this Page Object: one that fills the form correctly and clicks create, and one that clicks create without filling the form and asserts the validation error is visible.
