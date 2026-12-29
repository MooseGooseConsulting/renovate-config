/** Native self-hosted Renovate configuration; shared policy lives in default.json.
 * Discover organization and personal repositories without a rollout allowlist.
 * Apply the shared default even when a repository has no Renovate config file.
 * Include owned forks; archived repositories retain Renovate's default skip.
 * Dormant repositories listed in excludedRepositories are left out of discovery.
 */
const preset = "github>MooseGooseConsulting/renovate-config";
const target = process.env.RENOVATE_TARGET_REPOSITORY;
if (target && !/^(MooseGooseConsulting|Coldaine)\/[A-Za-z0-9_.-]+$/i.test(target)) {
  throw new Error("Target must be one MooseGooseConsulting or Coldaine repository, not a pattern.");
}

// Dormant repositories that fleet runs skip (owner decision, 2026-10-23, from the 2026-10-22
// inactive-repository report). Renovate does not open, update, rebase or close anything in them,
// so their existing Renovate PRs and Dependency Dashboard issues stay as they are, and they get no
// Renovate security-fix PRs. Their GitHub Dependabot alerts stay on. A manual run that names one
// in the workflow's repository input still processes it. To re-include a repository, delete its
// line here; the next fleet run discovers it again.
const excludedRepositories = [
  "MooseGooseConsulting/ActuarialKnowledge",
  "MooseGooseConsulting/ColdTrace",
  "MooseGooseConsulting/ComfyWatchman",
  "MooseGooseConsulting/constellation-task-gardener",
  "MooseGooseConsulting/observation-station",
  "MooseGooseConsulting/promptcannon-prd-complete",
  "MooseGooseConsulting/RepoVisUI",
  "MooseGooseConsulting/scope-atlas",
  "MooseGooseConsulting/tidbyt-agent-gateway",
];

// Monday runs are split across 5 shards spaced 2 hours apart (08:17 to 16:17 UTC, 8-hour span)
// to spread PR creation and CI load instead of hitting every repo at once.
const mondayShards = {
  "17 8 * * 1": "[0-9a-d]*",
  "17 10 * * 1": "[e-i]*",
  "17 12 * * 1": "[j-n]*",
  "17 14 * * 1": "[o-s]*",
  "17 16 * * 1": "[t-z_.-]*",
};
const schedule = process.env.RENOVATE_DIAGNOSTIC_SCHEDULE || "";
const shardGlob = mondayShards[schedule];
const ownerPatterns = shardGlob
  ? [`MooseGooseConsulting/${shardGlob}`, `Coldaine/${shardGlob}`]
  : ["MooseGooseConsulting/*", "Coldaine/*"];

const config = {
  platform: "github",
  extends: [preset],
  onboarding: false,
  requireConfig: "optional",
  autodiscover: true,
  // A repository is kept when it matches a positive pattern and none of the "!" exclusions
  // (Renovate's matchRegexOrGlobList; globs match case-insensitively).
  autodiscoverFilter: target
    ? [target]
    : [...ownerPatterns, ...excludedRepositories.map((repo) => `!${repo}`)],
  forkProcessing: "enabled",
  // Docker Hub refuses anonymous tag pagination past page 10 (renovatebot/renovate#46925). When
  // that happens Renovate drops every timestamp it fetched, and the release-age soak in
  // default.json then holds the image forever. Ten pages keeps the newest tags and their dates.
  dockerMaxPages: 10,
};

// Docker authentication probes /v2/ before looking up an image, so a package-path
// matchHost misses some requests. Scope this rule to the registry and datasource;
// GitHub's package Actions ACL limits which private packages this job can read.
// These runtime values are provided by the workflow, never by consumer presets.
const packageToken = process.env.RENOVATE_GHCR_READ_TOKEN;
const packageUsername = process.env.RENOVATE_GHCR_READ_USERNAME;
if (packageToken) {
  if (!packageUsername) {
    throw new Error("A GHCR read token requires its workflow actor username.");
  }
  config.hostRules = [{
    hostType: "docker",
    matchHost: "https://ghcr.io",
    username: packageUsername,
    password: packageToken,
  }];
}

// A manual run-now bypasses time only, never PR caps, release age, or review.
if (process.env.RENOVATE_DIAGNOSTIC_FORCE === "true") {
  config.force = { schedule: [], updateNotScheduled: true };
}

// Branch dry runs must resolve the proposed preset, not silently test main.
// Never persist a preview reference into a consumer configuration.
const previewRef = process.env.RENOVATE_PRESET_REF;
if (previewRef) {
  if (process.env.RENOVATE_DRY_RUN !== "full") {
    throw new Error("Preset previews require a full dry run.");
  }
  config.migratePresets = { [preset]: `${preset}#${previewRef}` };
  config.force = { ...config.force, configMigration: false };
}

module.exports = config;
