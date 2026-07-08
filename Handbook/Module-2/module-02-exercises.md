# Module 2: Exercises

## Exercise 1 — Locate a button by role and assert visibility

Navigate to `http://localhost:8081`. Use `getByRole` to locate the **"Add new user"** button. Assert that it is visible on the page.

---

## Exercise 2 — Fill a form field and assert the value

Navigate to `http://localhost:8081/add-user.html`. Locate the **Name** input using `getByLabel`. Fill it with the text `"John"`. Assert that the input's value is `"John"` using `toHaveValue`.

---

## Exercise 3 — Click a link and assert the new URL

Navigate to `http://localhost:8081`. Click the **"Add new user"** button (locate it by role and name). Assert that the resulting URL contains the string `"add-user"`.

---

## Exercise 4 — Count table header columns

Navigate to `http://localhost:8081`. Assert that the users table has exactly **4** column headers (`<th>` elements) using `toHaveCount`. Also assert that the first header contains the text `"Name"`.

---

## Exercise 5 — Assert a validation alert is hidden by default

Navigate to `http://localhost:8081/add-user.html`. Write an assertion that checks the validation error element (role `"alert"`) is **not** visible when the page first loads. Use the `.not` modifier.

---

## Exercise 6 — Open a second tab and assert its heading

Using the `context` fixture, open a second page (tab) within the same browser context. Navigate the first tab to `http://localhost:8081` and the second tab to `http://localhost:8081/add-user.html`. Assert that the second tab contains a heading with the text `"Add new user"`.

---

## Exercise 7 — Chain locators

Navigate to `http://localhost:8081`. Locate the `<nav>` element, then within it find the brand link by its text `"Test Application"`. Assert that the link is visible. Use a chained locator (e.g. `page.locator('nav').getByRole(...)`).

---

## Exercise 8 — Navigation flow without a Page Object

Write a test that:
1. Navigates to `http://localhost:8081`.
2. Clicks the **"Add new user"** button.
3. Asserts the URL changes to include `"add-user.html"`.
4. Asserts the `"Add new user"` heading is visible on the new page.

---

## Exercise 9 — Form interaction test

Navigate to `http://localhost:8081/add-user.html`. Fill in the form with the following details:
- **Name**: `"Jane"`
- **Surname**: `"Doe"`
- **Email**: `"jane.doe@example.com"`
- **Position**: Select `"Test Engineer"` from the dropdown.

Assert that each input reflects the value you entered (use `toHaveValue`).

---

## Exercise 10 — Wait for the users table to load

Navigate to `http://localhost:8081`. The users table is populated by an async API call after the page loads. Write a test that:
1. Waits for the table body (`#users-table-body`) to contain at least one row, using `.waitFor()` or relying on Playwright's auto-wait via an assertion.
2. Asserts that the first row in the table is visible.

If the database is empty, seed a user via the API first (use the `request` fixture to POST to `http://localhost:8080/users`).

---

## Exercise 11 — Assert the user list is not empty

Navigate to `http://localhost:8081`. Assert that the users table contains **more than 0** rows. Use `locator.count()` to retrieve the row count and assert it with `expect(count).toBeGreaterThan(0)`..
