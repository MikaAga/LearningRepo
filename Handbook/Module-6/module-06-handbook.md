# Module 6: Framework Configuration

## Introduction

Playwright's behaviour is controlled by a single configuration file: `playwright.config.ts`. In this module you will learn how to read and write that file to run tests on multiple browsers, configure screenshots, videos, and traces for debugging, choose reporters, and tune parallel execution.

> **Full configuration reference:** [playwright.dev/docs/test-configuration](https://playwright.dev/docs/test-configuration)

---

## 1. The `playwright.config.ts` File

### Theory

When you run `npx playwright test`, Playwright looks for `playwright.config.ts` (or `.js`) in the project root. Everything about how tests are discovered and executed is defined here.

### Basic Structure

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Directory where test files live
  testDir: './tests',

  // Maximum time a single test may take
  timeout: 30_000,

  // How many times to retry a failing test
  retries: 0,

  // Base URL used by page.goto('/path') relative navigations
  use: {
    baseURL: 'https://example.com',
    // Actions timeout (default: 5s)
    actionTimeout: 5_000,
  },

  // Browser projects (see section 2)
  projects: [],
});
```

### Key Top-Level Options

| Option | Description | Default |
|---|---|---|
| `testDir` | Folder to scan for spec files | `'./tests'` |
| `timeout` | Per-test timeout in ms | `30000` |
| `retries` | Retry count for failing tests | `0` |
| `workers` | Number of parallel workers | CPU count / 2 |
| `fullyParallel` | Run tests within a file in parallel | `false` |
| `reporter` | Output format(s) | `'list'` |
| `use` | Default options for all tests | — |

**Docs:** [Test configuration](https://playwright.dev/docs/test-configuration) · [`use` options](https://playwright.dev/docs/test-use-options)

---

## 2. Running Tests on Multiple Browsers

### Theory

Playwright uses **projects** to define browser configurations. Each project is an independent run of the test suite in a specific browser or device.

### Example: Three-browser configuration

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
```

Run all projects:

```bash
npx playwright test
```

Run a single project:

```bash
npx playwright test --project=chromium
```

### Mobile Emulation

```ts
{
  name: 'mobile-chrome',
  use: { ...devices['Pixel 5'] },
},
{
  name: 'mobile-safari',
  use: { ...devices['iPhone 13'] },
},
```

`devices` is a built-in dictionary of real device profiles (viewport, user agent, touch support).

**Docs:** [Test projects](https://playwright.dev/docs/test-projects) · [Browser & device emulation](https://playwright.dev/docs/emulation)

---

## 3. Configuring Screenshots, Videos, and Traces

### Theory

Playwright can capture rich debugging artifacts automatically so you can understand exactly what happened when a test fails.

| Artifact | Config key | Values | Docs |
|---|---|---|---|
| Screenshot | [`screenshot`](https://playwright.dev/docs/screenshots) | `'off'`, `'on'`, `'only-on-failure'` | [Screenshots](https://playwright.dev/docs/screenshots) |
| Video | [`video`](https://playwright.dev/docs/videos) | `'off'`, `'on'`, `'retain-on-failure'`, `'on-first-retry'` | [Videos](https://playwright.dev/docs/videos) |
| Trace | [`trace`](https://playwright.dev/docs/trace-viewer-intro) | `'off'`, `'on'`, `'retain-on-failure'`, `'on-first-retry'` | [Trace viewer](https://playwright.dev/docs/trace-viewer-intro) |

### Default Storage Location

All artifacts are written to the `test-results/` directory in the project root. Each test gets its own subdirectory named after the test title and browser:

```
test-results/
  my-test-chromium/
    trace.zip
    video.webm
    test-failed-1.png
  another-test-firefox/
    trace.zip
```

The root output folder can be overridden with [`outputDir`](https://playwright.dev/docs/api/class-testconfig#test-config-output-dir) in `playwright.config.ts`:

```ts
export default defineConfig({
  outputDir: './artifacts', // custom location for all test artifacts
});
```

### Recommended CI Configuration

```ts
use: {
  baseURL: 'https://example.com',
  screenshot: 'only-on-failure',  // capture screenshot only when test fails
  video: 'retain-on-failure',     // keep video only when test fails
  trace: 'on-first-retry',        // record trace on the first retry
},
```

### Viewing a Trace

After a run, open the trace viewer:

```bash
npx playwright show-trace path/to/trace.zip
```

Or upload to [trace.playwright.dev](https://trace.playwright.dev).

The trace viewer shows a timeline of every action, before/after screenshots for each step, network requests, and console logs — all in a single interactive view.

**Docs:** [Trace viewer intro](https://playwright.dev/docs/trace-viewer-intro) · [Screenshots](https://playwright.dev/docs/screenshots) · [Videos](https://playwright.dev/docs/videos)

### Enabling Globally vs Per-Test

You can also enable tracing inside a single test:

```ts
test('traced test', async ({ page, context }) => {
  await context.tracing.start({ screenshots: true, snapshots: true });
  await page.goto('https://example.com');
  await context.tracing.stop({ path: 'trace.zip' });
});
```

---

## 4. Reporters

### Theory

Reporters control how test results are displayed. Playwright ships with several built-in reporters.

| Reporter | Description |
|---|---|
| `list` | Line-by-line output in the terminal (default) |
| `dot` | Compact dot-per-test output |
| `html` | Interactive HTML report saved to `playwright-report/` |
| `json` | Machine-readable JSON file |
| `junit` | JUnit XML (used by many CI systems) |
| `github` | GitHub Actions annotations |

### Configuring Multiple Reporters

```ts
export default defineConfig({
  reporter: [
    ['list'],                        // terminal output
    ['html', { open: 'never' }],     // HTML report, don't auto-open browser
    ['json', { outputFile: 'results.json' }],
  ],
});
```

### Opening the HTML Report

```bash
npx playwright show-report
```

The HTML report is interactive — you can filter by status, expand test steps, view screenshots, and open traces directly from the browser.

**Docs:** [Test reporters](https://playwright.dev/docs/test-reporters)

---

## 5. Parallel Execution and Worker Configuration

### Theory

By default Playwright runs **test files** in parallel (one worker per file) but runs tests **within a file** sequentially. You can change both behaviours.

### Workers

```ts
export default defineConfig({
  workers: 4,          // fixed number of workers
  // or
  workers: '50%',      // percentage of CPU cores
});
```

### Fully Parallel

Run all tests (including those in the same file) in parallel:

```ts
export default defineConfig({
  fullyParallel: true,
});
```

Or per file:

```ts
// at the top of a spec file
test.describe.configure({ mode: 'parallel' });
```

### Serial Execution

Force tests within a describe to run one after another (and stop on first failure):

```ts
test.describe.configure({ mode: 'serial' });
```

This is useful when tests have dependencies (e.g. creating a resource in test 1 and using it in test 2).

### Retries

```ts
export default defineConfig({
  retries: 2, // retry failing tests up to 2 times
});
```

**Docs:** [Parallelism](https://playwright.dev/docs/test-parallel) · [Retries](https://playwright.dev/docs/test-retries)

Or via CLI (useful in CI without changing the config):

```bash
npx playwright test --retries=2
```

### Complete Example Config

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,  // retry in CI, not locally
  workers: process.env.CI ? 2 : undefined,
  fullyParallel: true,

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  use: {
    baseURL: 'https://example.com',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

---

## Summary

- `playwright.config.ts` is the single source of truth for all framework settings.
- **Projects** allow one config to drive tests across Chromium, Firefox, WebKit, and mobile emulators.
- `screenshot`, `video`, and `trace` capture artifacts automatically — use `'retain-on-failure'` or `'on-first-retry'` in CI.
- Multiple reporters can run simultaneously; `html` provides the richest interactive view.
- `workers` and `fullyParallel` control how much parallelism to apply; `retries` handles flakiness.
