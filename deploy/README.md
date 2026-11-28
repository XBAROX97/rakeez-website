# Deploying Rakeez

The site is a **pure static export**. `next build` writes `out/`, and `out/` is the
whole site — there is no Node process serving it.

Target is an **nginx VPS** (`/var/www/rakeez`), confirmed 2026-08-25. The old repo
directory is named `rakeez_hostinger`, which is misleading: its `deploy.yml` already
scp'd to a VPS and restarted nginx. **`.htaccess` does nothing here — nginx ignores it.**

## Domains

**`rakeezsolutions.com` is canonical** as of the 2026-09 move. `rakeezsolutions.sa`
redirects to it and is not dead — its certificate must stay renewed for the redirect
to be reachable at all.

The redirect is a **302 on purpose**. Flip it to 301 in `nginx/rakeez.conf` at the
moment the Change of Address is filed in Search Console: Google needs a permanent
redirect to transfer authority, and a 301 issued earlier is cached by browsers
effectively forever if the move has to be paused.

There are **two separate certificates** — `.com` covers `rakeezsolutions.com` and
`www.`, `.sa` covers `rakeezsolutions.sa` and `www.`. One `ssl_certificate` cannot
serve both, which is why they get separate server blocks. Collapsing them is the
exact bug that was live before 2026-09: one block claimed all four names and pointed
at the `.com` certificate, so every visitor to `.sa` got a browser security warning.

## One-time server setup

The live server already has `sites-available/rakeez.conf` symlinked into
`sites-enabled/`. Keep that filename — copying to `sites-available/rakeez` instead
would leave **two** enabled blocks claiming the same `server_name`, and nginx would
quietly use whichever it parsed first.

```bash
sudo mkdir -p /var/www/rakeez
sudo cp -a /etc/nginx/sites-available/rakeez.conf ~/rakeez.conf.bak   # rollback copy
sudo cp deploy/nginx/rakeez.conf /etc/nginx/sites-available/rakeez.conf
sudo nginx -t && sudo systemctl reload nginx
```

TLS via certbot. **Renew with `certbot certonly --webroot -w /var/www/html`**, not the
nginx installer plugin: the plugin rewrites this file, and on 2026-09-05 it did exactly
that — repointing every server_name at the newly issued `.com` certificate and breaking
`.sa`. The `:80` block keeps `/.well-known/acme-challenge/` exempt from the HTTPS
redirect so webroot renewals work.

The deploy user needs passwordless sudo for exactly these: `mv`, `rm`, `chown`,
`find`, `nginx`, `systemctl reload nginx`.

## GitHub Actions

`.github/workflows/deploy.yml` builds, runs the design audit, then rsyncs and swaps.

**Secrets** — `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_KNOWN_HOSTS`,
`NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`,
`NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`

**Variables** — `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`,
`NEXT_PUBLIC_LIVEKIT_TOKEN_URL`

Get `VPS_KNOWN_HOSTS` with `ssh-keyscan -H <host>` **run once, locally, and eyeballed**.
Pinning it is the point; regenerating it inside CI would trust whatever answers.

### Differences from the old workflow, and why

| Old | New | Why |
|---|---|---|
| `rm -rf /var/www/rakeez/*` then `cp` | rsync to a staging dir, then two `mv`s | The old sequence serves 404s for the length of the copy. |
| `systemctl restart nginx` | `nginx -t && systemctl reload nginx` | `restart` drops in-flight connections; `reload` does not. `-t` catches a bad config before it takes the site down. |
| host key accepted implicitly | `VPS_KNOWN_HOSTS` pinned, `StrictHostKeyChecking=yes` | Otherwise the deploy trusts any host that answers on that IP. |
| no post-deploy check | smoke test on `/`, `/en/`, `/ar/`, sitemap, robots | A green deploy that serves 404s is worse than a red one. |
| — | `concurrency: cancel-in-progress: false` | Cancelling mid-rsync would leave a half-written release directory. |

## Env vars are BUILD-time

`NEXT_PUBLIC_*` are inlined into the bundle by `next build`. There is no runtime env
under a static export, so **changing one requires a rebuild**, not a restart. If they
are absent at build time the site still works and degrades honestly: no analytics,
and the contact form falls back rather than presenting a Send button that fails.

## Rotate the EmailJS credentials

The old site hardcoded `service_gwdgjge` / `template_f4y3kaw` / `knE8Uzpq_5-EwbADs`
in committed source. Rotate all three **and** set the EmailJS domain allowlist to
`rakeezsolutions.com` — the allowlist is the control that actually matters, because
an EmailJS public key is public by design and will always be readable in the bundle.
Keep `rakeezsolutions.sa` on the allowlist only for as long as that domain still
serves the form; once it is a pure redirect it can come off.

## The token server's CORS allowlist is separate

`/opt/ai-agent/token_server.py` on the VPS has its own `ALLOWED_ORIGINS` list, and it
still names only the `.sa` origins. It rejects anything else with `403 Forbidden
origin`, so the call button will fail on `.com` until `https://rakeezsolutions.com`
is added there and `sudo systemctl restart token-server` is run. Nothing in this
repo can fix that — it is a file on the server.

## Before adding a CSP

The inline theme script in `<head>` is load-bearing (it prevents a flash of the wrong
theme) and a static export cannot use per-request nonces. Use a hash:

```bash
node -e "const h=require('fs').readFileSync('out/en/index.html','utf8'); \
  const m=h.match(/<script>([\s\S]*?)<\/script>/); \
  console.log('sha256-'+require('crypto').createHash('sha256').update(m[1]).digest('base64'))"
```

Then add that hash to `script-src` alongside `'self'` and, if analytics is on,
`https://www.googletagmanager.com`. A CSP without it silently breaks theming.
