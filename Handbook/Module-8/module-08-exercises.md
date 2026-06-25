# Module 8: Exercises

## Setup — Create the Page Objects

Before starting the exercises, create the following Page Object files in `tests/pages/` following the class definitions in the handbook. Each file should match the structure shown there exactly.

**User Page Objects:**
- `tests/pages/UserListPage.ts`
- `tests/pages/AddUserPage.ts`
- `tests/pages/ViewUserPage.ts`
- `tests/pages/UpdateUserPage.ts`

**Project Page Objects:**
- `tests/pages/ProjectListPage.ts`
- `tests/pages/AddProjectPage.ts`
- `tests/pages/ViewProjectPage.ts`
- `tests/pages/UpdateProjectPage.ts`

All exercises below assume these files exist and are imported at the top of each spec file.

---

## Part A — Users

### Exercise 1 — Add a user and verify it appears in the table

Using `AddUserPage` and `UserListPage`:
1. Call `addUserPage.goto()` to navigate to the Add new user page.
2. Call `addUserPage.fillForm({ name, surname, email, position })` with any valid values.
3. Call `addUserPage.submit()`.
4. Assert that the browser redirects to the user list page (`index.html`).
5. Assert that `userListPage.tableBody` contains the email address you entered.

---

### Exercise 2 — Create a user via API and view their details

1. Use the `request` fixture to POST a new user to `http://localhost:8080/users`. Capture the `id` from the response.
2. Create a `ViewUserPage` instance and call `viewUserPage.goto(id)` to navigate to the user's details page.
3. Assert that `viewUserPage.tableBody` contains the **name** and **email** of the user you created.
4. Use `afterEach` to delete the user via the API after the test.

---

### Exercise 3 — Create a user via API and edit them in the UI

1. Use the `request` fixture to POST a new user to `http://localhost:8080/users`. Capture the `id`.
2. Create an `UpdateUserPage` instance and call `updateUserPage.goto(id)` to navigate directly to the edit form.
3. Call `updateUserPage.setName('...')` with a new name.
4. Call `updateUserPage.submit()`.
5. Assert that:
   - The browser redirects to the user list (`index.html`).
   - `userListPage.tableBody` contains the updated name.
6. Use `afterEach` to delete the user via the API.

---

### Exercise 4 — Create a user via API and remove them in the UI

1. Use the `request` fixture to POST a new user to `http://localhost:8080/users`. Capture the `id`.
2. Create a `UserListPage` instance and call `userListPage.goto()`.
3. Call `userListPage.removeUser(email)` to click the **Remove user** button in the correct row.
4. Assert that `userListPage.tableBody` no longer contains the user's email address.

---

## Part B — Projects

### Exercise 5 — Create a new project via the UI

Using `AddProjectPage` and `ProjectListPage`:
1. Call `addProjectPage.goto()`.
2. Call `addProjectPage.fillForm({ name, description, ownerIndex: 1 })` with any valid values.
3. Call `addProjectPage.submit()`.
4. Assert that the browser redirects to the project list page (`projects.html`).
5. Assert that `projectListPage.tableBody` contains the project name you entered.

Use `afterEach` to delete the project via the API (`DELETE /projects/:id`).

---

### Exercise 6 — Create a project via API and view its details

1. Use the `request` fixture to POST a new project to `http://localhost:8080/projects`. Capture the `id`.
2. Create a `ViewProjectPage` instance and call `viewProjectPage.goto(id)`.
3. Assert that `viewProjectPage.tableBody` contains the **name** and **description** of the project you created.
4. Use `afterEach` to delete the project via the API.

---

### Exercise 7 — Create a project via API and edit it in the UI

1. Use the `request` fixture to POST a new project to `http://localhost:8080/projects`. Capture the `id`.
2. Create an `UpdateProjectPage` instance and call `updateProjectPage.goto(id)`.
3. Call `updateProjectPage.setName('...')` with a new project name.
4. Call `updateProjectPage.submit()`.
5. Assert that:
   - The browser redirects to the project list (`projects.html`).
   - `projectListPage.tableBody` contains the updated project name.
6. Use `afterEach` to delete the project via the API.

---

### Exercise 8 — Create a project via API and remove it in the UI

1. Use the `request` fixture to POST a new project to `http://localhost:8080/projects`. Capture the `id`.
2. Create a `ProjectListPage` instance and call `projectListPage.goto()`.
3. Call `projectListPage.removeProject(name)` to click the **Remove project** button in the correct row.
4. Assert that `projectListPage.tableBody` no longer contains the project name.

---

## Part C — End-to-End Tests

### Exercise 9 — Full user lifecycle in the UI

Write a single E2E test using `AddUserPage`, `UserListPage`, `ViewUserPage`, and `UpdateUserPage` that performs the following steps:

1. **Create** a user via `AddUserPage`. Use a unique email address (e.g. include `Date.now()` in it).
2. Assert the user appears in `userListPage.tableBody`.
3. **View** the user by calling `userListPage.viewUser(email)`. Assert `viewUserPage.tableBody` shows the correct name.
4. **Edit** the user by calling `viewUserPage.clickUpdateUser()`, then `updateUserPage.setName('...')` and `updateUserPage.submit()`. Assert the updated name appears in `userListPage.tableBody`.
5. **Remove** the user by calling `userListPage.removeUser(email)`. Assert the row is no longer present in `userListPage.tableBody`.

---

### Exercise 10 — Full project lifecycle in the UI

Write a single E2E test using `AddProjectPage`, `ProjectListPage`, `ViewProjectPage`, and `UpdateProjectPage` that performs the following steps:

1. **Create** a project via `AddProjectPage`. Use a unique project name.
2. Assert the project appears in `projectListPage.tableBody`.
3. **View** the project by calling `projectListPage.viewProject(name)`. Assert `viewProjectPage.tableBody` shows the correct name.
4. **Edit** the project by calling `viewProjectPage.clickUpdateProject()`, then `updateProjectPage.setName('...')` and `updateProjectPage.submit()`. Assert the updated name appears in `projectListPage.tableBody`.
5. **Remove** the project by calling `projectListPage.removeProject(updatedName)`. Assert the row is no longer present in `projectListPage.tableBody`.

---

### Exercise 11 — Create a user, create a project, and assign the user as owner

Write an E2E test that combines both features:

1. Create a new user via the API (`POST /users`). Capture the `id`.
2. Create an `AddProjectPage` instance, call `goto()`, and call `fillForm({ name, description, ownerId: userId })` to select the new user as owner.
3. Call `addProjectPage.submit()` and assert the project row appears in `projectListPage.tableBody` showing the user's name.
4. After the test, clean up both the project and the user via the API.
