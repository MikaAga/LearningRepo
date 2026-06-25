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
4. Assert that the response status code is `200`.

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
