import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET ??= "shopsy-test-secret";

const { default: app } = await import("../app.js");

test("authentication rejects an unsupported authorization scheme", async () => {
  const response = await request(app)
    .get("/api/items")
    .set("Authorization", "Basic invalid-token");

  assert.equal(response.status, 401);
  assert.equal(response.body.error, "Not logged in");
});

test("support API rejects a request without a message", async () => {
  const response = await request(app)
    .post("/api/support")
    .send({
      name: "Test User",
      email: "test@example.com",
    });

  assert.equal(response.status, 400);
});

test("checkout API rejects an invalid cart", async () => {
  const token = jwt.sign(
    { id: 1, email: "test@example.com" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const response = await request(app)
    .post("/api/shoply/checkout")
    .set("Authorization", `Bearer ${token}`)
    .send({
      cart: "invalid-cart",
    });

  assert.equal(response.status, 400);
});

