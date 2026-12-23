
import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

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

