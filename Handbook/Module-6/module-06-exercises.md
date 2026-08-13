# Module 6: Exercises

## Exercise 1 — Set a `baseURL` and use relative paths

In `playwright.config.ts`, set `use.baseURL` to `http://localhost:8081`. Write a test that calls `page.goto('/')` (a relative path) and asserts the page title is `"Journey Blog"`. Confirm the test passes without hardcoding the full URL in the test file.

---

## Exercise 2 — Add a Firefox project

Add a second project to `playwright.config.ts` for **Firefox** using `devices['Desktop Firefox']`. Run the test suite and verify that your tests run in both Chromium and Firefox. Use `--project=firefox` to run only Firefox tests from the CLI.

---

## Exercise 3 — Configure screenshots on failure

Set `use.screenshot` to `'only-on-failure'` in the config. Write a test that navigates to `http://localhost:8081` and intentionally **fails** (e.g. assert the title is `"Wrong Title"`). Run the test and locate the saved screenshot in the `test-results/` folder.

---

## Exercise 4 — Enable and view a trace

Set `use.trace` to `'on-first-retry'` and `retries` to `1` in the config. Write a test that navigates to `http://localhost:8081` and fails on the first attempt (e.g. assert an element that does not exist on the page). Run the test, open the trace file with `npx playwright show-trace`, and identify at least two steps visible in the trace timeline.

---

## Exercise 5 — Configure the HTML reporter

Add `['html', { open: 'never' }]` to the `reporter` array in the config. Run any test, then open the report with `npx playwright show-report`. Navigate the report UI and identify:
- Which tests passed/failed.
- How long each test took.

---

## Exercise 6 — Set `fullyParallel` and measure the difference

<<<<<<< Updated upstream
Create a spec file with **three** independent tests, each navigating to a different page of the test application (`/`, `/add-user.html`, and a GET to `http://localhost:8080/users` via the `request` fixture). First run with `fullyParallel: false` (default) and note the total time. Then set `fullyParallel: true` and run again. Compare the total durations and write a comment in the spec file describing the difference you observed.
=======
Create a spec file with **three** independent tests, each navigating to a different page of the Test Application (`/`, `/add-user.html`, and a GET to `http://localhost:8080/users` via the `request` fixture). First run with `fullyParallel: false` (default) and note the total time. Then set `fullyParallel: true` and run again. Compare the total durations and write a comment in the spec file describing the difference you observed.
>>>>>>> Stashed changes

---

## Exercise 7 — Use environment variable to set `retries`

Update the config so that `retries` is `2` when the environment variable `CI` is set, and `0` otherwise:

```ts
retries: process.env.CI ? 2 : 0,
```

Simulate CI locally by running:

```bash
CI=true npx playwright test
```

Write a test that navigates to `http://localhost:8081` and fails deterministically (e.g. asserts a title that does not exist). Verify it is retried twice in the CI simulation.
