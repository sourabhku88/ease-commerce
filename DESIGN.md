# DESIGN.md — Architecture & Design Decisions

---

## 1. High-Level Architecture

The service follows a **layered, request-scoped architecture**. Every inbound HTTP request travels through a fixed pipeline and never skips a layer:

```
HTTP Request
    │
    ▼
┌─────────────────────────────────────┐
│         Express Middleware Stack    │
│  Helmet · CORS · Rate-Limit · JSON  │
│  HTTP Logger (pino-http)            │
└──────────────┬──────────────────────┘
               │
               ▼
┌──────────────────────────────┐
│         Router Layer         │  /api/v1/order  (order.routes.js)
│   Joi Validation Middleware  │  ← rejects bad shape before it hits business logic
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│       Controller Layer       │  order.controller.js
│   asyncHandler wrapper       │  ← catches thrown errors, forwards to errorHandler
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│        Service Layer         │  order.service.js
│  Orchestrates DB + Courier   │
└──────┬───────────────┬───────┘
       │               │
       ▼               ▼
┌──────────┐   ┌────────────────────────────────────────┐
│ Database │   │         Courier Abstraction Layer       │
│ Sequelize│   │                                        │
│ (Orders) │   │  courierExecutor  ──►  retryHandler    │
└──────────┘   │       │                                │
               │       ▼                                │
               │  courierFactory  (auto-discovery)      │
               │       │                                │
               │       ▼                                │
               │  courier/index.js  (Strategy)          │
               │    ├── client.js   (HTTP)               │
               │    └── mapper.js   (Transform)          │
               └────────────────────────────────────────┘
```

---

## 2. Design Pattern — Factory + Strategy

### Why this was chosen

The core business requirement is **multi-courier support without code changes**. Two well-known GoF patterns compose naturally to satisfy this:

| Pattern | Role in this system |
|---------|---------------------|
| **Factory** | `courierFactory.js` scans the `courierPartners/` directory at startup and builds a registry `{ folderName → module }`. Callers ask for a courier by name; the factory resolves it or throws a descriptive error. |
| **Strategy** | Each courier folder (`urbanebolt/`, `delhivery/`, …) exports the same four operations: `createOrder`, `bulkCreateOrders`, `trackOrder`, `cancelOrder`. The executor calls whichever operation it needs without knowing which courier is active. |

### Auto-discovery (open/closed principle)

`courierFactory.js` uses `fs.readdirSync` on its parent directory. Any new sub-folder that is not named `"core"` is automatically loaded as a courier. **Adding a courier = adding a folder.** No import list, no switch statement, no registry file to edit.

```
courierPartners/
├── core/          ← skipped by factory (reserved name)
├── urbanebolt/    ← registered as "urbanebolt"
└── delhivery/     ← registered as "delhivery" (once created)
```

### Retry & error normalisation

`courierExecutor.js` wraps every operation with:

1. **Exponential-backoff retry** (via `retryHandler.js`): up to 3 attempts, starting at 500 ms, doubling each time. 4xx responses are **not** retried (client errors are not transient).
2. **Auth refresh**: if the courier signals `AUTH_FAILED`, the executor calls `refreshAuthIfNeeded` and retries once before giving up.
3. **Normalised errors**: raw courier HTTP errors are mapped to two internal codes — `COURIER_CLIENT_ERROR` (4xx) and `COURIER_SERVICE_FAILURE` (5xx/timeout) — so the service layer never leaks vendor-specific error shapes.

---

## 3. Database Schema

Managed by **Sequelize ORM** with PostgreSQL. Migrations live in `src/database/migrations/`.

### `Orders` table

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `INTEGER` | PK, AUTO_INCREMENT, NOT NULL | Surrogate primary key |
| `order_id` | `STRING` | — | Business order identifier (from courier AWB) |
| `user_id` | `INTEGER` | — | Reference to the placing user |
| `order_date` | `DATE` | — | Date the order was placed |
| `total_amount` | `FLOAT` | — | Declared value of the shipment |
| `status` | `STRING` | — | Current status (`CREATED`, `CANCELLED`, etc.) |
| `createdAt` | `DATE` | NOT NULL | Sequelize auto-managed timestamp |
| `updatedAt` | `DATE` | NOT NULL | Sequelize auto-managed timestamp |

> The table is intentionally kept minimal. Detailed courier-specific data (AWB numbers, tracking events) is fetched live from the courier API to avoid stale cache problems at this stage.

---

## 4. Request Validation

Input is validated by **Joi** before it reaches the controller. The `validate` middleware runs the schema and short-circuits with a `400` response on any violation. The schema in `order.validation.js` is the **single source of truth** for what a valid order looks like — mappers in each courier folder transform from this canonical shape into the courier's own format.

---

## 5. Observability

| Concern | Solution |
|---------|----------|
| Structured logging | **Pino** (low-overhead JSON logger) |
| HTTP request logs | **pino-http** middleware (every request/response logged with timing) |
| Courier failure details | `courierExecutor` logs `order_id`, `courier_partner`, `error_type`, and stack trace on every failure |
| Pretty-print (dev) | `pino-pretty` dev dependency, pipe via `| pnpm pino-pretty` |

---

## 6. Security Middleware

| Layer | Package | Behaviour |
|-------|---------|-----------|
| HTTP headers | `helmet` | Sets 11+ security headers (CSP, HSTS, X-Frame-Options, …) |
| CORS | `cors` | Configurable origin via `CORS_ORIGIN` env var |
| Rate limiting | `express-rate-limit` | 100 req / 15 min per IP; `draft-8` standard headers |

---

## 7. Trade-offs & Known Limitations

### Trade-off 1 — Live tracking vs. event storage

Tracking data is fetched live from the courier API on every request. This keeps the schema simple and avoids stale data, but it means:
- Higher latency on `GET /track`
- No historical event log in our database
- If the courier API is down, tracking is unavailable

**Future mitigation:** Add a `ShipmentEvents` table and a webhook/polling job to persist tracking milestones.

---

### Trade-off 2 — Synchronous order creation

`createOrderService` calls the courier API synchronously inside the HTTP request cycle. This is simple to reason about but ties response time to the courier's API latency.

**Future mitigation:** Move courier dispatch to a background job queue (e.g., BullMQ + Redis) and return a `202 Accepted` immediately, giving the caller a job ID to poll.

---

### Trade-off 3 — Shared internal schema

All couriers receive the same canonical payload defined in `order.validation.js`. Each courier's `mapper.js` is responsible for translating it. This works well when couriers are roughly similar, but couriers with radically different concepts (e.g., multi-leg international freight) may need schema extensions or separate validation schemas per courier.

---

### Trade-off 4 — Auth token management

Currently, courier credentials are stored as environment variables. The `auth.js` stub shows where token-refresh logic would live, but it is not wired to a secure token store. For production, credentials should be fetched from a secrets manager (AWS Secrets Manager, HashiCorp Vault) and cached in memory with TTL-based refresh.

---

### Trade-off 5 — No test suite yet

The `src/test/` directory exists but is empty. The architecture is highly testable (pure functions in `mapper.js`, injected HTTP clients in `client.js`), but coverage is currently zero. This is the most significant gap for a production system.

---

## 8. Folder Structure Summary

```
src/courierPartners/core/
├── courierFactory.js    Factory   — auto-discovers couriers via fs.readdirSync
├── courierExecutor.js   Executor  — retry, auth-refresh, error normalisation
└── retryHandler.js      Utility   — exponential backoff

src/courierPartners/<name>/
├── index.js             Strategy  — public interface (4 standard ops)
├── client.js            Adapter   — HTTP calls to the courier API
├── mapper.js            Mapper    — internal schema → courier schema
└── auth.js              Auth      — credential refresh
```
