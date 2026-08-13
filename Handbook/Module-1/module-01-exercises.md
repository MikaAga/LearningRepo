# Module 1: Exercises

## Exercise 1 — Set up a Playwright project

Follow these steps to create a new Playwright project from scratch:

1. Create a new empty folder for your project and open a terminal inside it.
2. Run the following command and follow the prompts, selecting **TypeScript** as the language and accepting the defaults for all other options:
   ```bash
   npm init playwright@latest
   ```
3. When asked whether to install Playwright browsers, select **Yes**. Once the setup completes, install them explicitly to confirm:
   ```bash
   npx playwright install
   ```
4. Run the example test that was generated during initialisation:
   ```bash
   npx playwright test
   ```
5. Confirm the tests pass and then open the HTML report:
   ```bash
   npx playwright show-report
   ```

Verify that the report shows at least two passing tests from the generated `example.spec.ts` file.

---

## Exercise 2 — Navigate to the application and check the URL

Write a test that:
1. Navigates to `http://localhost:8081`.
2. Asserts that the current URL starts with `http://localhost:8081`.

Use `expect(page).toHaveURL(...)`.

---

## Exercise 3 — Assert the application page title

<<<<<<< Updated upstream
Write a test that navigates to `http://localhost:8081` and asserts the page title is exactly `"Test application"` using a plain string (not a regular expression).
=======
Write a test that navigates to `http://localhost:8081` and asserts the page title is exactly `"Test Application"` using a plain string (not a regular expression).
>>>>>>> Stashed changes

---

## Exercise 4 — Assert the heading with a regular expression

Write a second test in the same spec file as Exercise 3 that navigates to `http://localhost:8081` and asserts the main `<h1>` heading matches the regular expression `/Kainos Test Application/`.

Group both tests using `test.describe('Homepage checks', () => { ... })`.

---

## Exercise 5 — Create a second spec file for the Add User page

Create a new file called `tests/add-user.spec.ts`. Inside it write a test that:
1. Navigates to `http://localhost:8081/add-user.html`.
2. Asserts the page URL contains the string `"add-user"`.
3. Asserts the page contains a heading with the text `"Add new user"`.

Run only this new file using the CLI and confirm it passes.

---

## Exercise 6 — Use `--headed` mode

Take the test from Exercise 2 and run it in headed mode (so the browser window is visible) using the `--headed` flag. Observe the browser opening and the application homepage loading.

Document the exact command you used as a comment at the top of the spec file.

---

## Exercise 7 — Run tests in UI mode

Launch Playwright's UI mode with `npx playwright test --ui`. Use the interface to:
1. Find and run the test from Exercise 3.
2. Inspect the test steps in the timeline.

Write a short comment in your spec file describing one thing you noticed in the UI mode timeline.
