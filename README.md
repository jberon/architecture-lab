# Architecture Lab

An educational, browser-only simulation that shows how an enterprise architect might reason about a shared integration pattern: standards, reuse, ownership, exceptions, and evidence from a small pilot.

The example scenario is a referral moving between systems. The guided demo walks through five steps — send, break, recover, prevent duplicates, and decide what becomes a shared standard.

**Try it:** [the live app](https://architecture-lab.replit.app). Start the guided demo; no sign-in needed.

> **Scope note:** This is a learning and portfolio project. All data is synthetic. It is not production healthcare software, it does not process patient information, and it makes no claims of compliance, real cloud deployment, or endorsement by any organization. Azure is referenced only as an optional implementation example.

![Walkthrough of the guided demo: a referral is sent, the destination goes offline and the referral retries with backoff, it moves to a dead-letter queue, it is replayed after recovery, and an exact duplicate is caught](docs/images/walkthrough.gif)

<sub>A 24-second walkthrough of the live guided demo, captured screen by screen.</sub>

Author: Joshua Beron — [joshuaberon.com](https://joshuaberon.com)

## What's inside

| Page | Purpose |
| --- | --- |
| `/` | Five-step guided demo (isolated, in-memory state) |
| `/lab` | Full simulation with saved browser-local state |
| `/architecture` | Architecture overview and component responsibilities |
| `/decisions` | Architecture decision records and tradeoffs |
| `/role` | How the work maps to a Solution Architect role |
| `/guide` | How to read and present the demo |
| `/cloud-practice` | Hands-on cloud learning checklist with an exportable learning record |
| `/about` | Project background and boundaries |

The app lives in `artifacts/architecture-lab` (React + Vite + TypeScript, Tailwind, shadcn/ui). Everything runs in the browser; no backend is required for the demo.

## How this was built

I'm an AI product leader, not a software engineer. I decided what the simulation should teach and where it should stop, and AI coding agents wrote the code on Replit. Claude helped prepare the repository for publishing.

- **The product calls.** Follow one realistic pattern end to end, a referral moving between systems, rather than tour a list of tools. Use synthetic data only and run everything in the browser, so there's nothing to sign in to and nothing real to protect. Write the tradeoffs up as decision records on the `/decisions` page.
- **The checks.** Automated tests cover what the demo has to get right: an outage triggers exactly three retries before the referral is parked, recovery replays it, an exact duplicate is caught, and only synthetic values are accepted.
- **What it isn't.** A learning project. It hasn't run against real systems or real traffic.

## Run locally

Requires Node.js 24 and pnpm.

```bash
pnpm install
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/architecture-lab run dev
```

Tests and type checks:

```bash
pnpm --filter @workspace/architecture-lab run test
pnpm run typecheck
```

## Repository layout

- `artifacts/architecture-lab` — the Architecture Lab web app
- `artifacts/api-server` — Express API scaffold (not used by the demo)
- `artifacts/mockup-sandbox` — component preview sandbox used during design
- `lib/` — shared workspace packages (API spec, generated clients, database schema)

## License

[MIT](LICENSE)
