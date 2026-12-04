const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");

function loadConfig(env) {
  return spawnSync(process.execPath, ["-e",
    "process.stdout.write(JSON.stringify(require('./.github/renovate-diagnostic.cjs')))"],
    { cwd: process.cwd(), env, encoding: "utf8" });
}

test("no registry override without the job credential", () => {
  const result = loadConfig({});
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).hostRules, undefined);
});

test("job credential is confined to GHCR Docker lookups", () => {
  const result = loadConfig({
    RENOVATE_GHCR_READ_TOKEN: "test-only-token",
    RENOVATE_GHCR_READ_USERNAME: "test-actor",
  });
  assert.equal(result.status, 0);
  const config = JSON.parse(result.stdout);
  assert.deepEqual(config.hostRules, [{
    hostType: "docker", matchHost: "https://ghcr.io",
    username: "test-actor", password: "test-only-token",
  }]);
  assert.equal(config.token, undefined);
});

test("a registry token without a username fails before discovery", () => {
  const result = loadConfig({ RENOVATE_GHCR_READ_TOKEN: "test-only-token" });
  assert.notEqual(result.status, 0);
  assert.doesNotMatch(result.stderr, /test-only-token/);
});
