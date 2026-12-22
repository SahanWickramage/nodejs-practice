# Node.js Study Plan

> Built from `nodejs-cheat-sheet.md`. Work through phases in order — each one unlocks the next.  
> For every topic: **write code first, read docs second**.

---

## Phase -1 — The Runtime Foundation (start here)
**Goal:** Understand *when* code runs in Node.js before writing any server code.

---

### Concept 1 — The Call Stack

The call stack is how JavaScript tracks **what function is currently running**.

**Mental model:** a stack of plates. When you call a function, a plate goes on top. When it returns, the plate is removed. Node can only do one thing at a time — the top plate.

**Hands-on exercise:**

Create `foundation/01-call-stack.js`:
```js
function c() {
  console.trace('where am I?'); // prints the full call stack
}
function b() { c(); }
function a() { b(); }

a();
```
Run it: `node 01-call-stack.js`

**What to observe:** the stack trace printed by `console.trace` — read it bottom-up, that's the call order.

**Experiment:** add a 4th function that calls `a()`, re-read the trace. Notice the stack grows.

---

### Concept 2 — libuv & the Event Loop

Node.js is single-threaded JavaScript, but it handles thousands of concurrent operations (file I/O, network, timers) without blocking. It does this by offloading work to **libuv** — a C library — and coming back to JavaScript only when that work is done.

**Mental model:** you place a food order (I/O call), sit down, do other things, and the waiter taps you when it's ready. You don't stand at the counter watching it cook.

The **event loop** is the loop that checks: "is any pending work done? if yes, run its callback."

**Hands-on exercise:**

Create `foundation/02-event-loop-intro.js`:
```js
const fs = require('fs');

console.log('1 - start');         // sync, runs immediately on the call stack

fs.readFile(__filename, () => {   // async: libuv handles this, callback queued later
  console.log('3 - file read done');
});

console.log('2 - end of sync code'); // sync, runs before the callback ever fires
```
Run it: `node 02-event-loop-intro.js`

**Predict the output before running.** You should see `1`, `2`, `3` — in that order.

**Experiment:** replace `fs.readFile` with `fs.readFileSync` — now it blocks. Notice `2` prints *after* the file is read.

---

### Concept 3 — The Event Loop Phases

The event loop runs in phases, each with its own queue. This determines *which* callback runs next.

```
   ┌──────────────────────────────┐
   │           timers             │  ← setTimeout / setInterval callbacks
   │       pending callbacks      │  ← I/O errors from previous tick
   │           idle, prepare      │  ← internal use
   │             poll             │  ← wait for new I/O events
   │            check             │  ← setImmediate callbacks
   │        close callbacks       │  ← socket.on('close', …)
   └──────────────────────────────┘
         ↑ loops back to top ↑
```

**Hands-on exercise:**

Create `foundation/03-phases.js`:
```js
const fs = require('fs');

// Before running: write your predicted output order as a comment

setTimeout(() => console.log('setTimeout'),  0);  // timers phase
setImmediate(() => console.log('setImmediate'));   // check phase

fs.readFile(__filename, () => {
  // Inside an I/O callback: setImmediate always fires before setTimeout here
  setTimeout(() => console.log('setTimeout inside I/O'), 0);
  setImmediate(() => console.log('setImmediate inside I/O'));
});

console.log('sync');
```

**Predicted order (write yours first, then run):**
1. `sync`
2. `setTimeout` or `setImmediate` (order is non-deterministic *outside* I/O)
3. `setImmediate inside I/O` ← always before setTimeout inside I/O callbacks
4. `setTimeout inside I/O`

---

### Concept 4 — Callback Queue vs Microtask Queue

There are **two queues**. The microtask queue drains completely before the event loop moves to the next phase.

| Queue | What goes in it | Priority |
|-------|----------------|----------|
| **Microtask queue** | `Promise.then()` callbacks, `queueMicrotask()` | **Higher** — drains before next event loop phase |
| **nextTick queue** | `process.nextTick()` callbacks | **Highest** — drains even before microtasks |
| **Callback queue** | `setTimeout`, `setImmediate`, I/O callbacks | Lower — runs in event loop phases |

**Hands-on exercise:**

Create `foundation/04-queues.js`:
```js
// Write your predicted output AS COMMENTS before running

console.log('1 sync start');

setTimeout(() => console.log('5 setTimeout'), 0);

Promise.resolve()
  .then(() => console.log('3 promise .then'));

process.nextTick(() => console.log('2 nextTick'));

queueMicrotask(() => console.log('4 queueMicrotask'));

console.log('1 sync end');
```

**Expected output:**
```
1 sync start
1 sync end       ← sync code finishes first
2 nextTick       ← nextTick queue drains (highest priority async)
3 promise .then  ← microtask queue drains
4 queueMicrotask ← still microtask queue
5 setTimeout     ← finally, the callback queue / timers phase
```

**Experiment — stack them:** what if a `nextTick` callback itself calls `process.nextTick()`?
```js
process.nextTick(() => {
  console.log('nextTick 1');
  process.nextTick(() => console.log('nextTick 2 (nested)'));
});
Promise.resolve().then(() => console.log('promise'));
```
Observe: both `nextTick` callbacks run before the promise. The queue keeps draining.

---

### Concept 5 — Putting it all together

**Hands-on exercise — the ultimate ordering quiz:**

Create `foundation/05-ordering-quiz.js`:
```js
// Predict the full output before running. No peeking.

console.log('A');

setTimeout(() => {
  console.log('B');
  Promise.resolve().then(() => console.log('C'));
}, 0);

Promise.resolve()
  .then(() => {
    console.log('D');
    process.nextTick(() => console.log('E'));
  })
  .then(() => console.log('F'));

process.nextTick(() => console.log('G'));

console.log('H');
```

Work through it step by step:
1. What runs synchronously? (`A`, `H`)
2. What's in the nextTick queue after sync? (`G`)
3. What's in the microtask queue? (first `.then` → `D`)
4. After `D` runs, `E` is added to nextTick — does it run before `F`?

**Answer:** `A H G D E F B C` — verify it, then explain each step in a comment in the file.

---

### Exit check ✓

Before moving to Phase 0, you should be able to:
- [ ] Explain what the call stack is and why Node can only run one thing at a time
- [ ] Explain why `fs.readFile` doesn't block even though the disk is slow
- [ ] Name the 6 event loop phases and what fires in `timers` vs `check`
- [ ] Explain why `process.nextTick` fires before `Promise.then`
- [ ] Correctly predict the output of a mixed `setTimeout` / `nextTick` / `Promise` script **before** running it

---

## ✅ Foundation (after completing Phase -1)

- Call stack, libuv internals
- Callback queue & microtask queue
- Event loop phases and their interaction

---

## Phase 0 — TypeScript + Tooling Foundations
**Goal:** Be productive in TypeScript before writing any real Node code.

### Topics
- [ ] TypeScript basics: types, interfaces, generics, utility types (`Partial`, `Pick`, `Omit`)
- [ ] `tsconfig.json` — strict mode, `target`, `module`, `paths`
- [ ] Compiler checks: `tsc --noEmit` as a lint step
- [ ] ESLint + `@typescript-eslint` — catch real bugs, not just style
- [ ] Build tools: `tsx` (dev runner), `esbuild` or `tsc` (production build)
- [ ] `package.json` scripts: `dev`, `build`, `lint`, `test`

### Hands-on
```
mkdir phase-0-ts-setup && cd phase-0-ts-setup
npm init -y
npm install -D typescript tsx @types/node eslint @typescript-eslint/eslint-plugin
```
Write a small module (`math.ts`) with strict types, run it with `tsx`, build it with `tsc`, lint it.

### Exit check ✓
- `tsc --noEmit` passes with `strict: true`
- ESLint catches a type `any` usage you deliberately introduced

---

## Phase 1 — Core Runtime: Streams, Async & Modules
**Goal:** Understand *how* Node moves data and handles async safely.

### Week 1 — Streams & Buffers
- [ ] Readable / Writable / Duplex / Transform stream types
- [ ] Backpressure — what it is, when it bites you
- [ ] `stream.pipeline()` and `stream.finished()` for safe composition
- [ ] Buffer vs streaming: when to hold in memory vs pipe

**Hands-on (Project 1 preview):**
```ts
// pipe a large CSV through a transform that uppercases one column
// prove memory stays flat with process.memoryUsage()
```

### Week 2 — Async Patterns
- [ ] Promises: `.then` / `.catch` / `Promise.all` / `Promise.allSettled`
- [ ] `async` / `await` as default style — no callback nesting
- [ ] `AbortSignal` / `AbortController` for cancellation
- [ ] Avoiding unhandled rejections — `process.on('unhandledRejection', …)`
- [ ] Error propagation across async boundaries (async stack traces)

**Hands-on:**
```ts
// fetch 5 URLs concurrently with Promise.all
// add AbortController with a 2s timeout
// deliberately trigger an unhandled rejection and observe the warning
```

### Week 3 — Parallelism & Module System
- [ ] Worker threads for CPU-bound tasks (image resizing, hashing)
- [ ] Child processes for isolation or external binaries
- [ ] Rule: never block the event loop with sync I/O in a server
- [ ] ESM vs CommonJS — `import` vs `require`, interop pitfalls
- [ ] `package.json` `exports` / `imports` map
- [ ] Dual-package hazards

**Hands-on:**
```ts
// offload a fibonacci(45) to a worker thread
// verify main thread stays responsive while worker runs
```

### Exit check ✓
- Memory stays flat while streaming a 1 GB file
- You can explain what happens when `AbortController.abort()` is called mid-fetch
- You can convert a CJS module to ESM without breaking imports

---

## Phase 2 — HTTP & API Design
**Goal:** Build production-quality REST APIs with correct semantics.

### Week 4 — HTTP Fundamentals
- [ ] Status codes and their semantics (2xx, 3xx, 4xx, 5xx)
- [ ] Headers: `Content-Type`, `Cache-Control`, `ETag`, conditional requests
- [ ] CORS — why it exists, `Access-Control-*` headers, preflight
- [ ] Cookies: `HttpOnly`, `Secure`, `SameSite`
- [ ] Idempotency keys for safe retries

### Week 5 — Building APIs
- [ ] Routing and middleware composition (Express or Fastify)
- [ ] Input validation with Zod (schema-first, not ad-hoc checks)
- [ ] Consistent error response shape (`{ error: { code, message, details } }`)
- [ ] API versioning: URL prefix (`/v1/`) vs header
- [ ] Request timeouts and body size limits

**Hands-on (Project 2):**
```
Build: Tiny HTTP API
  - CRUD for a "tasks" resource (in-memory store for now)
  - Zod validation on every input
  - Consistent error shape for 400 / 404 / 500
  - 5s request timeout middleware
  - Structured JSON logs (timestamp, method, path, status, duration)
```

### Week 6 — Real-time & Auth
- [ ] WebSockets (bidirectional push — chat, live dashboards)
- [ ] Server-Sent Events (one-way streaming — progress bars, feeds)
- [ ] Sessions vs JWT — tradeoffs (storage, revocation, size)
- [ ] OAuth 2.0 / OIDC flow overview
- [ ] CSRF protection for cookie-based auth
- [ ] Password hashing: `bcrypt` / `argon2` — why plain SHA is wrong
- [ ] Rate limiting login endpoints

### Exit check ✓
- API returns `409` (not `500`) on a conflict, `422` on a validation error
- CORS rejects a cross-origin request from a disallowed origin
- Zod catches a missing required field before it hits a database

---

## Phase 3 — Data & Consistency
**Goal:** Design schemas that survive real traffic and avoid common bugs.

### Week 7 — SQL Foundations
- [ ] Schema design and normalization (1NF → 3NF, when to denormalize)
- [ ] Indexes: B-tree, partial, composite — read `EXPLAIN` output
- [ ] Transactions and isolation levels (read committed, repeatable read, serializable)
- [ ] Migrations as first-class workflow (`drizzle-orm` or `prisma migrate`)

**Hands-on (Project 3):**
```
Upgrade Project 2: replace in-memory store with PostgreSQL (or SQLite)
  - Write migrations for the tasks table
  - Add an index; use EXPLAIN to prove it's used
  - Wrap a multi-step update in a transaction
  - Intentionally create an N+1 query, then fix it
```

### Week 8 — Advanced Data
- [ ] Connection pooling — why you need it, how to size it
- [ ] Avoiding N+1 queries (eager load / dataloader pattern)
- [ ] NoSQL: understand one model (Redis key/value or MongoDB document) and *when not* to use it
- [ ] Caching with Redis: cache-aside pattern, TTL, cache invalidation

### Exit check ✓
- `EXPLAIN ANALYZE` shows an index scan (not a seq scan) on a filtered query
- N+1 is gone — single SQL join replaces the loop
- Cache hit path is measurably faster under `autocannon` load test

---

## Phase 4 — Auth & Security
**Goal:** Ship auth that doesn't get you breached.

### Week 9 — Auth Patterns
- [ ] Cookie-based sessions (server-stored, `express-session` + Redis)
- [ ] JWT: signing, verifying, refresh rotation, revocation problem
- [ ] OAuth / OIDC — authorization code flow, token exchange
- [ ] CSRF protection: `SameSite=Strict` and double-submit cookie pattern

**Hands-on (Project 4):**
```
Add auth to Project 3:
  - Register / login with argon2 password hashing
  - Cookie session OR JWT (pick one, justify it)
  - Rate-limit /login to 5 req/min per IP
  - Protect task routes — users only see their own tasks
```

### Week 10 — Security Hardening
- [ ] SQL injection — parameterised queries (never string concatenation)
- [ ] NoSQL injection
- [ ] SSRF — validate / allowlist outbound URLs
- [ ] Prototype pollution — `Object.create(null)`, avoid `lodash.merge` on user input
- [ ] Dependency risk: `npm audit`, lockfile integrity
- [ ] Secrets: env vars only, never in code, never in logs

### Exit check ✓
- `sqlmap` (or manual test) can't inject into any endpoint
- Brute-forcing `/login` triggers rate limiting after 5 attempts
- `npm audit` returns 0 high/critical vulnerabilities

---

## Phase 5 — Reliability & Production
**Goal:** Systems that survive 3am incidents.

### Week 11 — Process Lifecycle & Scaling
- [ ] Graceful shutdown: drain connections, finish in-flight requests, close DB pool
- [ ] Health checks: `/health/ready` vs `/health/live` and what each means
- [ ] Config via environment: `dotenv`, `zod.parse(process.env)` for type safety
- [ ] Secrets never in source code or logs
- [ ] Horizontal scaling: stateless handlers, shared state via Redis
- [ ] Sticky sessions — why they're a trap

### Week 12 — Observability
- [ ] Structured logging: JSON lines, correlation IDs, log levels, redaction of PII
- [ ] `AsyncLocalStorage` for request-scoped context (correlation ID propagation)
- [ ] Metrics: latency p50/p99, error rate, saturation (use `prom-client`)
- [ ] Distributed tracing basics (OpenTelemetry)
- [ ] `node --inspect` + Chrome DevTools — CPU and heap profiling

**Hands-on (Project 6):**
```
Production-harden Project 4:
  - Add /health/ready and /health/live endpoints
  - Inject a correlation ID on every request via AsyncLocalStorage
  - Expose Prometheus metrics at /metrics
  - Run autocannon on a hot endpoint, profile it, find the bottleneck
  - Implement graceful SIGTERM shutdown
```

### Exit check ✓
- Kill -SIGTERM the server while requests are in-flight — none are dropped
- Every log line has a `correlationId`; a full request flow is traceable
- CPU profile shows where time is spent under load

---

## Phase 6 — Queues, Caching & Advanced Reliability
**Goal:** Decouple slow work from the request path.

### Week 13 — Background Jobs & Queues
- [ ] Why: keep slow work (email, PDF, webhooks) off the HTTP response path
- [ ] Message queue basics: producer / consumer / acknowledgement
- [ ] BullMQ (Redis-backed) or pg-boss (Postgres-backed)
- [ ] Retries with exponential backoff
- [ ] Dead-letter queues for poison messages
- [ ] At-least-once vs exactly-once delivery — and idempotent consumers

**Hands-on (Project 5):**
```
Add a background job to Project 4:
  - Enqueue a "send welcome email" job on registration (mock the send)
  - Graceful shutdown must ack in-flight jobs or nack them cleanly
  - Simulate a flaky job; confirm dead-letter after 3 retries
```

### Week 14 — Advanced Reliability
- [ ] Circuit breakers (fail fast when downstream is down)
- [ ] Bulkhead pattern (isolate failures)
- [ ] Timeouts everywhere (never trust external calls to return)
- [ ] Load testing: `autocannon` or `k6` — set a latency budget and defend it

### Exit check ✓
- Background job queue survives a worker crash and replays the job
- Circuit breaker opens after 5 consecutive downstream failures
- API p99 latency stays under 200ms under 100 req/s sustained load

---

## Practice Projects Summary

| # | Project | Key Skills Forced |
|---|---------|-------------------|
| 1 | **CLI + Streams** | Streams, backpressure, memory profiling |
| 2 | **Tiny HTTP API** | Routing, Zod validation, error shapes, structured logs |
| 3 | **SQL-backed API** | Migrations, transactions, indexes, N+1 fix |
| 4 | **Auth Layer** | Hashing, sessions/JWT, CSRF, rate limiting |
| 5 | **Background Jobs** | Queues, retries, DLQ, graceful shutdown |
| 6 | **Production Hardening** | Health checks, metrics, correlation IDs, profiling |

---

## Expert Bar Checklist

Before calling yourself expert-level, you should be able to design and defend a production API that:

- [ ] Handles concurrency safely under load (no event loop blocks, no race conditions)
- [ ] Fails predictably — timeouts, retries, circuit breakers on every external call
- [ ] Is observable and debuggable at 3am (logs, metrics, traces, correlation IDs)
- [ ] Does not leak secrets or trust client input (validation at every boundary)
- [ ] Separates the request path from slow / background work (queues, workers)

---

## Tips for using this in Cursor

- For each topic, open a chat: *"Help me practice [X] with a minimal Node example and tests."*
- After finishing each project, write 5–10 bullets: what blocked the event loop, what failed under load, what you'd change in production.
- Use `node --inspect` from day one — get comfortable with the debugger early.
- Prefer running and breaking code over reading about it.
