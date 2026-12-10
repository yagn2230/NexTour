const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createCorsOptions } = require("../middleware/corsOptions");

const checkOrigin = (options, origin) => new Promise((resolve) => {
  options.origin(origin, (error, allowed) => resolve({ error, allowed }));
});

test("development CORS allows loopback origins on custom ports only", async () => {
  const options = createCorsOptions({ NODE_ENV: "development" });

  assert.deepEqual(await checkOrigin(options, "http://127.0.0.1:4179"), {
    error: null,
    allowed: true,
  });
  assert.deepEqual(await checkOrigin(options, "http://localhost:3000"), {
    error: null,
    allowed: true,
  });

  const rejected = await checkOrigin(options, "https://localhost.example.com");
  assert.equal(rejected.allowed, undefined);
  assert.equal(rejected.error.status, 403);
});

test("production CORS allows only configured origins and normalizes trailing slashes", async () => {
  const options = createCorsOptions({
    NODE_ENV: "production",
    CLIENT_URL: "https://nextour.vercel.app/",
    CORS_ORIGINS: "https://preview.nextour.app, https://admin.nextour.app",
  });

  assert.deepEqual(await checkOrigin(options, "https://nextour.vercel.app"), {
    error: null,
    allowed: true,
  });
  assert.deepEqual(await checkOrigin(options, "https://preview.nextour.app"), {
    error: null,
    allowed: true,
  });

  const rejected = await checkOrigin(options, "http://localhost:4179");
  assert.equal(rejected.allowed, undefined);
  assert.equal(rejected.error.status, 403);
});
