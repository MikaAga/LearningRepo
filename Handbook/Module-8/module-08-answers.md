# Module 8: Answers

## Page Object setup

All answers below assume the eight Page Object files have been created in `tests/pages/` exactly as shown in the handbook. Each test file imports only the Page Objects it needs. The class definitions are not repeated in individual answers — refer to the handbook for the full source.

---

## Exercise 1 — Add a user and verify it appears in the table

```ts
import { test, expect } from '@playwright/test';
import { AddUserPage } from './pages/AddUserPage';
import { UserListPage } from './pages/UserListPage';

test('Add a user via the form and verify it appears in the table', async ({ page }) => {
  const addUserPage = new AddUserPage(page);
  const userListPage = new UserListPage(page);

  await addUserPage.goto();
  await addUserPage.fillForm({
    name: 'Alice',
    surname: 'Smith',
    email: 'alice.smith@example.com',
    position: 'Test Engineer',
  });
  await addUserPage.submit();

  await expect(page).toHaveURL(/index\.html/);
  await expect(userListPage.tableBody).toContainText('alice.smith@example.com');
});
```

**Explanation:** `AddUserPage.fillForm()` encapsulates all four field interactions, keeping the test body short and readable. `UserListPage.tableBody` is a pre-defined locator — the test never references a raw CSS selector, so if the table's `id` ever changes it only needs to be updated in one place. Asserting the URL first means a redirect failure produces a clear message rather than a confusing "element not found" error.

---

## Exercise 2 — Create a user via API and view their details

```ts
import { test, expect } from '@playwright/test';
import { ViewUserPage } from './pages/ViewUserPage';

test.describe('View user details', () => {
  let userId: number;

  test.afterEach(async ({ request }) => {
    if (userId) {
      await request.delete(`http://localhost:8080/users/${userId}`);
      userId = 0;
    }
  });

  test('User details page shows correct data', async ({ page, request }) => {
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: 'Bob',
        surname: 'Jones',
        email: 'bob.jones@example.com',
        position: 'Senior Test Engineer',
      },
    });
    expect(response.status()).toBe(202);
    const body = await response.json();
    userId = body.id;

    const viewUserPage = new ViewUserPage(page);
    await viewUserPage.goto(userId);

    await expect(viewUserPage.tableBody).toContainText('Bob Jones');
    await expect(viewUserPage.tableBody).toContainText('bob.jones@example.com');
  });
});
```

**Explanation:** `ViewUserPage.goto(userId)` constructs the correct URL with the query parameter, removing that detail from the test. Asserting against `viewUserPage.tableBody` (a named `Locator` property) is more expressive than `page.locator('#view-user-table-body')` inline — the property name describes *what* is being asserted, not *how* to find it.

---

## Exercise 3 — Create a user via API and edit them in the UI

```ts
import { test, expect } from '@playwright/test';
import { UpdateUserPage } from './pages/UpdateUserPage';
import { UserListPage } from './pages/UserListPage';

test.describe('Edit user', () => {
  let userId: number;

  test.afterEach(async ({ request }) => {
    if (userId) {
      await request.delete(`http://localhost:8080/users/${userId}`);
      userId = 0;
    }
  });

  test('Update a user name via the edit form', async ({ page, request }) => {
    const response = await request.post('http://localhost:8080/users', {
      data: {
        name: 'Carol',
        surname: 'White',
        email: 'carol.white@example.com',
        position: 'Junior Engineer',
      },
    });
    const body = await response.json();
    userId = body.id;

    const updateUserPage = new UpdateUserPage(page);
    const userListPage = new UserListPage(page);

    await updateUserPage.goto(userId);
    await updateUserPage.setName('Caroline');
    await updateUserPage.submit();

    await expect(page).toHaveURL(/index\.html/);
    await expect(userListPage.tableBody).toContainText('Caroline');
  });
});
```

**Explanation:** `UpdateUserPage.setName()` internally calls `clear()` then `fill()`, so the test never needs to think about clearing the pre-populated field. `UpdateUserPage.goto(userId)` builds the URL — the test body only expresses intent: navigate to the edit form for this user, change the name, submit. The Page Objects own the *how*.

---

## Exercise 4 — Create a user via API and remove them in the UI

```ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('Remove a user via the UI', async ({ page, request }) => {
  const response = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Dan',
      surname: 'Evans',
      email: 'dan.evans@example.com',
      position: 'Lead Developer',
    },
  });
  const { id } = await response.json();

  const userListPage = new UserListPage(page);
  await userListPage.goto();
  await userListPage.removeUser('dan.evans@example.com');

  await expect(userListPage.tableBody).not.toContainText('dan.evans@example.com');
});
```

**Explanation:** `UserListPage.removeUser(email)` locates the correct row by email and clicks the **Remove user** button in one call. No cleanup hook is needed — the deletion happens inside the test. `not.toContainText` waits and retries until the DOM update from the delete API call propagates.

---

## Exercise 5 — Create a new project via the UI

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';
import { ProjectListPage } from './pages/ProjectListPage';

test.describe('Add project', () => {
  let projectName: string;

  test.afterEach(async ({ request }) => {
    if (projectName) {
      const res = await request.get('http://localhost:8080/projects');
      const projects: any[] = await res.json();
      const project = projects.find(p => p.name === projectName);
      if (project) {
        await request.delete(`http://localhost:8080/projects/${project.id}`);
      }
      projectName = '';
    }
  });

  test('Add a project via the form and verify it appears in the table', async ({ page }) => {
    projectName = 'Alpha Project';

    const addProjectPage = new AddProjectPage(page);
    const projectListPage = new ProjectListPage(page);

    await addProjectPage.goto();
    await addProjectPage.fillForm({
      name: projectName,
      description: 'First automated project',
      ownerIndex: 1,
    });
    await addProjectPage.submit();

    await expect(page).toHaveURL(/projects\.html/);
    await expect(projectListPage.tableBody).toContainText(projectName);
  });
});
```

**Explanation:** `AddProjectPage.fillForm()` handles the name, description, and owner selection in one call. Passing `ownerIndex: 1` selects the first real owner from the dropdown without needing to know their name. The `afterEach` fetches all projects and locates the one by name to get its `id` for deletion, since the UI does not expose the `id` directly.

---

## Exercise 6 — Create a project via API and view its details

```ts
import { test, expect } from '@playwright/test';
import { ViewProjectPage } from './pages/ViewProjectPage';

test.describe('View project details', () => {
  let projectId: number;

  test.afterEach(async ({ request }) => {
    if (projectId) {
      await request.delete(`http://localhost:8080/projects/${projectId}`);
      projectId = 0;
    }
  });

  test('Project details page shows correct data', async ({ page, request }) => {
    const response = await request.post('http://localhost:8080/projects', {
      data: {
        name: 'Beta Project',
        description: 'A project for testing',
        owner_id: 1,
      },
    });
    expect(response.status()).toBe(202);
    const body = await response.json();
    projectId = body.id;

    const viewProjectPage = new ViewProjectPage(page);
    await viewProjectPage.goto(projectId);

    await expect(viewProjectPage.tableBody).toContainText('Beta Project');
    await expect(viewProjectPage.tableBody).toContainText('A project for testing');
  });
});
```

**Explanation:** Mirrors Exercise 2 for projects. `ViewProjectPage.goto(projectId)` constructs the correct URL and navigates; the test then asserts against the named `tableBody` locator. The test is focused solely on verifying what the details page shows — no page-specific implementation details leak into the test body.

---

## Exercise 7 — Create a project via API and edit it in the UI

```ts
import { test, expect } from '@playwright/test';
import { UpdateProjectPage } from './pages/UpdateProjectPage';
import { ProjectListPage } from './pages/ProjectListPage';

test.describe('Edit project', () => {
  let projectId: number;

  test.afterEach(async ({ request }) => {
    if (projectId) {
      await request.delete(`http://localhost:8080/projects/${projectId}`);
      projectId = 0;
    }
  });

  test('Update a project name via the edit form', async ({ page, request }) => {
    const response = await request.post('http://localhost:8080/projects', {
      data: {
        name: 'Gamma Project',
        description: 'Will be renamed',
        owner_id: 1,
      },
    });
    const body = await response.json();
    projectId = body.id;

    const updateProjectPage = new UpdateProjectPage(page);
    const projectListPage = new ProjectListPage(page);

    await updateProjectPage.goto(projectId);
    await updateProjectPage.setName('Gamma Project Renamed');
    await updateProjectPage.submit();

    await expect(page).toHaveURL(/projects\.html/);
    await expect(projectListPage.tableBody).toContainText('Gamma Project Renamed');
  });
});
```

**Explanation:** Identical pattern to Exercise 3 applied to projects. `UpdateProjectPage.setName()` clears the existing value and fills the new one. `UpdateProjectPage.goto(projectId)` builds the URL with the query parameter. The test reads as a series of intent-driven steps with no DOM selector strings.

---

## Exercise 8 — Create a project via API and remove it in the UI

```ts
import { test, expect } from '@playwright/test';
import { ProjectListPage } from './pages/ProjectListPage';

test('Remove a project via the UI', async ({ page, request }) => {
  const response = await request.post('http://localhost:8080/projects', {
    data: {
      name: 'Delta Project',
      description: 'To be removed',
      owner_id: 1,
    },
  });
  const { id } = await response.json();

  const projectListPage = new ProjectListPage(page);
  await projectListPage.goto();
  await projectListPage.removeProject('Delta Project');

  await expect(projectListPage.tableBody).not.toContainText('Delta Project');
});
```

**Explanation:** Mirrors Exercise 4. `ProjectListPage.removeProject(name)` locates the correct row by project name and clicks **Remove project**. No cleanup hook is needed because the UI action itself deletes the record.

---

## Exercise 9 — Full user lifecycle in the UI

```ts
import { test, expect } from '@playwright/test';
import { AddUserPage } from './pages/AddUserPage';
import { UserListPage } from './pages/UserListPage';
import { ViewUserPage } from './pages/ViewUserPage';
import { UpdateUserPage } from './pages/UpdateUserPage';

test('Full user lifecycle: create, view, edit, delete', async ({ page }) => {
  const email = `lifecycle.${Date.now()}@example.com`;

  const addUserPage = new AddUserPage(page);
  const userListPage = new UserListPage(page);
  const viewUserPage = new ViewUserPage(page);
  const updateUserPage = new UpdateUserPage(page);

  // Create
  await addUserPage.goto();
  await addUserPage.fillForm({ name: 'Eve', surname: 'Taylor', email, position: 'Business Analyst' });
  await addUserPage.submit();
  await expect(page).toHaveURL(/index\.html/);
  await expect(userListPage.tableBody).toContainText(email);

  // View
  await userListPage.viewUser(email);
  await expect(viewUserPage.tableBody).toContainText('Eve Taylor');

  // Edit
  await viewUserPage.clickUpdateUser();
  await updateUserPage.setName('Evelyn');
  await updateUserPage.submit();
  await expect(page).toHaveURL(/index\.html/);
  await expect(userListPage.tableBody).toContainText('Evelyn');

  // Delete
  await userListPage.removeUser(email);
  await expect(userListPage.tableBody).not.toContainText(email);
});
```

**Explanation:** Each step of the lifecycle maps to a single expressive method call: `userListPage.viewUser(email)`, `viewUserPage.clickUpdateUser()`, `updateUserPage.setName('Evelyn')`, `userListPage.removeUser(email)`. The test reads like a user story. `Date.now()` in the email guarantees uniqueness across parallel runs. The `email` variable (which does not change) is used to locate the row for both the view and the final delete step.

---

## Exercise 10 — Full project lifecycle in the UI

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';
import { ProjectListPage } from './pages/ProjectListPage';
import { ViewProjectPage } from './pages/ViewProjectPage';
import { UpdateProjectPage } from './pages/UpdateProjectPage';

test('Full project lifecycle: create, view, edit, delete', async ({ page }) => {
  const projectName = `Lifecycle Project ${Date.now()}`;
  const updatedName = `${projectName} Updated`;

  const addProjectPage = new AddProjectPage(page);
  const projectListPage = new ProjectListPage(page);
  const viewProjectPage = new ViewProjectPage(page);
  const updateProjectPage = new UpdateProjectPage(page);

  // Create
  await addProjectPage.goto();
  await addProjectPage.fillForm({ name: projectName, description: 'E2E lifecycle test', ownerIndex: 1 });
  await addProjectPage.submit();
  await expect(page).toHaveURL(/projects\.html/);
  await expect(projectListPage.tableBody).toContainText(projectName);

  // View
  await projectListPage.viewProject(projectName);
  await expect(viewProjectPage.tableBody).toContainText(projectName);

  // Edit
  await viewProjectPage.clickUpdateProject();
  await updateProjectPage.setName(updatedName);
  await updateProjectPage.submit();
  await expect(page).toHaveURL(/projects\.html/);
  await expect(projectListPage.tableBody).toContainText(updatedName);

  // Delete
  await projectListPage.removeProject(updatedName);
  await expect(projectListPage.tableBody).not.toContainText(updatedName);
});
```

**Explanation:** After the edit, the project name has changed to `updatedName`. The `removeProject()` call uses `updatedName` so it locates the correct row. Storing both names in clearly-named variables makes this relationship explicit. The Page Objects mean the test body contains zero raw selectors.

---

## Exercise 11 — Create a user, create a project, assign the user as owner

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';
import { ProjectListPage } from './pages/ProjectListPage';

test('Create a user and assign them as owner of a new project', async ({ page, request }) => {
  const email = `owner.${Date.now()}@example.com`;

  // Create user via API
  const userRes = await request.post('http://localhost:8080/users', {
    data: {
      name: 'Frank',
      surname: 'Miller',
      email,
      position: 'Lead Developer',
    },
  });
  expect(userRes.status()).toBe(202);
  const { id: userId } = await userRes.json();

  // Create project via UI, selecting the user as owner
  const addProjectPage = new AddProjectPage(page);
  const projectListPage = new ProjectListPage(page);

  await addProjectPage.goto();
  await addProjectPage.fillForm({
    name: 'Omega Project',
    description: 'Cross-feature E2E test',
    ownerId: userId,
  });
  await addProjectPage.submit();

  await expect(page).toHaveURL(/projects\.html/);

  const projectRow = projectListPage.getProjectRow('Omega Project');
  await expect(projectRow).toBeVisible();
  await expect(projectRow).toContainText('Frank Miller');

  // Clean up: delete project then user
  const projectsRes = await request.get('http://localhost:8080/projects');
  const projects: any[] = await projectsRes.json();
  const created = projects.find(p => p.name === 'Omega Project');
  if (created) {
    await request.delete(`http://localhost:8080/projects/${created.id}`);
  }
  await request.delete(`http://localhost:8080/users/${userId}`);
});
```

**Explanation:** The user is created via the API to keep the test focused on ownership assignment. `AddProjectPage.fillForm({ ownerId: userId })` passes the numeric ID directly to `selectOption({ value: String(userId) })` inside the Page Object — the test never constructs that value itself. `ProjectListPage.getProjectRow('Omega Project')` returns a scoped locator for the row, which is then asserted for visibility and text content. Cleanup deletes the project before the user to respect any foreign key constraints the database may enforce.


