# Shared Renovate policy

## Policy at a glance

| Area | Policy |
| --- | --- |
| Base | Keep `config:best-practices`; disable the Dependency Dashboard explicitly. |
| Routine groups | Stable `all non-major dependencies` and `all major dependencies` groups; isolate TypeScript and ESLint stack into `TypeScript and ESLint stack`. Ordinary library and tool majors remain enabled. |
| Runtime release lines | Hold Python and Go within the current major/minor, and Node and .NET within the current major. Group runtime maintenance separately from minor upgrades. |
| Cadence | Monday in `America/Chicago`; `github>MooseGooseConsulting/renovate-config:frequent` opts into daily updates. |
| Security | GitHub vulnerability-fix PRs remain separate, immediate, uncapped and subject to the same merge rules. |
| Safety | Keep the four-day release-age policy and existing exceptions. GitHub enforces repository rules on auto-merge. |

## Rules

- Never push commits to `renovate/` branches. Fix problems on the default branch so Renovate retains ownership and can regenerate its PRs.
- Renovate PRs are the inbox. The dashboard is disabled; inspect runner logs and GitHub Security alerts for held updates and vulnerabilities.
- Group TypeScript, ESLint, `@eslint/*`, `typescript-eslint`, `@typescript-eslint/*`, and ESLint plugins/config packages separately from other major and non-major work. A broken lint stack should not block the main major group.
- Keep language runtime migrations deliberate: Python `3.13 → 3.15`, Go `1.24 → 1.25`, Node `24 → 26`, and .NET `10 → 11` are not routine Renovate updates. The rules target recognized runtime sources, including official Docker images, runtime version files, asdf/mise tools, supported setup-action inputs, Python `requires-python`, npm Node engines, Go module directives, and .NET `global.json` SDKs. Ordinary Go, npm, PyPI and NuGet libraries retain major updates.
- Auto-merge routine library minors, patches, digests and pins, including PyPI libraries. Major releases and the TypeScript/ESLint group require manual review.
- Use `separateMinorPatch` for Python, Go, Node and .NET runtimes. Runtime patches, digests and pins can auto-merge in `runtime-maintenance`. Allowed runtime minor upgrades go to the manual `runtime-upgrades` group. Disabled release lines remain disabled.
- Renovate [waits for passing checks](https://docs.renovatebot.com/key-concepts/automerge/#absence-of-tests) on a subsequent run (`platformAutomerge: false`, `ignoreTests: false`). Without reported checks, the PR stays open. A successful check may only cover metadata. Require the relevant builds and tests in GitHub branch rules to guarantee their coverage. Required reviews still apply. Consumers can narrow eligibility locally with later package rules.
- Docker tags such as `python:3.13-slim` have minor-version semantics and may move behind a tag. A versioned tag plus digest makes the selected image reproducible; an unversioned or floating tag can move independently of these version filters. Hardcoded script versions, custom images, unsupported aliases, workflow matrices and unrecognized variables are not automatically covered.
- Docker updates without release timestamps are not held indefinitely; dated Docker updates still wait four days. npm, PyPI and the custom GHCR datasource retain their existing age policies.
- Runtime security updates that require a new release line must be handled deliberately. Security PRs are not grouped with routine updates and may exceed the ordinary PR limit. Standalone lock-file maintenance is disabled; lockfiles are refreshed with dependency updates where supported.
- A repository opting into the faster cadence extends both the shared default and `github>MooseGooseConsulting/renovate-config:frequent`, with `:frequent` last. The existing release-age soak still applies.

Renovate's [Docker versioning](https://docs.renovatebot.com/modules/versioning/docker/), [Node versioning](https://docs.renovatebot.com/modules/versioning/node/) and [GitHub Actions manager](https://docs.renovatebot.com/modules/manager/github-actions/) describe the underlying extraction and version behavior.
