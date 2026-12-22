# Node.js Practice

A personal hands-on repo for learning Node.js from the ground up — runtime internals first, production-grade APIs last.

## How this repo is structured

| File | Purpose |
|------|---------|
| `nodejs-cheat-sheet.md` | Full topic map and expert-bar definition |
| `study-plan.md` | Phase-by-phase plan with exercises, hands-on tasks, and exit checks |
| `.cursor/rules/` | Cursor AI config — language rules, JS conventions, TS standards |

## Learning path

```
Phase -1  →  Runtime foundations (call stack, event loop, queues)
Phase  0  →  TypeScript + tooling setup
Phase  1  →  Streams, async patterns, module system
Phase  2  →  HTTP & API design
Phase  3  →  SQL, transactions, migrations
Phase  4  →  Auth & security
Phase  5  →  Reliability & production ops
Phase  6  →  Queues, caching, advanced reliability
```

Phases are worked through in order — each one unlocks the next. See `study-plan.md` for the full breakdown, hands-on tasks, and exit checks per phase.

## Language convention

- **Phase -1 and Phase 1** — plain JavaScript. No TypeScript until the tooling is understood.
- **Phase 0 onwards** — TypeScript with `strict: true` and Zod for runtime validation.

## How to use with Cursor

Open a chat and just say *"let's continue"* — the AI will read `study-plan.md` automatically and pick up where you left off.

For each topic:
> *"Help me practice [X] with a minimal Node example and tests."*

After finishing each project, write 5–10 bullets: what blocked the event loop, what failed under load, what you'd change in production.
