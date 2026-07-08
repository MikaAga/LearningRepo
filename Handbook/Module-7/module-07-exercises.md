# Module 7: Exercises

## Exercise 1 — Create a basic GitHub Actions workflow

> **Important — applies to all exercises in this module:** Never push directly to `main`. For each exercise, create a feature branch, push it to GitHub, and open a pull request targeting `main`. The workflow is configured to trigger on pull requests to `main`, so the pipeline will run automatically when the PR is opened or updated.
>
> **Why does the pipeline run before the workflow is merged?** For pull requests within the same repository, GitHub Actions uses the workflow file from your **feature branch** — not from `main`. This means the pipeline runs correctly even on the very first PR, before the workflow file has ever been merged.

Create the file `.github/workflows/playwright.yml`. It should:
1. Trigger on push to `main` and on pull requests to `main`.
2. Check out the code.
3. Set up Node.js 20.
4. Run `npm ci`.
5. Install Playwright browsers with `--with-deps`.
6. Run `npx playwright test`.

**Triggering the pipeline:**

Create a branch, commit your changes, push, and open a pull request:

```bash
git checkout -b exercise/module-07-basic-workflow
git add .github/workflows/playwright.yml
git commit -m "Add basic Playwright workflow"
git push origin exercise/module-07-basic-workflow
```

Then open a pull request from `exercise/module-07-basic-workflow` → `main` on GitHub. The workflow will trigger automatically when the PR is created.

**Verifying the run:**

1. Open your repository on GitHub and click the **Actions** tab.
2. You should see a workflow run named **Playwright Tests** listed — click it to open the run summary.
3. Click the **test** job to expand the step log.
4. Confirm that the `Run Playwright tests` step completed — a green tick means all tests passed, a red cross means at least one test failed.
5. If the step fails, read the log output for the failing test name and error message to diagnose the problem.

---

## Exercise 2 — Add browser caching to the workflow

Extend the workflow from Exercise 1 to cache the Playwright browser binaries using `actions/cache@v4`. The cache key should be based on the hash of `package-lock.json`.

---

## Exercise 3 — Pass a `BASE_URL` environment variable

1. In `playwright.config.ts`, set `baseURL` to `process.env.BASE_URL ?? 'http://localhost:8081'`.
2. In the workflow, pass `BASE_URL: http://localhost:8081` as an environment variable to the `npx playwright test` step.
3. Write a test that uses `page.goto('/')` (relative path) and asserts the page title is `"Journey Blog"`.

---

## Exercise 4 — Pass a secret to the workflow

1. In the GitHub repository settings, create a **secret** called `API_KEY` with any value (e.g. `test-secret-123`).
2. In the workflow, pass `API_KEY: ${{ secrets.API_KEY }}` to the test step.
3. Write a test that reads `process.env.API_KEY` and asserts it is defined (not `undefined`).

> **Note:** You can simulate this locally by running `API_KEY=test-secret-123 npx playwright test`.

---

## Exercise 5 — Upload the HTML report as an artifact

Add two steps to the workflow:
1. Run `npx playwright test` with `continue-on-error: true`.
2. Upload the `playwright-report/` folder as a GitHub Actions artifact using `actions/upload-artifact@v4` with `if: always()` and a retention of 7 days.

---

## Exercise 6 — Configure retries based on the `CI` environment variable

Update `playwright.config.ts` so that:
- `retries` is `2` when `process.env.CI` is set.
- `retries` is `0` otherwise.

In the workflow, ensure the `CI` environment variable is passed to the test step. Write a test that always fails, run it locally with `CI=true npx playwright test`, and verify it is attempted three times in the output.

---

## Exercise 7 — Load environment-specific `.env` files

1. Create three env files in the project root:
   - `.env.local` with `BASE_URL=http://localhost:8081`
   - `.env.staging` with `BASE_URL=https://staging.example.com`
   - `.env.test` with `BASE_URL=https://test.example.com`
2. Update `playwright.config.ts` to read the `ENV` environment variable (defaulting to `'local'`) and load the matching `.env.{ENV}` file using `dotenv` and `path.resolve`.
3. Remove any hardcoded fallback from `baseURL` — it should come entirely from the loaded env file.
4. Write a test that navigates to `'/'` and asserts the page title is `'Journey Blog'`.
5. Verify the setup works locally by running:
   - `npx playwright test` (should use `.env.local`)
   - `ENV=staging npx playwright test` (should fail to connect, confirming the URL switched)
6. Update the CI workflow step to pass `ENV: staging` as an environment variable.
