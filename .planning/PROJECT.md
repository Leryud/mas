# A2A Orchestration Control Center

## What This Is

A real-time agent orchestration dashboard using Next.js 15 + shadcn/ui that visualizes Agent-to-Agent (A2A) protocol communication patterns. The frontend connects to a FastAPI backend (localhost:8000) via Server-Sent Events (SSE) to display task orchestration flows, streaming LLM token output, and MCP tool invocations.

## Core Value

Make invisible A2A communication patterns visible and understandable in real-time. Anyone opening the page should immediately grasp how agents are coordinating, what tools they're calling, and what tokens they're generating.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] SSE integration with FastAPI backend at localhost:8000
- [ ] Control panel for starting orchestration runs with goal input
- [ ] Agent flow timeline showing Planner → Executor → nested agent chain
- [ ] Live stream pane for real-time token streaming with syntax highlighting
- [ ] Tool call visualization (MCP tools and agent-as-tool) with color-coded badges
- [ ] Event log drawer with filtering and JSON export
- [ ] Responsive layout (40/60 split on desktop, stacked on mobile)
- [ ] System preference theme (light/dark mode)
- [ ] Error handling with toast notifications
- [ ] Status indicators (SSE connection, orchestration state, active task)

### Out of Scope

- **Authentication/authorization** — Single-user demo, no multi-tenancy
- **Persistence** — State resets on refresh, no database
- **Editing orchestrations** — Read-only history view
- **Multi-context UI** — One orchestration at a time
- **Backend implementation** — FastAPI already provided separately

## Context

**Technical environment:**
- Backend: FastAPI server running at localhost:8000 (already implemented)
- Agents: Planner and Executor services on separate ports
- MCP server: note.store, note.search, time.now tools
- API contract: POST /api/orchestrate, GET /api/events (SSE), GET /api/history

**Current directory state:**
- Existing: main.py (minimal Python script), package.json with shadcn devDependency
- Frontend target: `frontend/` subfolder for Next.js project

**User research:**
- Target user: Developers/researchers working with A2A protocols
- Key use case: Understanding and debugging agent coordination patterns
- Pain point: A2A communication is invisible without tooling

## Constraints

- **Frontend framework**: Next.js 15 with App Router — Required for shadcn/ui compatibility
- **UI library**: shadcn/ui components — Non-negotiable, already installed via MCP
- **State management**: React hooks + Context only — No external state management libraries
- **TypeScript**: Strict mode enabled
- **SSE transport**: EventSource API or react-use-websocket
- **Deployment folder**: All frontend code in `frontend/` subdirectory
- **Responsive**: Mobile (<768px), Tablet (768-1024px), Desktop (>1024px)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| SSE over WebSocket | One-way event stream from backend, simpler for pub/sub pattern | — Pending |
| System theme preference | Dashboard/monitoring tools benefit from user's OS preference | — Pending |
| No state management library | Event stream is the source of truth, React Context sufficient for this scope | — Pending |
| shadcn/ui for all components | User has MCP installed, ensures consistency and reduces boilerplate | — Pending |
| Frontend in subfolder | Backend lives at root, keeps concerns separated | — Pending |

---
*Last updated: 2025-01-19 after initialization*
