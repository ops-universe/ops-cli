# ops-cli

Developer Preview · local scaffolding and validation for Ops Universe. Node.js 22+, no dependencies. Not published to npm.

Clone an approved, reviewed revision of ops-template locally, then run from this repository:

```sh
npm ci
npm test
node src/cli.mjs init evalOps --template ../ops-template --dest ../evalOps
node src/cli.mjs validate ../evalOps
```

The initializer copies an explicitly selected local template, customizes project metadata and README, excludes Git metadata, dependency/build directories and local secrets, rejects symlinks and existing destinations, and performs no remote writes. Review generated source before committing. It does not rename every website component, install packages, create GitHub repos, publish Wikis or configure Pages yet. Validation is a structural baseline, not a security or release certification.

Branding: registered project names automatically select their own palette. Unregistered names receive a unique palette ID marked `pending-registration`; register their actual light/dark tokens in ops-ui and synchronize the template before release. The preview fallback is not an approved project identity. Use a template revision containing the palette registry.

## Preview and generated branding

Append `--dry-run` to init for a read-only manifest of files, planned changes and branding status. The actual init generates deterministic SVG favicon and wordmark plus project-specific HTML title, description and Open Graph title/description for supported website templates. Unknown projects use provisional Universe colors and remain pending registration. No canonical URL or social image URL is guessed. Review the manifest and generated assets before publishing.

## Integration verification

`node src/cli.mjs audit ../evalOps` reports seven evidence-based scaffolding checks and fails if any are blocked. `node scripts/e2e.mjs ../ops-template` generates a disposable evalOps, checks metadata, runs root tests and builds the website with a project Pages base. CI uses an immutable reviewed template commit. Root and website installs use committed lockfiles and npm ci. Website audit rejects high or critical findings. This is not release certification. Only run integration checks against trusted templates because they execute npm scripts.

## Native workspace snapshots

For explicitly trusted local sibling repositories on Linux/macOS, with Git installed:

```sh
node src/cli.mjs snapshot create /path/to/workspace evalOps guardOps > /tmp/ops-snapshot.json
node src/cli.mjs snapshot verify /path/to/workspace /tmp/ops-snapshot.json
```

The commands emit deterministic JSON, require clean tracked/untracked worktrees and compare exact HEAD commits. They never fetch, checkout, commit, push, restore or install anything. Use a trusted local root, Git binary, repository config and manifest parent directory; this is not a filesystem sandbox, a signed manifest, remote provenance verification, or an atomic multi-repository transaction. Ignored files and external dependencies are not captured. Keep concurrent writers out of the workspace. The manifest is limited to 100 repository names and 1 MiB; keep it outside the captured repositories. No VMN dependency is introduced.

## Workspace readiness

`node src/cli.mjs workspace doctor /path/to/workspace evalOps guardOps` reports each explicitly named repository's HEAD, branch and dirty state, and exits nonzero if any repository is missing, invalid, dirty or detached. Inspection errors are summarized without emitting raw Git errors or filenames. A ready result only means this local structural preflight passed; it does not establish remote repository identity, upstream freshness, unpushed work, environment dependencies, permissions or security. Same trusted-root and Git assumptions as snapshots. No automatic fixes.

## Canonical catalog scaffold (local only)

`ops-cli catalog-init agentOps --catalog /path/to/ops-catalog.json --sha256 REVIEWED_DIGEST --template /path/to/template --dest /path/to/agentOps --dry-run`

Use a reviewed, schema-validated registry from a pinned standards revision and its independently computed SHA-256. Remove `--dry-run` only for a new local destination. Existing destinations are refused. This does not create remote repositories or qualify a product. Batch checkpoints and remote inventory are separate follow-up gates.

## Local batch generation and resume

`ops-cli catalog-batch --catalog /path/to/ops-catalog.json --sha256 REVIEWED_DIGEST --template /path/to/template --root /existing/output [--dry-run] harnessOps agentOps contextOps`

All destinations are preflighted before any output write. Resume accepts an existing directory only when a fresh generation matches its entire tree (including file modes); changed directories, symlinks and unknown products are rejected. Run before installing dependencies or editing generated files. A partial failure reports the blocked product and stops. No remote writes; this assumes trusted local directories with no concurrent writers. Dry-run may create and remove isolated temporary comparison trees, never destination files. This is starter verification, not product acceptance or branding registration.

## Shared brand source

The zero-dependency scaffolder vendors exactly the two pure SVG brand modules from ops-ui commit `734f6485affea44e962a64d06fd7571ba48d43d7`; CI checks byte equality against that immutable revision. All canonical products generate four matching light/dark assets and registered palette metadata. Catalog/brand drift fails closed rather than silently falling back. Existing repositories are not modified.
