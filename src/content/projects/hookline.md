---
title: HookLine
order: 2
summary: A webhook delivery service that signs every request, retries failures with backoff and keeps the history of every attempt.
stack: [Python 3.12, FastAPI, SQLAlchemy 2, PostgreSQL 17, Alembic, Docker]
status: v1.0.0 released
tests: 568 tests passing with 100% line coverage at the last full run
repo: https://github.com/aref9571/HookLine
demo: /demos/hookline.mp4
poster: /demos/hookline.jpg
scene: hookline
steps:
  - "A producer posts an event with an API key and an Idempotency-Key."
  - "HookLine creates one delivery per subscribed endpoint, in the same transaction."
  - "A worker claims due deliveries with SELECT ... FOR UPDATE SKIP LOCKED, so no two workers send the same one."
  - "Attempt 1 gets a 503 and attempt 2 times out. Each retry waits longer: exponential backoff with jitter."
  - "Attempt 3 gets a 200. Every request carries an HMAC-SHA256 signature the receiver can check."
  - "After 8 failed attempts a delivery moves to dead-letter, where a user can retry it by hand."
inProgress: false
---

## What it does

Producer applications send events to HookLine's API with an API key. HookLine creates one delivery for every endpoint subscribed to that event type, and a separate worker process sends them. Each request is signed with HMAC-SHA256. Failed deliveries are retried with exponential backoff and jitter, and after the last attempt they move to a dead-letter state where a user can retry them by hand. Users manage endpoints, keys and deliveries through a JWT-protected API.

## Architecture

Two processes share one PostgreSQL database: the FastAPI app takes events and serves the management API, and the worker polls for due deliveries. Each feature package has the same four files: models, schemas, service and router. Alembic manages three migrations, and Docker Compose runs the database, a migration step, the API, the worker and a demo receiver that verifies signatures.

## The hard part

Several workers must never send the same delivery twice at once. Instead of adding a message broker, the worker claims due rows with `SELECT ... FOR UPDATE SKIP LOCKED` and sets a lease. A worker only records a result if it still holds the lease, so a crashed worker's deliveries become claimable again when the lease runs out.

The second hard part was not becoming an SSRF tool. Target URLs must be HTTPS and must not resolve to private, loopback, link-local or reserved addresses. That check runs when an endpoint is saved and again right before every delivery.

## Decisions

- PostgreSQL as the job queue, recorded in ADR 0002, so the whole service runs on one database.
- Idempotency keys on event intake: same key and same body returns the original event, same key with a different body is a 409.
- Rotating refresh tokens. Reusing an old one revokes all of that user's sessions.
- Rate limiting per API key in fixed one-minute windows, with `Retry-After` on a 429.

## Testing

388 test functions, which run as 568 tests once parameterised cases expand: 169 unit tests and 219 integration tests on PostgreSQL 17 in Testcontainers, covering auth flows, idempotency under concurrency, worker leases and concurrent claims, retries and schema constraints. No test touches the network, and line coverage is 100%. CI runs ruff, mypy with untyped functions disallowed, the tests with a coverage gate, and an end-to-end smoke test against the Compose stack.

## Next

Endpoint signing secrets are stored in plain text because the worker needs them to sign; encrypting them at rest is the obvious next step. There's no dashboard and no hosted deployment yet.
