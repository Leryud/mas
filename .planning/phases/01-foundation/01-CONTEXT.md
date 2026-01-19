# Phase 1: Foundation - Context

**Gathered:** 2025-01-19
**Status:** Ready for planning

## Phase Boundary

Working Next.js 15 project with shadcn/ui components and React Context state infrastructure. This phase delivers the foundation — the project setup, UI component system, and state management patterns that all other phases depend on. No user-facing features yet.

## Implementation Decisions

### Context Design
- **Multiple contexts**: Split ConnectionContext (SSE state: readyState, connectionStatus, lastError) separate from OrchestrationContext (runs, tasks, events, status)
- **Flat structure within each context**: ConnectionContext has `contextId | status | events | tasks | activeTaskId | connectionState` as top-level properties
- **Discriminated union for SSE events**: Separate interfaces per event type (OrchestrationStarted, AgentInvoked, TokenStream, ToolCalled, ToolResult, TaskCompleted, OrchestrationFinished, Error) with shared `type` discriminator
- **Specific reducer actions**: Named actions like `addEvent`, `setStatus`, `addTask`, `completeTask`, `clearEvents` rather than generic dispatch
- **Simple hooks pattern**: `useConnection()` and `useOrchestration()` return context values directly (no selector hooks)

### Folder Structure
- **Feature-based components**: `components/control-panel/`, `components/timeline/`, `components/stream/`, `components/event-log/`
- **shadcn/ui**: Keep in `components/ui/` as generated
- **Domain-based types**: `types/events.ts`, `types/api.ts`, `types/orchestration.ts`, `types/connection.ts`
- **Top-level hooks/**: `hooks/use-connection.ts`, `hooks/use-orchestration.ts` at root level
- **Small util files**: `utils/format-time.ts`, `utils/tokens-sec.ts`, `utils/debounce.ts` — one file per function

### Claude's Discretion
- Exact file names within domains (e.g., `types/events.ts` vs `types/event-types.ts`)
- Whether to have `index.ts` barrel exports
- Exact context provider wrapper component names

## Specific Ideas

No specific requirements — open to standard Next.js + shadcn/ui patterns.

## Deferred Ideas

None — discussion stayed within phase scope.

---

*Phase: 01-foundation*
*Context gathered: 2025-01-19*
