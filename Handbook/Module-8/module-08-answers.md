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
import { UserApiService } from './services/UserApiService';
import { User } from './models/User';

test.describe('View user details', () => {
  let userService: UserApiService;
  let userId: string;

  test.beforeEach(async ({ request }) => {
    userService = new UserApiService(request);
  });

  test.afterEach(async () => {
    if (userId) {
      await userService.delete(userId);
      userId = '';
    }
  });

  test('User details page shows correct data', async ({ page }) => {
    const userData: Omit<User, 'id'> = {
      name: 'Bob',
      surname: 'Jones',
      email: 'bob.jones@example.com',
      position: 'Senior Test Engineer',
    };
    const user = await userService.create(userData);
    userId = user.id!;

    const viewUserPage = new ViewUserPage(page);
    await viewUserPage.goto(userId);

    await expect(viewUserPage.tableBody).toContainText('Bob Jones');
    await expect(viewUserPage.tableBody).toContainText('bob.jones@example.com');
  });
});
```

**Explanation:** `UserApiService.create()` encapsulates the POST request — the test body contains no raw HTTP calls. Storing the service in the `describe` scope and assigning it in `beforeEach` means `afterEach` can call `userService.delete(userId)` without requesting the `request` fixture again; Playwright reuses the same fixture instance across `beforeEach`, the test, and `afterEach` within a single test run. `ViewUserPage.goto(userId)` constructs the correct URL, and asserting against `viewUserPage.tableBody` describes *what* is being checked rather than *how* to locate it.

---

## Exercise 3 — Create a user via API and edit them in the UI

```ts
import { test, expect } from '@playwright/test';
import { UpdateUserPage } from './pages/UpdateUserPage';
import { UserApiService } from './services/UserApiService';
import { User } from './models/User';

test.describe('Edit user', () => {
  let userService: UserApiService;
  let userId: string;

  test.beforeEach(async ({ request }) => {
    userService = new UserApiService(request);
  });

  test.afterEach(async () => {
    if (userId) {
      await userService.delete(userId);
      userId = '';
    }
  });

  test('Update a user name via the edit form', async ({ page }) => {
    const userData: Omit<User, 'id'> = {
      name: 'Carol',
      surname: 'White',
      email: 'carol.white@example.com',
      position: 'Junior Engineer',
    };
    const user = await userService.create(userData);
    userId = user.id!;

    const updateUserPage = new UpdateUserPage(page);
    await updateUserPage.goto(userId);
    await updateUserPage.setName('Caroline');
    const userListPage = await updateUserPage.submit();

    await expect(page).toHaveURL(/index\.html/);
    await expect(userListPage.tableBody).toContainText('Caroline');
  });
});
```

**Explanation:** `UpdateUserPage.setName()` internally calls `clear()` then `fill()`, so the test never needs to think about clearing the pre-populated field. `updateUserPage.submit()` follows Rule 3 — it returns the `UserListPage` the user is redirected to, removing the need to declare it upfront. `UpdateUserPage.goto(userId)` builds the URL — the test body only expresses intent. Cleanup uses `userService.delete(userId)` in `afterEach` without a `{ request }` parameter — the service instance stored from `beforeEach` holds a reference to the same fixture.

---

## Exercise 4 — Create a user via API and remove them in the UI

```ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';
import { UserApiService } from './services/UserApiService';
import { User } from './models/User';

test('Remove a user via the UI', async ({ page, request }) => {
  const userService = new UserApiService(request);
  const userData: Omit<User, 'id'> = {
    name: 'Dan',
    surname: 'Evans',
    email: 'dan.evans@example.com',
    position: 'Lead Developer',
  };
  const user = await userService.create(userData);

  const userListPage = new UserListPage(page);
  await userListPage.goto();
  await userListPage.removeUser(user.email);

  await expect(userListPage.tableBody).not.toContainText(user.email);
});
```

**Explanation:** `UserApiService.create()` replaces the raw `request.post()` call. The returned `User` object's `email` property is used directly in `removeUser()` and the assertion, rather than repeating the string literal — if the email changes, only the `create` call needs updating. `UserListPage.removeUser(email)` locates the correct row and clicks the **Remove user** button in one call. No cleanup hook is needed — the deletion happens inside the test itself.

---

## Exercise 5 — Create a new project via the UI

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';
import { ProjectApiService } from './services/ProjectApiService';
import { Project } from './models/Project';

test.describe('Add project', () => {
  let projectService: ProjectApiService;
  let projectName: string;

  test.beforeEach(async ({ request }) => {
    projectService = new ProjectApiService(request);
  });

  test.afterEach(async () => {
    if (projectName) {
      const projects: Project[] = await projectService.getAll();
      const project = projects.find(p => p.name === projectName);
      if (project?.id) await projectService.delete(project.id);
      projectName = '';
    }
  });

  test('Add a project via the form and verify it appears in the table', async ({ page }) => {
    projectName = 'Alpha Project';

    const addProjectPage = new AddProjectPage(page);
    await addProjectPage.goto();
    await addProjectPage.fillForm({
      name: projectName,
      description: 'First automated project',
      ownerIndex: 1,
    });
    const projectListPage = await addProjectPage.submit();

    await expect(page).toHaveURL(/projects\.html/);
    await expect(projectListPage.tableBody).toContainText(projectName);
  });
});
```

**Explanation:** `AddProjectPage.fillForm()` handles the name, description, and owner selection in one call. `addProjectPage.submit()` follows Rule 3 — it returns the `ProjectListPage` the user is redirected to after submission, so there is no need to declare it upfront. The `afterEach` uses `projectService.getAll()` to locate the project by name and delete it — since the project was created through the UI, no `id` is available directly from the test. The `afterEach` does not need `{ request }` because the `projectService` stored in `beforeEach` is already in scope.

---

## Exercise 6 — Create a project via API and view its details

```ts
import { test, expect } from '@playwright/test';
import { ViewProjectPage } from './pages/ViewProjectPage';
import { ProjectApiService } from './services/ProjectApiService';
import { Project } from './models/Project';

test.describe('View project details', () => {
  let projectService: ProjectApiService;
  let projectId: number;

  test.beforeEach(async ({ request }) => {
    projectService = new ProjectApiService(request);
  });

  test.afterEach(async () => {
    if (projectId) {
      await projectService.delete(projectId);
      projectId = 0;
    }
  });

  test('Project details page shows correct data', async ({ page }) => {
    const projectData: Omit<Project, 'id'> = {
      name: 'Beta Project',
      description: 'A project for testing',
      owner_id: 1,
    };
    const project = await projectService.create(projectData);
    projectId = project.id!;

    const viewProjectPage = new ViewProjectPage(page);
    await viewProjectPage.goto(projectId);

    await expect(viewProjectPage.tableBody).toContainText('Beta Project');
    await expect(viewProjectPage.tableBody).toContainText('A project for testing');
  });
});
```

**Explanation:** Mirrors Exercise 2 for projects. `ProjectApiService.create()` encapsulates the POST — the test contains no raw HTTP calls. `ViewProjectPage.goto(projectId)` constructs the correct URL; the test then asserts against the named `tableBody` locator. The test is focused solely on verifying what the details page shows — no page-specific implementation details leak into the test body.

---

## Exercise 7 — Create a project via API and edit it in the UI

```ts
import { test, expect } from '@playwright/test';
import { UpdateProjectPage } from './pages/UpdateProjectPage';
import { ProjectApiService } from './services/ProjectApiService';
import { Project } from './models/Project';

test.describe('Edit project', () => {
  let projectService: ProjectApiService;
  let projectId: number;

  test.beforeEach(async ({ request }) => {
    projectService = new ProjectApiService(request);
  });

  test.afterEach(async () => {
    if (projectId) {
      await projectService.delete(projectId);
      projectId = 0;
    }
  });

  test('Update a project name via the edit form', async ({ page }) => {
    const projectData: Omit<Project, 'id'> = {
      name: 'Gamma Project',
      description: 'Will be renamed',
      owner_id: 1,
    };
    const project = await projectService.create(projectData);
    projectId = project.id!;

    const updateProjectPage = new UpdateProjectPage(page);
    await updateProjectPage.goto(projectId);
    await updateProjectPage.setName('Gamma Project Renamed');
    const projectListPage = await updateProjectPage.submit();

    await expect(page).toHaveURL(/projects\.html/);
    await expect(projectListPage.tableBody).toContainText('Gamma Project Renamed');
  });
});
```

**Explanation:** `ProjectApiService.create()` replaces the raw POST. `updateProjectPage.submit()` follows Rule 3 — it returns the `ProjectListPage` the user is redirected to, so there is no need to declare it upfront. `UpdateProjectPage.goto(projectId)` builds the URL with the query parameter. The test reads as a series of intent-driven steps with no DOM selector strings and no raw HTTP calls.

---

## Exercise 8 — Create a project via API and remove it in the UI

```ts
import { test, expect } from '@playwright/test';
import { ProjectListPage } from './pages/ProjectListPage';
import { ProjectApiService } from './services/ProjectApiService';
import { Project } from './models/Project';

test('Remove a project via the UI', async ({ page, request }) => {
  const projectService = new ProjectApiService(request);
  const projectData: Omit<Project, 'id'> = {
    name: 'Delta Project',
    description: 'To be removed',
    owner_id: 1,
  };
  const project = await projectService.create(projectData);

  const projectListPage = new ProjectListPage(page);
  await projectListPage.goto();
  await projectListPage.removeProject(project.name);

  await expect(projectListPage.tableBody).not.toContainText(project.name);
});
```

**Explanation:** Mirrors Exercise 4. `ProjectApiService.create()` replaces the raw POST — the returned `Project` object's `name` is used directly in `removeProject()` and the assertion, avoiding repeated string literals. `ProjectListPage.removeProject(name)` locates the correct row and clicks **Remove project**. No cleanup hook is needed because the UI action itself deletes the record.

---

## Exercise 9 — Full user lifecycle in the UI

```ts
import { test, expect } from '@playwright/test';
import { AddUserPage } from './pages/AddUserPage';

test('Full user lifecycle: create, view, edit, delete', async ({ page }) => {
  const email = `lifecycle.${Date.now()}@example.com`;

  // Create
  const addUserPage = new AddUserPage(page);
  await addUserPage.goto();
  await addUserPage.fillForm({ name: 'Eve', surname: 'Taylor', email, position: 'Business Analyst' });
  const userListPage = await addUserPage.submit();
  await expect(page).toHaveURL(/index\.html/);
  await expect(userListPage.tableBody).toContainText(email);

  // View
  const viewUserPage = await userListPage.viewUser(email);
  await expect(viewUserPage.tableBody).toContainText('Eve Taylor');

  // Edit
  const updateUserPage = await viewUserPage.clickUpdateUser();
  await updateUserPage.setName('Evelyn');
  await updateUserPage.submit();
  await expect(page).toHaveURL(/index\.html/);
  await expect(userListPage.tableBody).toContainText('Evelyn');

  // Delete
  await userListPage.removeUser(email);
  await expect(userListPage.tableBody).not.toContainText(email);
});
```

**Explanation:** Each Do method returns the Page Object the user lands on (Rule 3) — `addUserPage.submit()` returns `UserListPage`, `userListPage.viewUser(email)` returns `ViewUserPage`, and `viewUserPage.clickUpdateUser()` returns `UpdateUserPage`. No Page Objects are declared upfront; each is captured from the previous Do method. After `updateUserPage.submit()`, `userListPage` (captured in the Create step) is still valid because all Page Objects share the same underlying `page` instance — navigating back to the list does not invalidate the reference. `Date.now()` in the email guarantees uniqueness across parallel runs.

---

## Exercise 10 — Full project lifecycle in the UI

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';

test('Full project lifecycle: create, view, edit, delete', async ({ page }) => {
  const projectName = `Lifecycle Project ${Date.now()}`;
  const updatedName = `${projectName} Updated`;

  // Create
  const addProjectPage = new AddProjectPage(page);
  await addProjectPage.goto();
  await addProjectPage.fillForm({ name: projectName, description: 'E2E lifecycle test', ownerIndex: 1 });
  const projectListPage = await addProjectPage.submit();
  await expect(page).toHaveURL(/projects\.html/);
  await expect(projectListPage.tableBody).toContainText(projectName);

  // View
  const viewProjectPage = await projectListPage.viewProject(projectName);
  await expect(viewProjectPage.tableBody).toContainText(projectName);

  // Edit
  const updateProjectPage = await viewProjectPage.clickUpdateProject();
  await updateProjectPage.setName(updatedName);
  await updateProjectPage.submit();
  await expect(page).toHaveURL(/projects\.html/);
  await expect(projectListPage.tableBody).toContainText(updatedName);

  // Delete
  await projectListPage.removeProject(updatedName);
  await expect(projectListPage.tableBody).not.toContainText(updatedName);
});
```

**Explanation:** Mirrors Exercise 9 for projects. Each Do method returns the Page Object the user lands on (Rule 3) — `addProjectPage.submit()` returns `ProjectListPage`, `projectListPage.viewProject(name)` returns `ViewProjectPage`, and `viewProjectPage.clickUpdateProject()` returns `UpdateProjectPage`. No Page Objects are declared upfront. After `updateProjectPage.submit()`, `projectListPage` (from the Create step) remains valid since all Page Objects share the same `page` instance. After the edit, the project name has changed to `updatedName`; `removeProject()` uses it to locate the correct row.

---

## Exercise 11 — Create a user, create a project, assign the user as owner

```ts
import { test, expect } from '@playwright/test';
import { AddProjectPage } from './pages/AddProjectPage';
import { UserApiService } from './services/UserApiService';
import { ProjectApiService } from './services/ProjectApiService';
import { User } from './models/User';
import { Project } from './models/Project';

test('Create a user and assign them as owner of a new project', async ({ page, request }) => {
  const userService = new UserApiService(request);
  const projectService = new ProjectApiService(request);
  const email = `owner.${Date.now()}@example.com`;

  // Create user via service
  const userData: Omit<User, 'id'> = {
    name: 'Frank',
    surname: 'Miller',
    email,
    position: 'Lead Developer',
  };
  const user = await userService.create(userData);
  const userId = user.id!;

  // Create project via UI, selecting the user as owner
  const addProjectPage = new AddProjectPage(page);
  await addProjectPage.goto();
  await addProjectPage.fillForm({
    name: 'Omega Project',
    description: 'Cross-feature E2E test',
    ownerId: userId,
  });
  const projectListPage = await addProjectPage.submit();

  await expect(page).toHaveURL(/projects\.html/);

  const projectRow = projectListPage.getProjectRow('Omega Project');
  await expect(projectRow).toBeVisible();
  await expect(projectRow).toContainText('Frank Miller');

  // Clean up: find project by name via service, delete it, then delete the user
  const projects: Project[] = await projectService.getAll();
  const created = projects.find(p => p.name === 'Omega Project');
  if (created?.id) await projectService.delete(created.id);
  await userService.delete(userId);
});
```

**Explanation:** Both services are instantiated at the top of the test. `userService.create()` returns a typed `User`. `addProjectPage.submit()` follows Rule 3 — it returns the `ProjectListPage` the user lands on after submission, so there is no need to declare it upfront. `projectListPage.getProjectRow('Omega Project')` returns a scoped locator asserted for visibility and owner text. Cleanup uses `projectService.getAll()` to locate the project by name (no `id` was captured from the UI submission), deletes the project before the user to respect foreign key constraints.


