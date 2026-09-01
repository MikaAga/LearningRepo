# Student Progress Notes

## Module 1 — Exercise 1

- **Strengths:** Followed setup steps independently, asked a sensible clarifying question about where to run commands, completed setup successfully without getting blocked.
- **Areas to improve:** N/A — setup exercise, no code to review.
- **Blockers / struggles:** Initially unsure where to run commands; resolved quickly after a brief explanation.
- **Notable patterns:** Proactive — asked a question before getting stuck.

## Module 1 — Exercise 2

- **Strengths:** Picked up regex syntax quickly once pointed in the right direction; fixed all issues independently after hints.
- **Areas to improve:** Missing `await` on assertion initially; needs to build habit of always awaiting Playwright assertions. Used `*` instead of `^` in regex — regex knowledge is still developing.
- **Blockers / struggles:** Didn't know `toHaveURL` accepted a regex; needed an explanation of `^` anchoring. Resolved after clear hints.
- **Notable patterns:** Did not run the test before submitting for review — worth encouraging test-first verification habit.

## Module 1 — Exercise 3

- **Strengths:** Ran the tests before submitting this time — improvement noted. Cleaned up dead code when prompted. Quickly switched to `toHaveTitle()` after feedback.
- **Areas to improve:** Initially used `var` instead of `const`; used `page.title()` manually instead of the Playwright matcher — needs to build familiarity with built-in auto-retrying assertions.
- **Blockers / struggles:** Needed prompting to understand why `toHaveTitle()` is preferred over `toBe()` on a plain string.
- **Notable patterns:** Responded well to code review feedback and fixed issues without needing the answer handed to them.

## Module 1 — Exercise 4

- **Strengths:** Quickly adopted `toHaveText()` on a locator; fixed `const` and removed unnecessary `await` on locator after single prompt.
- **Areas to improve:** Recurring `var` usage — needs to build habit of using `const`/`let`. Used `await` on a synchronous method again.
- **Blockers / struggles:** Test initially failed; needed guidance to identify the root cause. Named describe block differently from the spec — attention to requirements detail could improve.
- **Notable patterns:** Starting to self-correct faster; ran tests before submitting this time.

## Module 1 — Exercise 5

- **Strengths:** Correct locator choice (`page.locator('h1')`); used regex for URL contains check; final solution was clean and idiomatic.
- **Areas to improve:** Missing `await` on all assertions again in first attempt — this is a recurring pattern across multiple exercises.
- **Blockers / struggles:** Needed clarification on "heading" vs `<title>`; created file in wrong directory (`tests/tests/` instead of `tests/`). Both resolved after prompting.
- **Notable patterns:** `await` habit is still not fully consistent — worth reinforcing in future exercises. Asks good clarifying questions before getting stuck.
