# Debian 13 release card

Use the public [release branch](https://github.com/42kyynfqjv-dot/puzzlebox/tree/release) for a serving host. The main branch contains development checkpoints. No GitHub credential, npm install, model key or CI runner is needed. Verify the deployed revision with `git rev-parse HEAD` in the staging checkout. Local recovery bundles have their own history. Compare the **Git tree** with `git rev-parse HEAD^{tree}` across both histories.

## First start

1. Use a maintained Node.js 22 or 24 runtime available to system services, with `node --version` under the service PATH. The server is plain Node ES modules. From an unpacked source directory run `node --test tests/*.test.js` as a disposable **unprivileged** user. Keep production environment files and state out of this account. Full browser verification runs separately.
2. Have the host administrator stage only `engine/`, `public/`, `package.json` and `server.js` inside a root-owned release directory. Preserve the directory names. Link `/opt/puzzle-machine/current` to it. Keep writable state outside the checkout. Use [the example unit](../deploy/puzzle-machine.service) or an existing hardened equivalent. The example runs as a dynamic non-root user with a private systemd state directory. Install service definitions separately as root. Never install an incoming unit or shell script automatically.
3. In `/etc/puzzle-machine/web.env` set `PUBLIC_ORIGIN=https://mysteriesahead.com` and `TRUST_TUNNEL=1`. Substitute the exact canonical HTTPS origin with no trailing slash if it changes. The unit sets `NODE_ENV=production`, `HOST=127.0.0.1`, `PORT=3000` and `SAVE_DIR=/var/lib/puzzle-machine`. With a named service user make that last directory service-owned, mode 0700. Keep all other application files read-only to that user. Remove SAVE_DIR to disable persistent saves. Keep a single writer.
4. After reviewing and installing the unit, run these checks from the host.

```sh
sudo systemd-analyze verify /etc/systemd/system/puzzle-machine.service
sudo systemctl daemon-reload
sudo systemctl enable --now puzzle-machine
curl -fsS --max-time 4 http://127.0.0.1:3000/healthz
curl -fsS --max-time 4 http://127.0.0.1:3000/ >/dev/null
ss -lnt | grep ':3000'
```

Expect `{"ok":true}` and only a loopback listener on this port. The health response checks the process. The entry page and game tests check additional behavior.

## Save compatibility

**Remember on this device** is unchecked on a new case. A normal session is held in memory. A process change ends it. If the player opts in, keep `SAVE_DIR` and the same browser origin across releases. Before promotion, verify one such saved game in both directions with [the staging test](VERIFY-V3.md). It uses a temporary directory, a different local port and the previous and proposed applications. The production process stays running throughout this test.

The new visiting programme changes no storage, service unit, domain, tunnel setting or write permission. A rollback to the preceding third-edition release can read the game position. A code issued in the newest serial range then shows the earlier production’s cast and story until the new build is restored. The new illustration and report return on re-upgrade. For a group demonstration, leave one release in place while people play. A process restart ends games without opt-in.

## Edge

Keep inbound web ports closed. Configure an outbound [Cloudflare named tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/) on the host. For the published hostname use the apex domain and `http://127.0.0.1:3000`. Configure the HTTPS redirect at the edge. Keep tunnel credentials in the separate connector service. Enable visitor IP forwarding only on a trusted host where loopback is private. Keep `/api/*`, `/healthz`, HTML and the original unversioned script and style paths uncached. The page points to `/assets/<revision>/` for scripts and styles. This directory can be cached. Its name changes when the files change, including lazy imports. Preserve that path through the proxy. Avoid script injection or rewriting. After DNS and TLS are active check `https://mysteriesahead.com/healthz` and open the game in a fresh browser. See [Hosting](HOSTING.md) for tunnel setup and optional Access controls.

## Safe update and rollback

* Let a root-controlled deployer poll **only** `refs/heads/release`. Compare the last successful commit with the upstream head and accept fast-forwards only. Use a deployment lock. Fetch to a separate staging directory with no service credentials. Validate under a different unprivileged account with private temporary storage, then smoke-test on a different loopback port and a **separate** save directory. Failure at this point leaves the previous release untouched.
* Retain the old symlink target. Atomically rename a prepared symlink to `current` on the same filesystem, restart the game, retry a short local health check and verify the homepage. On failure restore the old link and restart, check again and quarantine the failed revision. Avoid an endless restart loop. Record the accepted commit outside both releases. Do not redeploy the app merely because DNS or the tunnel is down. An intentional rollback can be pinned locally while a forward fix is prepared.
* Every seed URL carries an edition. A shared link always starts a fresh game. Opted-in progress uses an encrypted `PM02` checkpoint keyed by a private browser token, for up to seven days since the last saved move, up to 256 checkpoints. Keep that directory, the canonical origin and browser storage intact. A restart drops in-memory games without opt-in. No login or token recovery is provided. Never log request bodies or include saves in releases.
* A routine upgrade keeps the checkpoint envelope and version-specific generators. A rollback can resume retained saves for the editions it understands. Older cover screens cannot read edition 3. Newer games use a separate bookmark and stay unavailable until a supporting release returns. Leave their files intact. No data conversion is needed for the upgrade from the second edition. Keep a private snapshot of state before any future format migration, pause writes during the snapshot, and require a tested reader before replacing old data. Use an isolated copy for recovery testing. Never include state in Git, deployment bundles or diagnostics.
