# VULNHAT LABS — Threat Model (MVP)

This documents the isolation boundaries actually implemented, and the risks knowingly
accepted for this MVP pass. Read this before deploying anywhere other than a throwaway
dev environment.

## Docker socket exposure

Only the `backend` container mounts `/var/run/docker.sock`. It uses that access to run
Terraform (via subprocess) against the `kreuzwerker/docker` provider, which creates lab
containers as **siblings** of the backend container on the host daemon — never with the
socket mounted into them. This is enforced by the `lab_instance` Terraform module never
declaring a `docker.sock` volume; verify this hasn't regressed with:

```bash
grep -r docker.sock orchestrator/terraform/modules/
```

**Accepted risk**: the `backend` container itself effectively has docker-group-equivalent
access to the host (see `docker-entrypoint.sh` — it joins the host's docker GID at
startup). A remote-code-execution bug in the FastAPI app is therefore a path to
significant host access, not just app-level compromise. The correct production mitigation
is a socket proxy (e.g. `tecnativa/docker-socket-proxy`) with an explicit allowlisted API
surface, which was deliberately deferred — it adds a service plus ACL config that's out
of scope for "get a working system first." **This is the first thing to add before any
real multi-tenant/public deployment.**

## Lab container isolation

Every lab instance's containers (`docker_container.target`, `docker_container.attack_box`
in `orchestrator/terraform/modules/lab_instance/main.tf`) get, unconditionally:

- `capabilities { drop = ["ALL"] }`
- `security_opts = ["no-new-privileges:true"]`
- A hard memory limit + no swap headroom (`memory_swap == memory`)
- `cpu_shares` (relative weight, not a hard cpuset cap — a noisy lab can still contend
  for CPU with others; acceptable for MVP scale, revisit if concurrency caps rise)
- No host bind-mounts of any kind
- Their own private Docker bridge network (`vlab-net-<user8>-<lab8>`), created and
  destroyed per instance

The target container never gets a published host port — it's reachable only from the
attack-box, over that private network, at the stable DNS alias `target`. The user's only
route in is the attack-box's `ttyd` terminal.

**Accepted risk**: lab networks are ordinary Docker bridge networks, not marked
`internal = true` (that would also block the ttyd host-port publish that makes the
terminal reachable at all). This means the *host itself* can reach any lab container
directly by IP if someone goes looking for it — no different from any other container on
this box, not a new hole this project introduces, but worth knowing. Cross-lab isolation
(the actual requirement — one user's lab can't reach another's) is solid: distinct bridge
networks are mutually unreachable without an explicit connection Terraform never makes.

## Session & auth

- Dev mode (`AUTH_MODE=dev`) trusts the request body's email outright — **do not run dev
  mode on anything internet-facing.** It exists solely for local development before a
  Firebase project is configured.
- Firebase mode verifies ID tokens server-side via `firebase-admin`; the backend then
  issues its own short-lived HttpOnly session JWT (`app/core/security.py`) — routers never
  see or trust Firebase tokens directly, only this session cookie.
- Session cookie is `HttpOnly`, `SameSite=Lax`, but **not `Secure`** — this MVP runs over
  plain HTTP (no TLS termination configured). Add TLS (e.g. Caddy/nginx with a real cert,
  or a reverse proxy in front of port 18180) before any real deployment, and flip
  `secure=True` in `set_session_cookie`.

## Flag anti-cheat

Dynamic flags are generated per lab instance (`secrets.token_hex(16)`, effectively
unguessable) and compared with `hmac.compare_digest` — a leaked flag only devalues that
one instance, not the challenge for everyone else. Static flags are stored as SHA-256
hashes, not plaintext.

## Concurrency / resource exhaustion

A global cap (`LAB_GLOBAL_CAP`, default 20) and a per-user cap (1 active lab, enforced by
a partial unique index on `lab_instances`, not just an application check) bound how many
containers can exist at once. There is no cap on *static* challenge submissions or on
`checkov` subprocess invocations beyond a 30s timeout per run — a determined user could
still generate load via repeated submissions. Acceptable for MVP; add rate limiting
(e.g. per-user submit cooldown) before opening this up broadly.

## What is explicitly out of scope for this MVP

- TLS/HTTPS termination
- A docker-socket proxy (see above)
- Rate limiting on submissions
- WAF / DDoS protection
- Multi-region or HA deployment
- Audit logging beyond what's in `submissions`/`lab_instances` rows
