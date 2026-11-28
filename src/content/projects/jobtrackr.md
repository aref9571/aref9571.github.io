---
title: JobTrackr API
order: 3
summary: A REST API for tracking job applications, with JWT login, per-user ownership, status history and statistics computed in SQL.
stack: [Java 21, Spring Boot 4.1, Spring Security, JPA, Flyway, PostgreSQL 17, Testcontainers, Docker]
status: Feature complete, Docker image published to GHCR
tests: 233 test methods across unit, controller, repository and full integration tests
repo: https://github.com/aref9571/jobtrackr-api
scene: jobtrackr
steps:
  - "A user logs in and gets a JWT. Its subject is used as the owner on every request."
  - "A new application starts as Applied and writes the first row of its history."
  - "Moving to Interviewing, then Offer, writes a history row in the same transaction."
  - "An invalid move, such as Offer back to Applied, is rejected with 409 Conflict."
  - "Another user's application returns 404, exactly like one that doesn't exist."
inProgress: false
---

## What it does

Users register, log in with a JWT and manage their own job applications: create, edit, delete, change status and see the history of every status change. Search supports filters, paging and sorting. A stats endpoint counts applications per status and lists the top companies, and an admin endpoint shows totals. The domain started as plain Java in my Java Foundations study repo and was ported to Spring Boot here.

## Architecture

A layered Spring Boot app: controllers, services, repositories and JPA entities, with request and response records as DTOs. Spring Security runs as an OAuth2 resource server that validates HS256 tokens. Four Flyway migrations build the schema, ending with an owner column on every application. CI builds and tests on every push and publishes a Docker image to the GitHub Container Registry from `main`.

## The hard part

Ownership has to be impossible to get wrong. The owner ID always comes from the token's subject, never from the request, and every query filters by owner. Another user's application returns 404, exactly like one that doesn't exist, so the API doesn't reveal which IDs are real. `OwnershipApiIntegrationTest` checks this over real HTTP.

Status changes follow fixed rules: APPLIED can move to INTERVIEWING or REJECTED, INTERVIEWING to OFFER or REJECTED, and OFFER and REJECTED are final. An invalid move is a 409, and every valid move writes a history row in the same transaction.

## Decisions

- Statistics are SQL `GROUP BY` queries, not loops over loaded entities.
- Login gives the same 401 for an unknown email and a wrong password.
- Passwords are limited to 72 bytes, BCrypt's real limit, not 72 characters.
- The production profile exposes only the health status.

## Testing

28 test classes with 233 test methods: model and DTO unit tests, Mockito service tests, `@WebMvcTest` controller tests, `@DataJpaTest` repository tests on Testcontainers PostgreSQL, and full-app integration tests over HTTP for auth, ownership and the production profile.

## Next

It isn't deployed publicly right now. Refresh tokens, a role-management endpoint, rate limiting and a coverage threshold are the missing pieces.
