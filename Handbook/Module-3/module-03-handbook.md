# Module 3: Writing Your First UI Tests

## Introduction

In this module you will learn the **Page Object Model** — the industry-standard pattern for organising test code — and six rules for writing page objects that are clean, maintainable, and easy to scale as your test suite grows.

---

## 1. The Page Object Model (POM)

### Theory

As your test suite grows, duplicating locators and actions across many test files makes maintenance painful. If a button changes its label, you have to update every test that uses it.

The **Page Object Model** solves this by creating a class for each page (or major component) that:
- Encapsulates all locators for that page.
- Exposes readable methods for common actions.
- Keeps test files clean and focused on *what* is being tested, not *how*.

### Structure

```
tests/
  pages/
    UserListPage.ts    ← Page Object
    AddUserPage.ts     ← Page Object
  user-list.spec.ts    ← Test file — uses Page Objects
```

### Example: Creating a Page Object

```ts
// tests/pages/UserListPage.ts
import { Locator, Page } from '@playwright/test';

export class UserListPage {
  private readonly page: Page;
  private readonly addUserButton: Locator;
  private readonly usersTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addUserButton = page.getByRole('link', { name: 'Add new user' });
    this.usersTable = page.locator('#users-table');
  }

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

### Example: Using a Page Object in a test

```ts
// tests/user-list.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('users table is visible on the home page', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();
  expect(await userListPage.isUsersTableVisible()).toBe(true);
});

test('clicking add new user navigates to the form', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();
  await userListPage.clickAddNewUser();
  await expect(page).toHaveURL(/add-user/);
});
```

**Benefits:**
- Change the locator once in the Page Object, all tests update automatically.
- Test files read like plain English.
- Page Objects are independently testable.

---

## 2. Rule 1 — One Page Object per Page or Component

A Page Object must represent **either a whole page or a single reusable component**. Never put elements from different pages into one class.

**Whole-page objects:** `UserListPage`, `ProductsListPage` — each maps to one URL and its own set of elements.

**Component objects:** A table that appears on multiple pages can become a `TableComponent`, instantiated with the specific table's ID and reused wherever it renders.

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

Both `UserListPage` and `ProductsListPage` compose the same component, each passing their own table ID. The component's methods are defined once and shared — no duplication.

```ts
// tests/pages/UserListPage.ts
import { Locator, Page } from '@playwright/test';
import { TableComponent } from './components/TableComponent';

export class UserListPage {
  private readonly page: Page;
  readonly usersTable: TableComponent;
  private readonly addUserButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usersTable = new TableComponent(page, 'users-table');
    this.addUserButton = page.getByRole('link', { name: 'Add new user' });
  }

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser() {
    await this.addUserButton.click();
  }
}
```

```ts
// tests/pages/ProductsListPage.ts
import { Locator, Page } from '@playwright/test';
import { TableComponent } from './components/TableComponent';

export class ProductsListPage {
  private readonly page: Page;
  readonly productsTable: TableComponent;
  private readonly addProductButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productsTable = new TableComponent(page, 'products-table');
    this.addProductButton = page.getByRole('link', { name: 'Add new product' });
  }

  async goto() {
    await this.page.goto('http://localhost:8081/products.html');
  }

  async clickAddNewProduct() {
    await this.addProductButton.click();
  }
}
```

```ts
// tests/tables.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';
import { ProductsListPage } from './pages/ProductsListPage';

test('users table is visible and has rows', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  expect(await userListPage.usersTable.isTableVisible()).toBe(true);

  const rowCount = await userListPage.usersTable.getRowCount();
  expect(rowCount).toBeGreaterThan(0);
});

test('products table is visible and has rows', async ({ page }) => {
  const productsListPage = new ProductsListPage(page);
  await productsListPage.goto();

  expect(await productsListPage.productsTable.isTableVisible()).toBe(true);

  const rowCount = await productsListPage.productsTable.getRowCount();
  expect(rowCount).toBeGreaterThan(0);
});
```

**Explanation:** `TableComponent` accepts a `tableId` in its constructor, making it generic enough to wrap any table on any page. `UserListPage` and `ProductsListPage` each create their own instance with the correct ID. Both pages expose the component as a `readonly` property so tests can call its methods directly. If the table's row selector ever changes, it is fixed in one place — `TableComponent` — and both pages benefit automatically.

---

## 3. Rule 2 — Keep Locators Private

Locators are implementation details — not part of the public API. If a test can access a raw locator it bypasses the structure you built, making the page object pointless. Mark every locator `private`.

```ts
// ❌ Exposes implementation — a test can call .click() directly, bypassing your methods
export class UserListPage {
  readonly addUserButton: Locator;
}

// ✅ Hides the locator — tests can only use clickAddNewUser()
export class UserListPage {
  private readonly addUserButton: Locator;

  async clickAddNewUser() {
    await this.addUserButton.click();
  }
}
```

---

## 4. Rule 3 — Is, Do, and Get Methods

Limit page object methods to three clearly defined categories:

| Category | Naming | Returns | Purpose |
|---|---|---|---|
| **Do** | action verb (`click…`, `fill…`, `login`, `submit…`) | Next `Page Object` | Performs a user action |
| **Get** | `get…` | `string`, `number`, array | Reads data from the page |
| **Is** | `is…` | `boolean` | Checks a condition or state |

### Do methods — user actions

Do methods interact with the page. Crucially, they return the **Page Object the user lands on** after the action. This allows test steps to be chained across pages.

```ts
// tests/pages/UserListPage.ts
import { Locator, Page } from '@playwright/test';
import { AddUserPage } from './AddUserPage';

export class UserListPage {
  private readonly page: Page;
  private readonly addUserButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.addUserButton = page.getByRole('link', { name: 'Add new user' });
  }

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser(): Promise<AddUserPage> {
    await this.addUserButton.click();
    return new AddUserPage(this.page);
  }
}
```

```ts
// In a test — Do methods enable chaining across pages
const userListPage = new UserListPage(page);
await userListPage.goto();
const addUserPage = await userListPage.clickAddNewUser();
// addUserPage is now ready to interact with
```

### Get methods — read data

Get methods return a value from the page. The test then uses that value in an assertion.

```ts
async getHeading(): Promise<string> {
  return await this.page.getByRole('heading', { level: 1 }).innerText();
}

async getUserRowCount(): Promise<number> {
  return await this.page.locator('#users-table-body tr').count();
}
```

### Is methods — check conditions

Is methods return a boolean. Use them to check visibility, enabled state, or any other true/false condition.

```ts
async isValidationErrorVisible(): Promise<boolean> {
  return await this.page.getByRole('alert').isVisible();
}

async isUsersTableVisible(): Promise<boolean> {
  return await this.page.locator('#users-table').isVisible();
}
```

---

## 5. Rule 4 — Never Assert Inside a Page Object

Page objects are interfaces to the application — not test logic. All `expect()` calls belong in the test file. Use `is` and `get` methods to expose the information the test needs, then assert there.

```ts
// ❌ Assertion inside a page object — mixes concerns
async verifyHeadingIsVisible() {
  await expect(this.heading).toBeVisible();   // test logic leaking into the page object
}

// ✅ Return the fact — let the test assert on it
async isHeadingVisible(): Promise<boolean> {
  return await this.heading.isVisible();
}
```

```ts
// tests/add-user.spec.ts
test('validation error appears on empty submit', async ({ page }) => {
  const addUserPage = new AddUserPage(page);
  await addUserPage.goto();
  await addUserPage.clickCreateUser();

  // Assertion lives in the test file — not inside AddUserPage
  expect(await addUserPage.isValidationErrorVisible()).toBe(true);
});
```

---

## 6. Rule 5 — Create a BasePage for Shared Logic

When multiple page objects share elements or actions — a navigation bar, a common header, a shared "Continue" button — extract that into a `BasePage` class that every page object extends.

```ts
// tests/pages/BasePage.ts
import { Page } from '@playwright/test';

export class BasePage {
  protected readonly page;
  constructor(page: Page) {
    this.page = page;
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }
}
```

```ts
// tests/pages/UserListPage.ts
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { AddUserPage } from './AddUserPage';

export class UserListPage extends BasePage {
  private readonly addUserButton: Locator;

  constructor(page: Page) {
    super(page);
    this.addUserButton = page.getByRole('link', { name: 'Add new user' });
  }

  async goto() {
    await this.page.goto('http://localhost:8081');
  }

  async clickAddNewUser(): Promise<AddUserPage> {
    await this.addUserButton.click();
    return new AddUserPage(this.page);
  }
}
```

Both `UserListPage` and `AddUserPage` can now call `getPageTitle()` without any duplication.

```ts
// tests/user-list.spec.ts
import { test, expect } from '@playwright/test';
import { UserListPage } from './pages/UserListPage';

test('home page has the correct title', async ({ page }) => {
  const userListPage = new UserListPage(page);
  await userListPage.goto();

  // getPageTitle() is inherited from BasePage — not defined in UserListPage
  const title = await userListPage.getPageTitle();
  expect(title).toBe('Test Application');
});
```

---

## 7. Rule 6 — Use Interfaces for Complex Method Parameters

Avoid methods with many individual string parameters — they are easy to call in the wrong order and hard to read at a glance. When a method takes four or more related values, group them into a TypeScript interface.

```ts
// ❌ Hard to read — easy to accidentally swap name and surname
await addUserPage.fillForm('Jane', 'Doe', 'jane@example.com', 'Test Engineer');

// ✅ Explicit and self-documenting
const user: UserFormData = {
  name: 'Jane',
  surname: 'Doe',
  email: 'jane@example.com',
  position: 'Test Engineer',
};
await addUserPage.fillForm(user);
```

```ts
// tests/pages/AddUserPage.ts
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface UserFormData {
  name: string;
  surname: string;
  email: string;
  position: string;
}

export class AddUserPage extends BasePage {
  private readonly nameInput: Locator;
  private readonly surnameInput: Locator;
  private readonly emailInput: Locator;
  private readonly positionSelect: Locator;
  private readonly createUserButton: Locator;
  private readonly validationAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByLabel('Name');
    this.surnameInput = page.getByLabel('Surname');
    this.emailInput = page.getByLabel('Email');
    this.positionSelect = page.getByLabel('Position');
    this.createUserButton = page.getByRole('button', { name: 'Create user' });
    this.validationAlert = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('http://localhost:8081/add-user.html');
  }

  async fillForm(userData: UserFormData) {
    await this.nameInput.fill(userData.name);
    await this.surnameInput.fill(userData.surname);
    await this.emailInput.fill(userData.email);
    await this.positionSelect.selectOption(userData.position);
  }

  async clickCreateUser() {
    await this.createUserButton.click();
  }

  async isValidationErrorVisible(): Promise<boolean> {
    return await this.validationAlert.isVisible();
  }
}
```

---

## Summary

- The **Page Object Model** keeps locators and actions in dedicated classes, making tests readable and easy to maintain.
- **One class per page or component** — never mix elements from different pages.
- **Keep locators `private`** — test files should only call methods, never touch raw locators.
- **Is, Do, Get methods** — Do methods return the next Page Object; Get methods return data; Is methods return booleans.
- **Never assert in a Page Object** — keep all `expect()` calls in test files.
- **Extend `BasePage`** for shared elements and actions to avoid duplication.
- **Use interfaces** when a method takes many related parameters.
