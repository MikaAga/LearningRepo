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
