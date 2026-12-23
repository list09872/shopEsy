
import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import jwt from "jsonwebtoken";
import auth from "../middleware/auth.js";

// Set a test-only secret before importing the Express app.
process.env.JWT_SECRET ??= "shopsy-test-secret";

const { default: app } = await import("../app.js");

// These endpoints require authentication.
// Requests without valid tokens should be rejected
// before any database query is executed.
const protectedRoutes = [
  "/api/auth/me",
  "/api/items",
  "/api/shoply/orders",
  "/api/insights/summary",
];

for (const route of protectedRoutes) {
  test(`${route} rejects requests without a token`, async () => {
    const response = await request(app).get(route);

    assert.equal(response.status, 401);
    assert.equal(response.body.error, "Not logged in");
  });
}

for (const route of protectedRoutes) {
  test(`${route} rejects invalid JWT tokens`, async () => {
    const response = await request(app)
      .get(route)
      .set("Authorization", "Bearer invalid-token");

    assert.equal(response.status, 401);
    assert.equal(response.body.error, "Invalid or expired token");
  });
}

test("authentication middleware accepts a valid JWT", () => {
  const token = jwt.sign(
    { id: 1, email: "test@example.com" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const req = {
    headers: {
      authorization: `Bearer ${token}`,
    },
  };

  const res = {
    statusCode: null,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    },
  };

  let nextCalled = false;

  auth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, 1);
  assert.equal(req.user.email, "test@example.com");
});

test("authentication middleware rejects an expired JWT", () => {
  const token = jwt.sign(
    { id: 1 },
    process.env.JWT_SECRET,
    { expiresIn: -1 }
  );

  const req = {
    headers: {
      authorization: `Bearer ${token}`,
    },
  };

  const res = {
    statusCode: null,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    },
  };

  let nextCalled = false;

  auth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.error, "Invalid or expired token");
});
