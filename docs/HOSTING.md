# A small Linux host behind Cloudflare Tunnel

Use the [Debian 13 release card](DEBIAN.md) for the current host. These steps also apply to a small Linux VPS with a domain you control. Substitute the canonical domain for `play.example.com` throughout. Use an apex domain or a single-level subdomain.

```text
family browser ── HTTPS ── Cloudflare edge
                                  │
                       named Cloudflare Tunnel
                       initiated outbound by the VPS
                                  │
           Linux host       cloudflared
                                  │ HTTP on 127.0.0.1 only
                       The Puzzle Machine :3000
```

The connector is the reverse proxy. Both services run on the same host. The game has no database, third-party calls, install scripts or login. Keep one process for the game to keep the session cache and optional private checkpoints consistent. A small 1–2 vCPU, 2–4 GB RAM machine is a reasonable starting point based on the [release measurements](VERIFY-V3.md). That measurement excludes the operating system and connector. It is not a VPS load guarantee.

**Decide who may enter before publishing.** A published application route ordinarily lets anyone who knows or discovers the hostname play. A seed URL is a replay link, never an access control. For an invite-only site, set up a [Cloudflare Access self-hosted application](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/) covering the whole hostname, with an allow policy for the intended family members, before adding the route. This adds an authentication step at the edge. For a no-login family link, leave Access off and accept that the hostname is public. The game itself holds no addresses or player accounts.

## 1. Prepare the domain and host

- Add the domain to Cloudflare and activate the zone. If using a different registrar with full DNS setup, check existing records and DNSSEC before changing the assigned nameservers. Follow [Cloudflare’s domain setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/).
- Use a maintained Debian or Ubuntu system with systemd 252 or newer, a non-root admin account and SSH keys. Apply system updates and keep a working admin session while adjusting firewall rules. Restrict inbound SSH to your management source if possible. The game, connector metrics and origin web ports need no public inbound rule. Check both IPv4 and IPv6. Do not publish the server’s IP in an A or AAAA record for this hostname.
- Allow outbound DNS and package downloads. Allow outbound TCP and UDP 7844 for the connector. See [Cloudflare’s connectivity checks](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/troubleshoot-tunnels/connectivity-prechecks/).
- Install a supported [Node.js LTS](https://nodejs.org/en/about/previous-releases) system-wide. This build was exercised with Node 24. Use the [official installer or distribution](https://nodejs.org/en/download) appropriate to your system. The units look for `node` and `cloudflared` in `/usr/local/bin:/usr/bin:/bin`. A version manager confined to your home directory will not work with these units.
- Install a recent stable `cloudflared` from [Cloudflare’s package repository](https://pkg.cloudflare.com/). The example uses a remotely managed tunnel and `--token-file`, supported from 2025.4.0. See [tunnel run parameters](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/run-parameters/).

```sh
env PATH=/usr/local/bin:/usr/bin:/bin node --version
env PATH=/usr/local/bin:/usr/bin:/bin cloudflared --version
cloudflared tunnel run --help | grep -- --token-file
systemd --version
```

## 2. Install the game without opening a port to the Internet

Transfer your source archive over SSH, extract it under your normal account and enter the directory with `server.js`. Run these commands from there. Use a new release directory each time and keep the last known-good directory for rollback.

```sh
node --test tests/*.test.js
release="/opt/puzzle-machine/releases/$(date -u +%Y%m%dT%H%M%SZ)"
sudo install -d -m 0755 /opt/puzzle-machine /opt/puzzle-machine/releases "$release"
sudo cp -R engine public package.json server.js "$release/"
sudo chown -R root:root "$release"
sudo chmod -R u=rwX,go=rX "$release"
sudo ln -s "$release" /opt/puzzle-machine/current

sudo install -d -m 0700 /etc/puzzle-machine
sudo install -m 0600 deploy/web.env.example /etc/puzzle-machine/web.env
sudoedit /etc/puzzle-machine/web.env
```

Set `PUBLIC_ORIGIN=https://play.example.com` to the precise external origin, without a trailing slash. Use `TRUST_TUNNEL=1` only on a trusted, single-purpose host with the connector on loopback. Under that setting, rate buckets use a valid [CF-Connecting-IP](https://developers.cloudflare.com/fundamentals/reference/http-headers/) only from a loopback peer. Local software can set that header. If the header is absent, the connector shares one visitor budget. Do not add a Worker that rewrites visitor headers. The app always ignores `X-Forwarded-For`. Leave trust disabled for a standalone local demo.

```sh
sudo install -m 0644 deploy/puzzle-machine.service /etc/systemd/system/
sudo systemd-analyze verify /etc/systemd/system/puzzle-machine.service
sudo systemctl daemon-reload
sudo systemctl enable --now puzzle-machine.service
curl -fsS http://127.0.0.1:3000/healthz
ss -lnt | grep ':3000'
```

Expect `{"ok":true}` and only `127.0.0.1:3000`. If a wildcard or external address appears, stop and fix the binding. The game unit uses a dynamic unprivileged user, a read-only system view, an empty capability set, a 256 MiB V8 old-space limit, a 512 MiB process memory limit and loopback-only networking. Never copy a token into the application directory.

## 3. Create a named tunnel when ready

In the Cloudflare dashboard open **Networking → Tunnels** and create a remotely managed tunnel such as `family-puzzles`. Copy its token from **Overview → Tunnel token**. Keep the token private. Anyone who has it can run a connector for that tunnel. The supplied unit manages the connector, so skip the separate service-install command from the dashboard. See [tunnel setup](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/get-started/create-remote-tunnel/) and [tunnel permissions](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/remote-tunnel-permissions/).

In a Bash session with command tracing off, paste **only the token** into the silent prompt. This example keeps it out of the shell command history, process arguments and repository. The private file stays owned by root. The unit reads a service-specific copy via [systemd credentials](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) and the [credentials directory](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html).

```bash
set +x
sudo -v
sudo install -m 0600 /dev/null /etc/puzzle-machine/tunnel-token
IFS= read -r -s -p 'Tunnel token: ' puzzle_token
printf '\n'
printf '%s' "$puzzle_token" | sudo tee /etc/puzzle-machine/tunnel-token >/dev/null
unset puzzle_token
sudo test -s /etc/puzzle-machine/tunnel-token
sudo install -m 0644 deploy/puzzle-tunnel.service /etc/systemd/system/
sudo systemd-analyze verify /etc/systemd/system/puzzle-tunnel.service
sudo systemctl daemon-reload
sudo systemctl enable --now puzzle-tunnel.service
sudo systemctl status puzzle-machine.service puzzle-tunnel.service --no-pager
```

If the token may have been exposed, rotate it in the tunnel’s Overview tab. Replace the protected file, restart the connector and disconnect any unexpected existing replicas. Already-connected replicas may remain active after rotation. See [Cloudflare’s token rotation guide](https://developers.cloudflare.com/tunnel/reference/tunnel-tokens/).

## 4. Route the hostname and check HTTPS

1. Confirm the connector is healthy. In the tunnel’s **Routes** tab add a **Published application** for `play.example.com`. Use service type **HTTP** and address `127.0.0.1:3000`, equivalent to `http://127.0.0.1:3000`. Leave the path blank. The local server speaks HTTP on loopback. Do not point the service back at the public hostname.
2. Check the proxied hostname in Cloudflare DNS. The record should target this named tunnel. Resolve any pre-existing conflicting record deliberately. See [Cloudflare’s DNS routing guide](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/routing-to-tunnel/dns/).
3. Wait for an active edge certificate. Redirect HTTP to HTTPS at the edge. Use a host-specific redirect rule if needed. [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) affects all hosts in the zone. Leave HTTP on the local service and avoid a redirect loop.
4. Keep `/api/*` and `/healthz` uncached, including any custom Cache Rules. Preserve `X-Case-Token` for POSTs. Avoid logging this header or response bodies. Respect `no-store` on HTML and the old unversioned script and style paths. Scripts and styles under `/assets/<revision>/` can be cached. The revision comes from the content of the entire browser module and stylesheet set. Relative imports inherit the revision. Keep the full path in the cache key. An open cover asking for an older module after a switch gets an uncached redirect to the current build. The app already supplies compressed static files and policy headers.
5. With no Access policy, run the checks below. With Access, first check that a signed-out browser sees the Access challenge and that an allowed player can enter. Perform the game check after authentication.

```sh
curl -fsS https://play.example.com/healthz
curl -I http://play.example.com/
curl -I https://play.example.com/
sudo journalctl -u puzzle-machine -u puzzle-tunnel -n 35 --no-pager
```

On a phone off your home Wi-Fi, open the HTTPS root. Confirm all puzzle categories start empty. Generate a case, solve one object and open its share link in a second browser. The second browser should show an illustrated cover and start at zero progress after **Play this case**. The first browser should still be able to resume. Visit the journal, bag and room map on both. Do not share a Cloud workspace preview as the family URL.

## Maintenance, upgrades and rollback

- Allow same-origin JSON POSTs to `/api/invitation` as well as `/api/start`, `/api/play` and `/api/forget`. A cover uses one bounded generation. It has a separate allowance of 8 immediate previews per IP, refilling at 20 per minute, and 18 globally, refilling at 90 per minute. An exhausted preview allowance falls back to the prefilled form. Check the [full request limits](ENGINE.md) if adding an edge rule.
- The process holds up to 512 active games, evicting idle entries after 24 hours. A restart loses unsaved sessions. With the default unchecked **Remember on this device**, the game stays in memory. The supplied unit enables optional encrypted saves for up to seven days and 256 files under `/var/lib/puzzle-machine`. Preserve the private directory across releases. A seed link starts at the beginning of its original edition.
- For updates, run tests and repeat the release-copy commands above up to `chmod`. Keep the previous target returned by `readlink /opt/puzzle-machine/current`. Replace the symlink with the new release and restart. Use the previous path as `release` to roll back. See the [release card](DEBIAN.md) for preflight and automatic rollback. Only opted-in progress can survive a restart. The browser keeps separate bookmarks for edition 3 and earlier games. If rollback takes the site temporarily back to edition 2, keep the checkpoint directory intact. An edition 3 bookmark can resume on a matching version within the retention period. Use the [staging test](VERIFY-V3.md) before advancing the release branch.

```sh
sudo ln -s "$release" /opt/puzzle-machine/current.next
sudo mv -Tf /opt/puzzle-machine/current.next /opt/puzzle-machine/current
sudo systemctl restart puzzle-machine
curl -fsS http://127.0.0.1:3000/healthz
```

- Update Node, the OS and the connector through their maintained package sources. Connector auto-update is disabled in its unit. Restart the corresponding service after an upgrade.
- For a 502, check the local health endpoint, service binding, route URL and unit logs. For a disconnected tunnel, check outbound connectivity and the protected credential. For a 403 during play, check `PUBLIC_ORIGIN`, HTTPS and any Access policy. For repeated 429s, check visitor-IP forwarding before altering the limits.
- To take the site offline, remove the public route in Cloudflare, check the related DNS record, then run `sudo systemctl disable --now puzzle-tunnel puzzle-machine`. Retire or rotate the tunnel token if the connector will no longer be used.

Follow [the current release checks](VERIFY-V3.md) on staging and verify the system-manager configuration and public routing on the target host.
