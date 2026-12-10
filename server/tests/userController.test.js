const assert = require("node:assert/strict");
const { test } = require("node:test");
const { applyOrganizer } = require("../controllers/userController");

test("organizer applications require at least one identity document", async () => {
  const result = { statusCode: null, body: null };
  const req = {
    authUser: { id: "64b000000000000000000001" },
    body: {
      experience: "I have organized group trips.",
      reason: "I want to guide travelers.",
      documents: [],
    },
  };
  const res = {
    status(statusCode) {
      result.statusCode = statusCode;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };

  await applyOrganizer(req, res, (error) => {
    throw error;
  });

  assert.equal(result.statusCode, 400);
  assert.equal(result.body.message, "Upload an identity document to apply as an organizer.");
});
