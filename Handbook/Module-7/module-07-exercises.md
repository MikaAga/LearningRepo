# Module 7: Exercises

## Setup — Start This Module From a Clean Repository

The exercises in Modules 1–6 pointed Playwright at a local test application (`http://localhost:8081`) running in Docker on your machine. A GitHub Actions runner has no access to that application, so any pipeline built against that URL will fail — not because of a mistake in your workflow, but because the target simply doesn't exist in CI.

To fix this, this module resets to Playwright's own default setup, which targets the public site `https://playwright.dev/` — a real target the CI runner can reach. Before starting Exercise 1:

1. **Commit your work from Modules 1–6** so nothing is lost:
   ```bash
   git add .
   git commit -m "Complete modules 1-6 exercises"
   ```
2. **Checkout `main`** to return to the original, unmodified course state:
   ```bash
   git checkout main
   ```
3. **Create a new branch from `main`** so this module starts from a clean repo, isolated from your earlier work:
   ```bash
   git checkout -b training/yourname/module-07-ci
   ```
4. **Re-initialize Playwright** to restore the default configuration, demo test, and CI workflow:
   ```bash
   npm init playwright@latest
   ```
   When prompted, choose TypeScript, keep the default `tests` folder, and answer **yes** to *"Add a GitHub Actions workflow?"*. This overwrites `playwright.config.ts` with the default config (no hardcoded `baseURL`), regenerates `tests/example.spec.ts` with a test that navigates to `https://playwright.dev/`, and creates `.github/workflows/playwright.yml` for you.
5. **Continue through the exercises below** using this default setup. Every exercise in this module targets `https://playwright.dev/`, so the pipeline can run successfully with no local dependencies.

---

## Exercise 1 — Review and run the generated GitHub Actions workflow

> **Important — applies to all exercises in this module:** Never push directly to `main`. For each exercise, create a feature branch, push it to GitHub, and open a pull request targeting `main`. The workflow is configured to trigger on pull requests to `main`, so the pipeline will run automatically when the PR is opened or updated.
>
> **Why does the pipeline run before the workflow is merged?** For pull requests within the same repository, GitHub Actions uses the workflow file from your **feature branch** — not from `main`. This means the pipeline runs correctly even on the very first PR, before the workflow file has ever been merged.

`npm init playwright@latest` already created `.github/workflows/playwright.yml` for you in the Setup step above, so there's nothing to write from scratch here. This exercise is about reviewing what was generated and getting your first pipeline run to go green — every exercise from this point on keeps editing this same file.

Open `.github/workflows/playwright.yml` and confirm it:
1. Triggers on push to `main` and on pull requests to `main`.
2. Checks out the code.
3. Sets up Node.js latest.
4. Runs `npm ci`.
5. Installs Playwright browsers with `--with-deps`.
6. Runs `npx playwright test`.

**Triggering the pipeline:**

Create a branch, commit your changes, push, and open a pull request:

```bash
git add .
git commit -m "Review generated Playwright workflow"
git  git push --set-upstream origin <<branch_name>>
```

Then open a pull request from `<<branch_name>>` → `main` on GitHub. The workflow will trigger automatically when the PR is created.

**Verifying the run:**

1. Open your repository on GitHub and click the **Actions** tab.
2. You should see a workflow run named **Playwright Tests** listed — click it to open the run summary.
3. Click the **test** job to expand the step log.
4. Confirm that the `Run Playwright tests` step completed — a green tick means all tests passed, a red cross means at least one test failed.
5. If the step fails, read the log output for the failing test name and error message to diagnose the problem.

> **From here on:** each of the following exercises edits `.github/workflows/playwright.yml` (and sometimes `playwright.config.ts`) further. Push your branch (or update the same open PR) after every change so the pipeline runs again — that pipeline run is how you verify each exercise.

---

## Exercise 2 — Pass a `BASE_URL` environment variable

1. In `playwright.config.ts`, set `baseURL` to `process.env.BASE_URL ?? 'https://playwright.dev'`.
2. In the workflow, pass `BASE_URL: https://playwright.dev` as an environment variable to the `npx playwright test` step.
3. Write a test that uses `page.goto('/')` (relative path) and asserts the page title contains `"Playwright"`.

---

## Exercise 3 — Pass a secret to the workflow

1. In the GitHub repository settings, create a **secret** called `API_KEY` with any value (e.g. `test-secret-123`).
2. In the workflow, pass `API_KEY: ${{ secrets.API_KEY }}` to the test step.
3. Write a test that reads `process.env.API_KEY` and asserts it is defined (not `undefined`).

> **Note:** You can simulate this locally by running `API_KEY=test-secret-123 npx playwright test`.

---

## Exercise 4 — Upload the HTML report as an artifact

Add two steps to the workflow:
1. Run `npx playwright test` with `continue-on-error: true`.
2. Upload the `playwright-report/` folder as a GitHub Actions artifact using `actions/upload-artifact@v4` with `if: always()` and a retention of 7 days.

---

## Exercise 5 — Configure retries based on the `CI` environment variable

Update `playwright.config.ts` so that:
- `retries` is `2` when `process.env.CI` is set.
- `retries` is `0` otherwise.

In the workflow, ensure the `CI` environment variable is passed to the test step. To see retries in action, temporarily break one of your existing tests — for example, change the title assertion in `tests/example.spec.ts` to expect a title that doesn't exist — so it always fails. Run it locally with `CI=true npx playwright test` and verify it is attempted three times in the output. Once you've confirmed the retries, revert the assertion back to its original, passing value.

---

## Exercise 6 — Load environment-specific `.env` files

1. Create three env files in the project root:
   - `.env.node` with `BASE_URL=https://playwright.dev`
   - `.env.java` with `BASE_URL=https://playwright.dev/java`
   - `.env.python` with `BASE_URL=https://playwright.dev/python`
2. Update `playwright.config.ts` to read the `ENV` environment variable (defaulting to `'node'`) and load the matching `.env.{ENV}` file using `dotenv` and `path.resolve`.
3. Remove any hardcoded fallback from `baseURL` — it should come entirely from the loaded env file.
4. Write a test that navigates to `'/'` and asserts the page title contains `'Playwright'`.
5. Verify the setup works locally by running:
   - `npx playwright test` (should use `.env.node` → `https://playwright.dev`)
   - `ENV=java npx playwright test` (should use `.env.java` → `https://playwright.dev/java`)
   - `ENV=python npx playwright test` (should use `.env.python` → `https://playwright.dev/python`)
6. Update the CI workflow step to pass `ENV: node` as an environment variable, so the pipeline runs against the real site and passes.

---

## Exercise 7 — Parametrize the workflow with user inputs

1. Add `workflow_dispatch` to the `on:` block in your workflow, with an `inputs:` section that defines an `environment` parameter.
2. The `environment` input should be a `choice` type with options: `node`, `java`, and `python`. Set `default` to `node`.
3. Modify the `ENV` variable assignment in the test step to use `${{ github.event.inputs.environment || 'node' }}` — this reads the user-selected value when manually triggered, or falls back to `node` for automatic runs.
4. Commit and push to your feature branch.
5. On GitHub, go to the **Actions** tab, select the **Playwright Tests** workflow, and click **Run workflow**. You should see a dropdown to select the environment. Try selecting `java` and clicking **Run workflow** — the job should run with `ENV=java` passed to the test.
6. Verify in the workflow log that the correct environment was used by checking the step output.
