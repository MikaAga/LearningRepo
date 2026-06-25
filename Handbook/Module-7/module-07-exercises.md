# Module 7: Exercises

## Exercise 1 — Create a basic GitHub Actions workflow

Create the file `.github/workflows/playwright.yml`. It should:
1. Trigger on push to `main` and on pull requests to `main`.
2. Check out the code.
3. Set up Node.js 20.
4. Run `npm ci`.
5. Install Playwright browsers with `--with-deps`.
6. Run `npx playwright test`.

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

## Exercise 7 — Add test sharding across 3 parallel jobs

Update the workflow to use a `matrix` strategy with `shard: [1, 2, 3]`. Each job should run `npx playwright test --shard=${{ matrix.shard }}/3`. Ensure each shard also uploads its own report artifact named `playwright-report-shard-${{ matrix.shard }}`.
