# Module 3: Answers

## Exercise 1 — Create a UserListPage with private locators and an Is method

```ts
// tests/pages/UserListPage.ts
import { Page } from '@playwright/test';

export class UserListPage {
  private readonly addUserButton = this.page.getByRole('link', { name: 'Add new user' });
  private readonly usersTable = this.page.locator('#users-table');

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser() {
    await this.addUserButton.click();
  }

  async isUsersTableVisible(): Promise<boolean> {
    return await this.usersTable.isVisible();
  }
}
```

```ts
// tests/user-list.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('users table is visible on the home page', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();
  expect(await userListPage.isUsersTableVisible()).toBe(true);
});
```

**Explanation:** All locators are `private` — test files can only interact with the page through the named methods. If `#users-table` ever changes to a different selector, only `UserListPage` needs updating. The `isUsersTableVisible()` Is method returns a boolean that the test can assert on, keeping the `expect()` call cleanly inside the test file.

---

## Exercise 2 — Create a reusable TableComponent

```ts
// tests/pages/components/TableComponent.ts
import { Locator, Page } from '@playwright/test';

export class TableComponent {
  private readonly table: Locator;
  private readonly rows: Locator;

  constructor(page: Page, tableId: string) {
    this.table = page.locator(`#${tableId}`);
    this.rows = page.locator(`#${tableId} tbody tr`);
  }

  async getRowCount(): Promise<number> {
    return await this.rows.count();
  }

  async isTableVisible(): Promise<boolean> {
    return await this.table.isVisible();
  }
}
```

```ts
// tests/pages/UserListPage.ts
import { Page } from '@playwright/test';
import { TableComponent } from './components/TableComponent';

export class UserListPage {
  readonly usersTable = new TableComponent(this.page, 'users-table');
  private readonly addUserButton = this.page.getByRole('link', { name: 'Add new user' });

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser() {
    await this.addUserButton.click();
  }
}
```

```ts
// tests/user-list.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('users table is visible and has rows', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  expect(await userListPage.usersTable.isTableVisible()).toBe(true);

  const rowCount = await userListPage.usersTable.getRowCount();
  expect(rowCount).toBeGreaterThanOrEqual(0);
});
```

**Explanation:** `TableComponent` accepts `tableId` as a constructor parameter, making it generic enough to wrap any table. `UserListPage` removes its own `isUsersTableVisible()` method and instead composes a `TableComponent` instance exposed as `readonly usersTable`. The test now reaches `isTableVisible()` and `getRowCount()` through the component. If the table structure changes, only `TableComponent` needs updating.

---

## Exercise 3 — Add a Get method and chain navigation

```ts
// tests/pages/UserListPage.ts
import { Page } from '@playwright/test';
import { TableComponent } from './components/TableComponent';
import { AddUserPage } from './AddUserPage';

export class UserListPage {
  readonly usersTable = new TableComponent(this.page, 'users-table');
  private readonly addUserButton = this.page.getByRole('link', { name: 'Add new user' });

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser(): Promise<AddUserPage> {
    await this.addUserButton.click();
    return new AddUserPage(this.page);
  }

  async getUserRowCount(): Promise<number> {
    return await this.usersTable.getRowCount();
  }
}
```

```ts
// tests/user-list.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('home page links to add user form and exposes row count', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  const count = await userListPage.getUserRowCount();
  expect(count).toBeGreaterThanOrEqual(0);

  const addUserPage = await userListPage.clickAddNewUser();
  await expect(page).toHaveURL(/add-user/);
});
```

**Explanation:** `getUserRowCount()` is a Get method on `UserListPage` that delegates to `this.usersTable.getRowCount()` — it wraps the component call so the test doesn't need to know about the component structure. `clickAddNewUser()` now returns `new AddUserPage(this.page)`, enabling Do method chaining: the test gets back a ready-to-use `AddUserPage` object after the click.

---

## Exercise 4 — Create an AddUserPage using a UserFormData interface

```ts
// tests/pages/AddUserPage.ts
import { Page } from '@playwright/test';

export interface UserFormData {
  name: string;
  surname: string;
  email: string;
  position: string;
}

export class AddUserPage {
  private readonly nameInput = this.page.getByLabel('Name');
  private readonly surnameInput = this.page.getByLabel('Surname');
  private readonly emailInput = this.page.getByLabel('Email');
  private readonly positionSelect = this.page.getByLabel('Position');
  private readonly createUserButton = this.page.getByRole('button', { name: 'Create user' });
  private readonly validationAlert = this.page.getByRole('alert');

  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto('http://localhost:8081/add-user.html');
  }

  async fillForm(data: UserFormData) {
    await this.nameInput.fill(data.name);
    await this.surnameInput.fill(data.surname);
    await this.emailInput.fill(data.email);
    await this.positionSelect.selectOption(data.position);
  }

  async clickCreateUser() {
    await this.createUserButton.click();
  }

  async isValidationErrorVisible(): Promise<boolean> {
    return await this.validationAlert.isVisible();
  }
}
```

```ts
// tests/add-user.spec.ts
import { test, expect } from '@playwright/test';
import { AddUserPage, UserFormData } from './pages/AddUserPage';

test('fills and submits the add user form', async ({ page }) => {
  const addUserPage = new AddUserPage(page);
  await addUserPage.goto();

  const user: UserFormData = {
    name: 'Jane',
    surname: 'Doe',
    email: 'jane.doe@example.com',
    position: 'Test Engineer',
  };

  await addUserPage.fillForm(user);
  await addUserPage.clickCreateUser();
});

test('shows validation error when form is submitted empty', async ({ page }) => {
  const addUserPage = new AddUserPage(page);
  await addUserPage.goto();
  await addUserPage.clickCreateUser();

  expect(await addUserPage.isValidationErrorVisible()).toBe(true);
});
```

**Explanation:** The `UserFormData` interface groups all form fields into a single named object. This makes the call site self-documenting and prevents mistakes like accidentally swapping `name` and `email`. Exporting the interface lets test files import and construct it explicitly. The `isValidationErrorVisible()` Is method returns a boolean — no `expect()` lives inside `AddUserPage`.

---

## Exercise 5 — Create a BasePage and refactor both page objects

```ts
// tests/pages/BasePage.ts
import { Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) {}

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }
}
```

```ts
// tests/pages/UserListPage.ts
import { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { TableComponent } from './components/TableComponent';
import { AddUserPage } from './AddUserPage';

export class UserListPage extends BasePage {
  readonly usersTable = new TableComponent(this.page, 'users-table');
  private readonly addUserButton = this.page.getByRole('link', { name: 'Add new user' });

  constructor(page: Page) {
    super(page);
  }

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser(): Promise<AddUserPage> {
    await this.addUserButton.click();
    return new AddUserPage(this.page);
  }

  async getUserRowCount(): Promise<number> {
    return await this.usersTable.getRowCount();
  }
}
```

```ts
// tests/pages/AddUserPage.ts
import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface UserFormData {
  name: string;
  surname: string;
  email: string;
  position: string;
}

export class AddUserPage extends BasePage {
  private readonly nameInput = this.page.getByLabel('Name');
  private readonly surnameInput = this.page.getByLabel('Surname');
  private readonly emailInput = this.page.getByLabel('Email');
  private readonly positionSelect = this.page.getByLabel('Position');
  private readonly createUserButton = this.page.getByRole('button', { name: 'Create user' });
  private readonly validationAlert = this.page.getByRole('alert');

  constructor(page: Page) {
    super(page);
  }

  async goto() {
    await this.page.goto('http://localhost:8081/add-user.html');
  }

  async fillForm(data: UserFormData) {
    await this.nameInput.fill(data.name);
    await this.surnameInput.fill(data.surname);
    await this.emailInput.fill(data.email);
    await this.positionSelect.selectOption(data.position);
  }

  async clickCreateUser() {
    await this.createUserButton.click();
  }

  async isValidationErrorVisible(): Promise<boolean> {
    return await this.validationAlert.isVisible();
  }
}
```

```ts
// tests/page-titles.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('home page has a non-empty title', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  const title = await userListPage.getPageTitle();
  expect(title.length).toBeGreaterThan(0);
});
```

**Explanation:** `BasePage` holds `page` as `protected` so every subclass can use it without defining its own constructor field. `getPageTitle()` is defined once and inherited automatically — no duplication. Using `super(page)` in each subclass constructor passes the `page` object up to `BasePage`, satisfying the inheritance chain.

---

## Exercise 6 — Chain Do methods across page objects

```ts
// tests/create-user.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';
import { UserFormData } from './pages/AddUserPage';

test('creates a new user via the full flow', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  const addUserPage = await userListPage.clickAddNewUser();

  const newUser: UserFormData = {
    name: 'Jane',
    surname: 'Doe',
    email: 'jane.doe@example.com',
    position: 'Test Engineer',
  };

  await addUserPage.fillForm(newUser);
  await addUserPage.clickCreateUser();

  await expect(page).toHaveURL('http://localhost:8081/');
  expect(await userListPage.usersTable.isTableVisible()).toBe(true);
});
```

**Explanation:** Chaining Do methods across page objects makes the test read as a natural sequence of user steps. `clickAddNewUser()` returns a ready-to-use `AddUserPage`, so there is no manual navigation or URL construction in the test. At the end, `userListPage` is reused to assert the final state — you don't need a new instance because it holds a reference to the same `page` object. All locators remain `private` throughout; every step is expressed as a named action.
