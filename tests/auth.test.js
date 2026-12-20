import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { createApp } from "../app.js";

const users = new Map();
let nextId = 1;
const mockUserModel = {
  async create(user) {
    if (users.has(user.email)) {
      const error = new Error("Duplicate email");
      error.code = "ER_DUP_ENTRY";
      throw error;
    }
    const created = {
      id: nextId++,
      name: user.name,
      email: user.email,
      created_at: "2026-12-20T00:00:00.000Z",
    };
    users.set(user.email, { ...created, passwordHash: user.passwordHash });
    return created;
  },
};

let server;
let baseUrl;

before(async () => {
  server = createServer(
    createApp({
      users: mockUserModel,
      checkDatabase: async () => undefined,
    }),
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("POST /api/auth/register creates an account without returning its password", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "  Rina  ",
      email: "RINA@example.com",
      password: "passw0rd-aman",
    }),
  });

  assert.equal(response.status, 201);
  const { data } = await response.json();
  assert.equal(data.name, "Rina");
  assert.equal(data.email, "rina@example.com");
  assert.equal("password" in data, false);
  assert.equal("passwordHash" in data, false);
  assert.match(
    users.get("rina@example.com").passwordHash,
    /^scrypt\$[^$]+\$[^$]+$/,
  );
  assert.notEqual(
    users.get("rina@example.com").passwordHash,
    "passw0rd-aman",
  );
});

test("POST /api/auth/register rejects invalid fields and duplicate email", async () => {
  const invalidResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Rina", email: "invalid", password: "short" }),
  });
  assert.equal(invalidResponse.status, 400);

  const duplicateResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Rina",
      email: "rina@example.com",
      password: "another-pass",
    }),
  });
  assert.equal(duplicateResponse.status, 409);
  assert.deepEqual(await duplicateResponse.json(), {
    error: "Email sudah terdaftar.",
  });
});
