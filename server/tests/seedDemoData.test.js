const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");

test("demo seeder dry-run validates requested data without connecting to MongoDB", () => {
  const scriptPath = path.join(__dirname, "..", "scripts", "seedDemoData.js");
  const output = execFileSync(process.execPath, [scriptPath, "--dry-run"], {
    encoding: "utf8",
    env: {
      ...process.env,
      DEMO_SEED_PASSWORD: "test-only-demo-password",
    },
  });
  const jsonStart = output.indexOf('{\n  "mode":');
  const summary = JSON.parse(output.slice(jsonStart));

  assert.equal(summary.mode, "dry-run");
  assert.equal(summary.users, 100);
  assert.equal(summary.organizers, 20);
  assert.equal(summary.travelers, 79);
  assert.ok(summary.destinations >= 80);
  assert.equal(summary.trips, 60);
  assert.equal(summary.acceptedRequests, 500);
  assert.equal(summary.payments, 500);
  assert.equal(summary.reviews, 500);
  assert.equal(summary.valid, true);
});
