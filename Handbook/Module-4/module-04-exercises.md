# Module 4: Exercises

## Exercise 1 — GET all users and assert the status

Using the `request` fixture, send a GET request to `http://localhost:8080/users`. Assert that:
- The status code is `200`.
- `response.ok()` is `true`.

---

## Exercise 2 — Assert response body structure

Send a GET request to `http://localhost:8080/users`. Parse the JSON body and assert that:
- The response is an array.
- If the array is not empty, the first element has a `name` property and an `email` property.

---

## Exercise 3 — Assert response headers

Send a GET request to `http://localhost:8080/users`. Assert that the `content-type` response header contains the string `"application/json"`.

---

## Exercise 4 — POST request to create a user

Send a POST request to `http://localhost:8080/users` with the following JSON body:

```json
{
  "name": "Test",
  "surname": "User",
  "email": "test.user@example.com",
  "position": "Test Engineer"
}
```

Assert that:
- The status code is `201`.
- The response body contains `name` equal to `"Test"`.
- The response body has an `id` field that is defined.

---

## Exercise 5 — DELETE a user

1. First, create a user via POST to `http://localhost:8080/users` (use any valid data).
2. Read the `id` from the response body.
3. Send a DELETE request to `http://localhost:8080/users/{id}` using the returned `id`.
4. Assert that the response status code is `201`.

---

## Exercise 6 — GET a user by ID

1. Create a user via POST to `http://localhost:8080/users` and capture the returned `id`.
2. Send a GET request to `http://localhost:8080/users/{id}`.
3. Assert that:
   - The status code is `200`.
   - The response body `id` matches the `id` you created.
   - The response body has an `email` property.

---

## Exercise 7 — Combine API setup with a UI assertion

1. Use the `request` fixture to POST a new user to `http://localhost:8080/users` with a unique email address.
2. Navigate to `http://localhost:8081` in the browser using the `page` fixture.
3. Assert that the users table on the page contains the email address of the user you just created via the API.

---

## Exercise 8 — Define a User interface and type a GET response

Create a `User` interface in `tests/models/User.ts` with the following fields:
- `id` (optional `string`)
- `name` (`string`)
- `surname` (`string`)
- `email` (`string`)
- `position` (`string`)

Send a GET request to `http://localhost:8080/users` and cast the response with `as User[]`. Write assertions that use the typed object — assert that the first user's `email` contains `"@"` and that `name` is defined. Do not use string literals for property names in assertions.

---

## Exercise 9 — Use the User interface as a POST request body

Using the `User` interface from Exercise 8, construct a typed `newUser` object and pass it as the `data` option to a POST request to `http://localhost:8080/users`. Assert that:
- The status code is `201`.
- The response body, cast as `User`, has an `id` that is defined.
- The response body `email` matches the value from your `newUser` object.
- The response body `name` matches the value from your `newUser` object.

---

## Exercise 10 — Create a `UserApiService` class

Create `tests/services/UserApiService.ts`. The class should:
1. Accept an `APIRequestContext` in its constructor and store it as a private `readonly` field.
2. Store the base URL `http://localhost:8080/users` as a private `readonly` field.
3. Expose four methods, all returning typed promises:
   - `getAll()` — GET all users, return `Promise<User[]>`.
   - `getById(id: string)` — GET a single user by ID, return `Promise<User>`.
   - `create(user: Omit<User, 'id'>)` — POST a new user, return `Promise<User>`.
   - `delete(id: string)` — DELETE a user by ID, return `Promise<void>`.

All methods should cast the response JSON using `as` to the appropriate `User` type.

---

## Exercise 11 — Use `UserApiService` in tests

Using the `UserApiService` from Exercise 10:
1. Create a `describe` block for `'Users API'`.
2. Declare a `userService` variable and instantiate it inside `beforeEach` using the `request` fixture.
3. Write a test `'getAll returns a non-empty list'` that calls `userService.getAll()` and asserts the array is not empty and the first user has an `email` containing `'@'`.
4. Write a test `'create then delete a user'` that:
   - Creates a user with a unique email using `userService.create(...)`.
   - Asserts the returned `id` is defined and the `email` matches.
   - Deletes the user with `userService.delete(created.id!)`.

No raw `request.get(...)` or `request.post(...)` calls should appear in the test body.
