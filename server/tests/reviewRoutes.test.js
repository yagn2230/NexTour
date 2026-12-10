const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { test } = require("node:test");
const User = require("../models/userSchme");
const reviewRoutes = require("../routes/reviewRoutes");

test("review validation reports an actionable message for oversized comments", async () => {
  const originalFindById = User.findById;
  const originalJwtSecret = process.env.JWT_SECRET;
  const jwtSecret = "review-route-test-secret";
  const reviewerId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const tripId = new mongoose.Types.ObjectId();
  const app = express();
  app.use(express.json());
  app.use("/reviews", reviewRoutes);
  const server = http.createServer(app);

  try {
    process.env.JWT_SECRET = jwtSecret;
    User.findById = () => ({
      select: async () => ({ _id: reviewerId, isActive: true, role: "User" }),
    });

    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt.sign({ id: reviewerId.toString() }, jwtSecret)}`,
      },
      body: JSON.stringify({
        userId: userId.toString(),
        tripId: tripId.toString(),
        rating: 5,
        comment: "x".repeat(2001),
      }),
    });
    const result = await response.json();

    assert.equal(response.status, 400);
    assert.deepEqual(result.errors, [{
      field: "comment",
      message: "Comment must be 2000 characters or fewer.",
    }]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    User.findById = originalFindById;
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
  }
});
