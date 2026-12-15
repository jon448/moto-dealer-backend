import assert from "node:assert/strict";
import { createServer } from "node:http";
import { after, before, test } from "node:test";
import { createApp } from "../app.js";

const sampleMotor = {
  id: 1,
  name: "Honda CBR150R",
  brand: "Honda",
  year: 2025,
  price: 37300000,
  description: "Motor sport.",
  image: null,
};

const motors = new Map([[sampleMotor.id, sampleMotor]]);
let nextId = 2;
const mockModel = {
  async findAll() {
    return Array.from(motors.values());
  },
  async findById(id) {
    return motors.get(id) || null;
  },
  async create(motor) {
    const created = { id: nextId++, ...motor };
    motors.set(created.id, created);
    return created;
  },
  async update(id, motor) {
    if (!motors.has(id)) return null;
    const updated = { id, ...motor };
    motors.set(id, updated);
    return updated;
  },
  async remove(id) {
    return motors.delete(id);
  },
};

let server;
let baseUrl;

before(async () => {
  server = createServer(
    createApp({ motors: mockModel, checkDatabase: async () => undefined }),
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("GET root returns an API overview with endpoint links", async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);

  const html = await response.text();
  assert.match(html, /Moto Dealer API/);
  assert.match(html, /href="\/api\/health"/);
  assert.match(html, /href="\/api\/motors"/);
});

test("GET list and detail return motor data", async () => {
  const listResponse = await fetch(`${baseUrl}/api/motors`);
  assert.equal(listResponse.status, 200);
  assert.deepEqual((await listResponse.json()).data, [sampleMotor]);

  const detailResponse = await fetch(`${baseUrl}/api/motors/1`);
  assert.equal(detailResponse.status, 200);
  assert.deepEqual((await detailResponse.json()).data, sampleMotor);
});

test("POST validates input and creates a motor", async () => {
  const invalidResponse = await fetch(`${baseUrl}/api/motors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...sampleMotor, year: "2025" }),
  });
  assert.equal(invalidResponse.status, 400);

  const response = await fetch(`${baseUrl}/api/motors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Yamaha NMAX 155",
      brand: "Yamaha",
      year: 2025,
      price: 32600000,
    }),
  });
  assert.equal(response.status, 201);
  const { data } = await response.json();
  assert.equal(data.description, "");
  assert.equal(data.image, null);
});

test("PUT updates an existing motor and DELETE removes it", async () => {
  const updatedMotor = {
    name: "Honda CBR250RR",
    brand: "Honda",
    year: 2025,
    price: 66800000,
    description: "Motor sport dua silinder.",
    image: null,
  };
  const updateResponse = await fetch(`${baseUrl}/api/motors/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedMotor),
  });
  assert.equal(updateResponse.status, 200);
  assert.equal((await updateResponse.json()).data.name, "Honda CBR250RR");

  const deleteResponse = await fetch(`${baseUrl}/api/motors/1`, {
    method: "DELETE",
  });
  assert.equal(deleteResponse.status, 200);

  const missingResponse = await fetch(`${baseUrl}/api/motors/1`);
  assert.equal(missingResponse.status, 404);
});

test("health endpoint reports database availability", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: "ok",
    database: "connected",
  });
});
