# Training Notes

## Module 1

### Exercise 1
- Student successfully completed project setup and initialization
- All example tests passed
- HTML report generated correctly
- Ready to proceed to Exercise 2

### Exercise 2
- Student correctly implemented URL navigation and assertion using `toHaveURL()` with regex pattern
- Initial submission lacked failure message on assertion
- Student promptly added descriptive failure message after feedback
- Demonstrates understanding of Playwright best practices and responsiveness to guidance
- Ready to proceed to Exercise 3

### Exercise 3
- Student correctly implemented page title assertion using `toHaveTitle()` with plain string for exact match
- Proactively included failure message on assertion without prompting
- Shows good code quality habits and internalization of feedback
- Ready to proceed to Exercise 4

### Exercise 4
- Student correctly grouped tests using `test.describe()` block
- Properly used `page.locator('h1')` to select heading element
- Used regex pattern to match heading text with `toHaveText()`
- Initially forgot `await` on locator and missing failure message
- Quickly corrected both issues after feedback
- Code now follows all best practices with meaningful error messages
- Ready to proceed to Exercise 5

### Exercise 5
- Student successfully created new spec file `add-user.spec.ts` independently
- Correctly targeted `h2` element and used regex pattern for URL assertion
- Initially missed `await` on `page.goto()` call
- Quickly identified and fixed the issue when prompted to reflect on async/await
- Test passes and follows established code quality patterns
- Demonstrates strong understanding of test structure and responsive learning
- Ready to proceed to Exercise 6

### Exercise 6
- Student successfully ran existing test in headed mode using `npx playwright test --headed`
- Demonstrated understanding of the difference between headless and headed execution
- Observed browser window opening and test execution in real time
- No code changes required — focused on practical tool usage
- Shows comfort with CLI flags and Playwright's execution modes
- Ready to proceed to Exercise 7

### Exercise 7
- Student successfully launched UI mode with `npx playwright test --ui`
- Explored the graphical test runner interface and timeline view
- Used the interface to inspect test steps and DOM at different execution points
- Demonstrates ability to work with advanced Playwright tooling
- Completed Module 1 with strong foundational knowledge

