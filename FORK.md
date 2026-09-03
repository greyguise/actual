# greyguise/actual — Nat's fork of actualbudget/actual

Personal fork of [actualbudget/actual](https://github.com/actualbudget/actual),
maintained for the self-hosted Actual instance at **actual.thenotoria.com**
(container `actual-budget` on the home Mac Mini, OrbStack; behind Caddy).

## Divergence from upstream

Only ONE change on top of the nearest upstream release:

### KRW treated as a 2-decimal currency (`decimalPlaces: 2`)

File: `packages/loot-core/src/shared/currencies.ts`

Upstream declares Korean Won with `decimalPlaces: 0`, but the rest of the app
(amount input, register, sync importers, report numbers) hardcodes a 2-decimal
"stored amount ×100" convention. For KRW budgets that makes stored amounts
100× inflated and views disagree (sidebar shows −₩50,000,000 while the register
shows 500,000.00). This is the upstream bug family #6954 / #7650 / #8858.

This fork declares KRW as `decimalPlaces: 2` so every path (input, register,
balances, budgets, reports, sync) agrees on the ×100 convention — exactly like
USD. Consequences:

- Stored data written under the old assumption is already 2dp-shaped
  → **no migration needed**.
- If upstream later ships the true 0dp fix (divide-by-100 migration),
  existing data migrates cleanly.
- Sync layers (GoCardless, SimpleFIN, etc.) assume 2dp integers, matching.
- KRW users who want whole-won display use Settings → Format →
  **Hide decimal places** (display-only; safe to toggle).
- The currency registry entry is the only production code change;
  unit test adjusted. No e2e/VRT/release-notes changes.

## Re-syncing with upstream

```sh
git fetch upstream
git merge upstream/master        # resolve; keep the currencies.ts hunk
yarn build:server                # local smoke build
git push origin main
```

Tag a release to publish the Docker image:

```sh
git tag v26.9.0-krw1 && git push origin v26.9.0-krw1
```

## Docker image

`.github/workflows/fork-release.yml` builds and publishes
`ghcr.io/greyguise/actual-server` on every `main` push / `v*` tag /
manual dispatch (amd64 + arm64), using upstream's `ubuntu.Dockerfile`.

The live container currently runs a locally-built client bundle injected
into the stock `actualbudget/actual-server:latest` image
(see commit `5c0febf1`). Future re-deploys should switch the compose file to
`ghcr.io/greyguise/actual-server:<tag>` for reproducible upgrades.

## Layout notes

- Upstream remote: `git@github.com:actualbudget/actual.git`
- Origin: `git@github.com:greyguise/actual.git`
- Live deployment: Mac Mini (nathanielho@100.64.0.1), compose in
  `~/actual-budget/docker-compose.yml`, data in `~/actual-budget/data`
  (mounted at `/data` in the container).
