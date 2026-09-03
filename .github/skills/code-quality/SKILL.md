---
name: code-quality
description: 'Evaluate naming, TypeScript, formatting, structure, and Playwright-specific code quality of a student submission during answer review.'
user-invocable: false
---

# Skill: Code Quality Review

Use this skill to evaluate the code quality of a student's submission. This is called from the **[Check Answers](../check-answers/SKILL.md)** skill as part of Step 3.

## What to check

Work through each category below. For every issue found, note it so it can be raised as a suggestion in feedback — do **not** share this checklist with the student.

---

### 1. Naming conventions

| Item | Rule |
|------|------|
| **Test names** | Descriptive, sentence-style, explain what is being tested (e.g. `'should display error when email is missing'`) |
| **Variable names** | `camelCase`, meaningful and self-explanatory — not `x`, `el`, `btn1`, `data2` |
| **Function / method names** | `camelCase` verbs or verb phrases — not `doStuff`, `handle`, `test1` |
| **Constants** | `UPPER_SNAKE_CASE` for true module-level constants, `camelCase` for local `const` values |
| **Strings** | Use single quote: ' instead of double quote: " when defining the String value.|

---

### 2. TypeScript best practices (from [TypeScript Do's and Don'ts](https://www.typescriptlang.org/docs/handbook/declaration-files/do-s-and-don-ts.html))

| Item | Rule |
|------|------|
| **Primitive types** | Use `string`, `number`, `boolean` — never `String`, `Number`, `Boolean` |
| **Avoid `any`** | Do not use `any` as a type unless migrating JS → TS; prefer `unknown` when the type is truly unknown |
| **Callback return types** | Use `void` (not `any`) for callbacks whose return value is ignored |
| **Optional callback params** | Don't mark callback parameters optional unless the callback really may omit them |
| **Generics** | Don't declare generic types that never use their type parameter |
| **Function overloads** | Prefer union types and optional parameters over multiple overloads differing only in one position |

---

### 3. Formatting & syntax

| Item | Rule |
|------|------|
| **Semicolons** | Every statement ends with `;` |
| **Quotes** | Use single quotes `'` consistently (or double quotes `"` — but never mix) |
| **Indentation** | Consistent 2-space or 4-space indentation throughout the file |
| **Trailing whitespace** | No trailing spaces on lines |

---

### 4. Code structure & duplication

| Item | Rule |
|------|------|
| **No copy-paste duplication** | Repeated logic should be extracted into a helper or a `beforeEach` / `afterEach` hook |
| **Single responsibility** | Each test does one focused thing; setup lives in hooks, not duplicated at the top of every test |
| **No dead code** | No commented-out code or unused variables left in the submission |

---

### 5. Playwright-specific quality

| Item | Rule |
|------|------|
| **Assertion messages** | Every `expect()` call should include a descriptive failure message as its second argument, e.g. `expect(title, 'Page title should be visible').toBeVisible()` |
| **Avoid `waitForTimeout`** | Use auto-waiting assertions instead of arbitrary `page.waitForTimeout()` sleeps |
| **Prefer web-first assertions** | Use `toBeVisible()`, `toHaveText()` etc. over `.isVisible()` in `if` branches |
| **No hard-coded waits** | Timeouts hard-coded as magic numbers should be replaced with constants or removed |

---

## How to use the findings

Return a structured list of findings to the **[Check Answers](../check-answers/SKILL.md)** skill. Each finding should include:

- **Category** (Naming / TypeScript / Formatting / Structure / Playwright)
- **Severity**: `must-fix` (blocks completion) or `suggestion` (nice-to-know)
- **Location**: line or code snippet where the issue appears
- **Coaching question**: a question to prompt the student to discover the fix themselves (do not give the answer)

**Must-fix examples:**
- Missing semicolons throughout the file
- `any` used as a type where a proper type exists
- Assertion with no failure message
- Duplicated setup code across multiple tests

**Suggestion examples:**
- Variable named `el` — could be more descriptive
- Mixed quote styles in the same file
- Overload could be simplified with a union type
