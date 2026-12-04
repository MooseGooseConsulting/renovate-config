# Private first-party GHCR access

The fleet workflow supplies its short-lived `GITHUB_TOKEN` to a Docker host rule
for `https://ghcr.io`. The rule supports private image digest lookups, including
Beast's NVIDIA Noble ARM64 builder. GitHub platform operations still use the
existing Renovate PAT or App token. Third-party GHCR publication dates still use
the existing GitHub Packages API datasource and its platform-token scope check.

The package grants read access to this workflow repository. On the published
`beast-lyrical-builder` package page, open **Package settings**, find **Manage
Actions access**, choose **Add repository**, select
`MooseGooseConsulting/renovate-config`, and grant **Read**. Keep package visibility
private. This is separate from the source-repository link and inherited access.
The Docker lookup succeeds after that ACL is present and the workflow has
`packages: read`. No additional PAT is needed.

The host rule matches the registry and `docker` datasource. Renovate 44.236.4
authenticates some manifest requests through `/v2/` before the image path, so an
image-path-only rule does not cover the complete lookup. The job token's package
permissions enforce the private-package boundary. If another package grants this
workflow repository access, the job can read that package too.

After the package exists and the ACL is configured, dispatch a full dry run for
`MooseGooseConsulting/beast-lyrical`. Confirm the candidate image resolves to a
digest without an authentication lookup warning, then allow the weekly run to
propose the digest update. Revoke this repository's package Actions access to
remove that private read permission. The job credential expires with its job.

[GitHub package access](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility)
and [Renovate host rules](https://docs.renovatebot.com/configuration-options/#hostrules)
describe these controls.
