# Standalone Rust API (`sayyesly-api`) in Vertical Slice Clean Architecture, rolled out via Strangler Fig

Domain rules, Postgres queries, and HTTP handlers currently live inside the Next.js codebase (`src/features/*/server/`). That couples React rendering to database access and makes it awkward to share one backend across `app.sayyesly.site`, `sayyesly-admin`, and future clients.

We are introducing a standalone Rust HTTP API in its own repository (`itsnang/sayyesly-api`) built with Axum 0.8, Tokio, SQLx 0.8, `utoipa` 5, `jsonwebtoken`, `tracing`, and `thiserror`, deployed to Railway at `api.sayyesly.site`, and migrating capabilities out of Next.js incrementally using the Strangler Fig pattern.

## Architecture (`itsnang/sayyesly-api`)

- **`src/platform/`** holds cross-cutting infrastructure only: typed env config (with secret-redacted `Debug`), SQLx `PgPool` builder, RFC 7807 `ProblemDetails` errors (`application/problem+json`), Creator `HS256` JWT auth extractors, `tracing` setup, and the OpenAPI 3.1 aggregator (`GET /openapi.json`). It holds zero domain rules.
- **`src/slices/<slice>/`** holds self-contained vertical slices with strict inward dependencies: pure `domain.rs` (no Axum, SQLx, or Serde), repository trait `port.rs`, orchestration `use_case.rs` (unit-tested with in-memory fakes), Postgres adapter `sqlx_repo.rs`, and HTTP/OpenAPI boundary `http.rs`.
- **`src/lib.rs`** exposes a testable composition root (`build_app(deps) -> Router`) wired with `FromRef` so HTTP integration tests exercise routing, auth extraction, status codes, RFC 7807 envelopes, and `/openapi.json` via `tower::ServiceExt::oneshot` without a live Postgres instance.

## Key decisions

- **Separate repository for the Rust backend.** Keeping `itsnang/sayyesly-api` separate from `itsnang/sayyesly` keeps Vercel frontend builds, git history, and Railway backend deploys completely independent while sharing one versioned `/v1` HTTP/OpenAPI contract.
- **Drizzle remains sole migration owner during coexistence.** Both Next.js and `sayyesly-api` connect to the same Postgres database. SQLx uses runtime-checked queries mapped to Drizzle's existing table, column, and enum names (including `SELECT ... FOR UPDATE` transactions when saving an Answer) so `cargo test` and Docker builds never need a live database at compile time and schema changes stay in one migration history.
- **Shared `HS256` Creator session contract.** `AuthCreator` and `OptionalAuthCreator` verify the exact `HS256` JWT signed with `SESSION_SECRET` (`sub` = Creator UUID) that Next.js issues (`src/lib/auth/session.ts`). Extractors check `Authorization: Bearer <token>` first and fall back to the `session` cookie, so Creators do not re-authenticate as endpoints move to Rust.
- **Uniform RFC 7807 errors and OpenAPI 3.1.** Every error response returns `application/problem+json` with `{ type, title, status, detail, code }`. `GET /openapi.json` publishes the live OpenAPI 3.1 contract so Next.js and admin clients stay typed against one source of truth.
- **Opt-in Next.js bridge.** Next.js delegates read/write paths through `src/lib/api-client/` only when `SAYYESLY_API_URL` is configured; when unset, existing Drizzle code paths continue running unchanged.

## Considered

- **Keeping the Rust crate inside this monorepo under `services/api/`.** Simplifies single-PR cross-stack edits, but mixes Rust and Next.js toolchains/histories in one repo when separate backend ownership and deploy lifecycles are preferred.
- **Keeping all backend logic in Next.js Route Handlers / Server Actions.** Zero new deployable, but forces `sayyesly-admin` and future clients to either duplicate Drizzle queries or call into the consumer web app's serverless deployment.
- **Big-bang rewrite of every endpoint and webhook.** High migration risk across Telegram OIDC, Telegram Bot webhooks, CutLuy KHQR payments, and R2 uploads. Strangler Fig moves read/answer slices first and keeps risky payment/webhook paths stable until Wave 2.

## Consequences

- `itsnang/sayyesly-api` ships its own multi-stage Debian slim `Dockerfile` (`PORT=8080`, non-root user) for Railway with `/healthz` (liveness) and `/readyz` (Postgres readiness).
- Every new Rust capability lands as a vertical slice under `src/slices/<slice>/` in `sayyesly-api` with inward-only dependencies, fake-backed use-case tests, and `oneshot` HTTP contract tests.
- Removing Drizzle fallback paths from Next.js or moving schema migrations out of Drizzle will be a separate decision once Strangler Fig migration completes.
