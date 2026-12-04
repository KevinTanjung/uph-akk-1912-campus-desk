import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

for (const name of ["campus_desk", "campus_desk_demolition", ""]) {
  test(`sample seed refuses unsafe database name: ${name || "missing"}`, () => {
    const result = spawnSync(process.execPath, ["--import", "tsx", "scripts/seed-demo.ts"], {
      encoding: "utf8",
      env: { ...process.env, MONGODB_DB: name, MONGODB_URI: "mongodb://127.0.0.1:1", DEMO_PASSWORD: "Sample-Password-2026!" },
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Use a separate campus_desk_demo or campus_desk_test database/);
  });
}
