# Connect Pak Youth Backend Architecture (Step 1)

## 1) Approved Backend Stack (Node.js Only)
- Runtime: Node.js 22 LTS
- Framework: Express + TypeScript
- ORM: Prisma
- Database: PostgreSQL
- Auth: JWT access + refresh token rotation
- Validation: Zod
- Logging: Pino (structured logs)
- Security: Helmet, CORS, rate limiter, bcrypt (12 rounds)
- Testing: Vitest (unit), Supertest (integration), Testcontainers/Postgres test DB

## 2) High-Level Architecture
- `client/` (existing React app)
- `server/` (new Node backend)
  - `src/app.ts` Express app wiring
  - `src/server.ts` bootstrapping and graceful shutdown
  - `src/config/` env, constants, feature flags
  - `src/modules/` domain modules (auth, users, ngo, opportunities, applications, notifications, admin, files, analytics)
  - `src/common/` shared middlewares, errors, utils, logger, response helpers
  - `src/db/` Prisma client, seed, migration helpers
  - `src/jobs/` scheduled jobs (token cleanup, reminders, report generation)
  - `src/tests/` integration tests

## 3) API Style and Error Contract
- REST API, versioned prefix: `/api/v1`
- Standard success envelope:
  - `{ success: true, data, meta?, message? }`
- Standard error envelope:
  - `{ success: false, error: { code, message, details?, requestId } }`
- Global error middleware catches:
  - validation errors
  - domain/business rule errors
  - unexpected runtime errors (returns safe message, logs internals)

## 4) Security and Session Design
- Password hashing: bcrypt with 12 rounds (`SEC-002`)
- Access token expiry: 15 minutes (`AUTH-010`)
- Refresh token expiry: 7 days (`AUTH-010`)
- Refresh token rotation + revoke on logout (`AUTH-013`)
- Login protection:
  - lockout after 5 failed attempts for 15 minutes (`SEC-004`)
  - IP rate limit 100 req/min (`SEC-003`)
- Role-based authorization middleware:
  - roles: `STUDENT`, `NGO_ADMIN`, `PLATFORM_ADMIN`
- Audit logs for admin actions (`SEC-006`)

## 5) Core Domain Model (Initial)
- `User` (student/admin identity)
- `StudentProfile`
- `Ngo`
- `NgoVerificationApplication`
- `NgoDocument`
- `Opportunity`
- `SavedOpportunity`
- `Application`
- `ApplicationStatusHistory`
- `Resume`
- `VolunteerHourLog`
- `Notification`
- `MessageThread` / `Message`
- `Report` (moderation)
- `AdminAuditLog`
- `SystemConfig`
- `FileObject` (storage metadata + signed URL policy)

## 6) FRD Mapping to Backend Modules
- Authentication & onboarding (`AUTH-*`) -> `modules/auth`, `modules/ngo-verification`
- Student dashboard features (`STD-*`) -> `modules/opportunities`, `modules/applications`, `modules/profile`, `modules/notifications`
- NGO dashboard (`NGO-*`) -> `modules/ngo-opportunities`, `modules/applicant-management`, `modules/ngo-profile`
- Admin dashboard (`ADM-*`) -> `modules/admin-ngo`, `modules/admin-users`, `modules/admin-moderation`, `modules/admin-analytics`, `modules/admin-system`
- File management (`FIL-*`) -> `modules/files`
- Search (`SEA-*`) -> `modules/search`

## 7) Reliability and Error-Handling Standards
- Controller layer contains no business logic; services hold rules
- All external inputs validated with Zod at route boundary
- Service layer throws typed domain errors (`ConflictError`, `ForbiddenError`, `ValidationError`, etc.)
- Database transactions for multi-step mutations (status changes, close opportunity auto-rejections)
- Idempotency for sensitive actions where needed (apply, verification decisions)
- Defensive null checks and explicit exhaustive handling in TypeScript unions

## 8) Step-by-Step Delivery Plan (Approval Gate on Every Step)
- Step 1 (this step): architecture and FRD mapping
- Step 2: scaffold `server/` with TypeScript, Express, Prisma, env validation, logger, global error middleware
- Step 3: auth module (student/admin login, student registration with email code flow, token rotation, logout, reset password)
- Step 4: NGO registration + verification workflow (pending/approved/rejected + document metadata)
- Step 5: student opportunity discovery + save/bookmark + apply + status tracking
- Step 6: NGO opportunity CRUD + applicant status workflow enforcement
- Step 7: admin modules (users, NGO verification queue, moderation queue)
- Step 8: notifications + email integration + reminder jobs
- Step 9: analytics endpoints + system config + logs endpoints
- Step 10: frontend integration and replacement of static data
- Step 11: tests, hardening, accessibility/runtime error UX polish

## 9) Non-Functional Compliance Targets
- API p95 under 500ms for standard reads (`PERF-002`)
- Clear user-safe error messages (`USA-005`)
- Locale-aware date/time handling for PKT (`LOC-002`, `LOC-003`)
- Security baseline checks in CI before merge

## 10) Immediate Next Step (Pending Your Approval)
- Implement Step 2: create backend foundation in `server/` with production-grade error handling, security middleware, and health endpoints.
