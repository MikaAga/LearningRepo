# Module 3: Exercises

## Exercise 1 — Create a UserListPage with private locators and an Is method

Create a Page Object class called `UserListPage` in `tests/pages/UserListPage.ts`. It should:
- Accept a `Page` in the constructor and assign it to a `readonly page: Page` field.
- Initialize locators inside the constructor using the `page` parameter (not `this.page` in field initializers).
- Keep all locators as `private readonly` fields — do not expose them publicly.
- Expose a `goto()` method that navigates to `http://localhost:8081`.
- Expose a `clickAddNewUser()` Do method that clicks the **"Add new user"** link.
- Expose an `isUsersTableVisible()` Is method that returns `true` if `#users-table` is visible.

Write a test that uses the page object to navigate to the home page and asserts that `isUsersTableVisible()` returns `true`.

---

## Exercise 2 — Create a reusable TableComponent

Create a `TableComponent` class in `tests/pages/components/TableComponent.ts`. It should:
- Accept a `Page` and a `tableId: string` in its constructor.
- Initialize table locators inside the constructor.
- Keep all locators `private`.
- Expose a `getRowCount()` Get method that returns the number of `tbody tr` rows inside the table.
- Expose an `isTableVisible()` Is method that returns `true` if the table element is visible.

Refactor `UserListPage` to remove its own `isUsersTableVisible()` method and instead compose a `TableComponent` instance (using `'users-table'` as the ID), exposed as a `readonly` property called `usersTable`.

Update the test from Exercise 1 to use `userListPage.usersTable.isTableVisible()` and add a second assertion that `userListPage.usersTable.getRowCount()` returns a value greater than or equal to 0.

---

## Exercise 3 — Add a Get method and chain navigation

Extend `UserListPage` with:
- A `getUserRowCount()` Get method that returns the number of rows in `#users-table-body`.
- Update `clickAddNewUser()` to return a new `AddUserPage` instance (create a stub `AddUserPage` class if you haven't already).

Write a test that:
1. Navigates to the home page.
2. Calls `getUserRowCount()` and asserts the count is greater than or equal to 0.
3. Calls `clickAddNewUser()` and stores the returned `AddUserPage`.
4. Asserts the new page URL contains `"add-user"`.

---

## Exercise 4 — Create an AddUserPage using a UserFormData interface

Create `AddUserPage` in `tests/pages/AddUserPage.ts`. It should:
- Export a `UserFormData` interface with fields: `name`, `surname`, `email`, `position`.
- Accept a `Page` in the constructor and initialize all locators there.
- Keep all locators `private`.
- Expose a `goto()` method.
- Expose a `fillForm(data: UserFormData)` Do method that fills all form fields.
- Expose a `clickCreateUser()` Do method.
- Expose an `isValidationErrorVisible()` Is method.

Write two tests:
- One that constructs a `UserFormData` object, calls `fillForm()`, then `clickCreateUser()`.
- One that calls `clickCreateUser()` without filling the form and asserts `isValidationErrorVisible()` returns `true`.

---

## Exercise 5 — Create a BasePage and refactor both page objects

Create a `BasePage` class in `tests/pages/BasePage.ts` with:
- A `protected readonly page: Page` field accessible to all subclasses.
- A `getPageTitle()` Get method that returns the current page `<title>`.

Refactor both `UserListPage` and `AddUserPage` to extend `BasePage` and remove the duplicated `page` field from each.

Write a test that navigates to the home page and uses `getPageTitle()` to assert the title is not an empty string.

---

## Exercise 6 — Chain Do methods across page objects

Write a single test that chains Do methods to walk through a full user creation flow:
1. Create a `UserListPage`, call `goto()`, then `clickAddNewUser()` to get an `AddUserPage`.
2. Construct a `UserFormData` object and call `fillForm()`, then `clickCreateUser()`.
3. Assert that after submission the URL returns to the user list page.

All locators must remain `private`. All assertions must stay in the test file.
