# Project Research Summary

**Project:** A2A Orchestration Dashboard
**Domain:** Real-time Agent-to-Agent Visualization Dashboard
**Researched:** 2025-01-19
**Confidence:** HIGH

## Executive Summary

This is a real-time observability dashboard for multi-agent AI orchestration using the Agent-to-Agent (A2A) protocol. Experts build these as single-page applications using React-based frameworks with Server-Sent Events (SSE) for streaming agent events. The recommended approach is Next.js 15 + shadcn/ui for rapid UI development, native EventSource API for SSE connections, and React Context + useReducer for state management.

The core architectural pattern is: frontend connects to FastAPI backend via SSE, receives agent events (Planner → Executor → nested agents), and visualizes them in four panels: Control Panel (goal input), Timeline Viewer (agent flow), Stream Pane (token streaming with syntax highlighting), and Event Log (filterable list). Critical risks are unbounded memory accumulation from event streams (solved with sliding windows + virtualization), SSE connection fragility (solved with heartbeat + exponential backoff reconnection), and overwhelming re-renders during token streaming (solved with React.memo + debouncing). The research strongly indicates this is a well-established domain with mature patterns, but production deployment requires specific proxy configuration (disable nginx buffering) and performance testing with high-frequency streaming.

## Key Findings

### Recommended Stack

Modern React ecosystem with real-time streaming capabilities. Next.js 15 chosen for App Router stability, Turbopack performance, and native SSE support. shadcn/ui provides pre-built accessible components without library overhead. EventSource API preferred over WebSockets for unidirectional server→client streaming. React Context + useReducer sufficient for dashboard state (external libraries like Redux add unnecessary complexity). Critical version requirement: Next.js 15 requires React 19.

**Core technologies:**
- **Next.js 15 + React 19** — Industry standard for React dashboards; stable Turbopack; native SSE via Route Handlers
- **shadcn/ui + Tailwind CSS 4.x** — Copy-paste components (full ownership); compile-time CSS; built-in dark mode
- **EventSource (native)** — Browser-native SSE; automatic reconnection; lower overhead than WebSockets
- **@tanstack/react-virtual 3.13.x** — List virtualization for 60FPS rendering with 100K+ events
- **React Context API** — Built-in state management; sufficient for dashboard scope

### Expected Features

Real-time observability tools are expected to show live agent behavior with timeline visualization and tool call tracking. Competitive differentiation comes from A2A-specific visualization (showing Planner → Executor handoffs) and live token streaming with syntax highlighting. Most competitors (LangSmith, Langfuse, Arize Phoenix) focus on generic LLM observability, not A2A protocol-specific flows.

**Must have (table stakes):**
- **Real-time Event Stream** — Core value prop; users expect live visibility into agent behavior
- **Agent Flow Timeline** — Visualize Planner → Executor → nested agent coordination
- **Tool Call Visualization** — Show MCP tools and agent-as-tool calls with inputs/outputs
- **Basic Event Log with Filtering** — Standard observability pattern; impossible to debug without
- **Error Display + Token/Latency Metrics** — Cost observability and performance debugging mandatory for production

**Should have (competitive):**
- **Live Token Streaming with Syntax Highlighting** — Makes invisible thinking visible; unmatched debugging insight
- **Advanced Filtering + Export** — Teams need to share debug sessions
- **Collapsible Detail Views** — Handle complexity without overwhelming users

**Defer (v2+):**
- **Playback/Replay Mode** — Requires event storage infrastructure; validate real-time value first
- **Multi-Session Comparison** — Advanced workflow; need user pattern data first
- **Real-time Collaboration** — Multi-user complexity; single-user workflows first

### Architecture Approach

Reducer + Context pattern for state management without external libraries. Custom SSE hook with reconnection logic encapsulates EventSource lifecycle. shadcn/ui components composed for dashboard panels. Four major components consume dashboard context: ControlPanel (goal input + orchestration controls), TimelineViewer (agent flow visualization), StreamPane (token streaming with markdown rendering), EventLog (filterable event list). SSE hook dispatches actions to reducer on each event; components re-render automatically via Context updates.

**Major components:**
1. **DashboardContext (Reducer + Context)** — Central state management; event aggregation; SSE connection state
2. **useEventSource Hook** — EventSource lifecycle; automatic reconnection with exponential backoff; event parsing
3. **Dashboard Components (ControlPanel, TimelineViewer, StreamPane, EventLog)** — shadcn/ui composition; consume Context via custom hooks
4. **SSE Integration Layer** — Connects to FastAPI backend at `/api/events`; handles heartbeat detection

### Critical Pitfalls

**Top 5 risks from research:**

1. **Unbounded Event Accumulation** — Append events to arrays without cleanup → browser crashes after 10-30 minutes. **Prevent with:** sliding window (keep last 1000 events) + virtualization (@tanstack/react-virtual) + pagination.

2. **SSE Connection Fragility** — Silent drops, "frozen" dashboard, reconnection storms. **Prevent with:** server-side heartbeat (15-30s) + exponential backoff reconnection + connection UUID deduplication + visual connection state indicator.

3. **Overwhelming Re-renders During Token Streaming** — Each token triggers full component tree re-render → UI freezes. **Prevent with:** isolate streaming state in leaf components + React.memo for expensive components + useDeferredValue for event lists + debounced syntax highlighting (100-200ms).

4. **Timeline Becomes Unreadable at Scale** — 10+ concurrent agents create overlapping mess. **Prevent with:** swimlane layout (one row per agent) + grouping by execution + zoom levels (overview → detail) + filtering (show/hide agent types) + Gantt-style visualization.

5. **Proxy Buffering Breaking Real-Time Streaming** — Works locally, lags in production behind nginx/Vercel. **Prevent with:** `proxy_buffering off;` in nginx + `X-Accel-Buffering: no` header + FastAPI `StreamingResponse` + test behind production proxy during development.

## Implications for Roadmap

Based on combined research, suggested phase structure:

### Phase 1: Foundation & SSE Infrastructure

**Rationale:** Memory leaks and SSE reliability must be solved before adding visualization. Research shows unbounded event accumulation and connection fragility are foundational issues that become exponentially harder to fix later. Build data retention architecture (sliding window) and SSE reconnection logic first.

**Delivers:** Working SSE connection with automatic reconnection, dashboard context with reducer, basic layout with placeholder panels, event windowing (last 1000 events), connection state indicator.

**Addresses:** Real-time Event Stream, Basic Event Log, Error Display from FEATURES.md

**Avoids:** Pitfall 1 (unbounded accumulation), Pitfall 2 (SSE fragility)

**Stack used:** Next.js 15, React 19, EventSource API, React Context + useReducer

### Phase 2: Core Visualization Features

**Rationale:** Once SSE infrastructure is reliable, build the core value proposition: showing agent behavior. Timeline visualization and token streaming are the primary differentiators. Performance optimization (React.memo, debouncing) must happen here, not later.

**Delivers:** Timeline Viewer with Planner→Executor flow, Stream Pane with token streaming, Tool Call Visualization, Token/Latency Metrics, Advanced Filtering, React performance optimizations.

**Addresses:** Agent Flow Timeline, Tool Call Visualization, Token Usage Metrics, Latency Tracking from FEATURES.md

**Uses:** @tanstack/react-virtual (for event log), react-syntax-highlighter (for streaming), shadcn/ui components (Card, Badge, ScrollArea)

**Implements:** DashboardContext event handling, useEventSource reconnection logic

**Avoids:** Pitfall 3 (overwhelming re-renders), Pitfall 4 (timeline unreadability), Pitfall 6 (syntax highlighting collapse)

### Phase 3: Polish & Production Readiness

**Rationale:** After core features work, address UX polish and production deployment issues. Proxy buffering specifically only manifests in production environment, so this phase requires testing behind nginx/edge proxy.

**Delivers:** Export functionality (JSON/CSV), collapsible detail views, responsive layout adjustments, nginx/proxy configuration documentation, deployment health checks, error handling with toasts, loading states, production streaming verification.

**Addresses:** Export/Share Functionality, Collapsible Detail Views from FEATURES.md

**Avoids:** Pitfall 5 (proxy buffering breaking streaming)

### Phase 4: Advanced Features (Optional v1.x)

**Rationale:** These features are valuable but not required for launch. Only build after validating core value with users. Playback requires event storage infrastructure (database, not just in-memory).

**Delivers:** Live token streaming with syntax highlighting (if not in Phase 2), Playback/Replay mode, multi-session comparison, agent interaction graph.

**Addresses:** Live Token Streaming with Syntax Highlighting, Playback/Replay Mode from FEATURES.md v1.x section

### Phase Ordering Rationale

- **Foundation before visualization:** Memory architecture and SSE reliability are prerequisites for any real-time features. Pitfalls research shows these are the most common failure points.
- **Core features before polish:** Timeline and token streaming are the primary value proposition. UX polish (Phase 3) is wasted if core visualization doesn't work.
- **Production deployment last:** Proxy buffering issues only appear with production proxy stack; can't verify until Phase 3.
- **Advanced features optional:** Research indicates these are v1.x features; should validate core with users before building complexity.

**Grouping based on architecture:**
- Phase 1 builds the DashboardContext and SSE infrastructure layer
- Phase 2 builds the dashboard panels that consume context (TimelineViewer, StreamPane, EventLog)
- Phase 3 adds UX enhancements and production configuration
- Phase 4 adds advanced features that may require additional infrastructure (event persistence for playback)

### Research Flags

**Phases likely needing deeper research during planning:**

- **Phase 2 (Core Visualization):** Timeline visualization for concurrent agents has sparse documentation; may need `/gsd:research-phase` for swimlane layout patterns and Gantt chart libraries specific to React. A2A protocol-specific visualization (Planner → Executor handoffs) is not well-documented.
- **Phase 3 (Production Deployment):** Nginx configuration for SSE is domain-specific; FastAPI streaming response patterns need validation. May need research on edge function deployment if not using nginx.

**Phases with standard patterns (skip research-phase):**

- **Phase 1 (Foundation):** Next.js 15 App Router, React Context + useReducer, EventSource API are well-documented with official guides.
- **Phase 4 (Advanced Features):** Playback/replay is a standard pattern (event sourcing + timestamp reconstruction), multi-session comparison is straightforward UI pattern.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified with official docs (Next.js, shadcn/ui, EventSource MDN). Version compatibility confirmed. |
| Features | MEDIUM | Competitive analysis from official docs, but A2A-specific visualization is emerging domain with sparse examples. |
| Architecture | HIGH | React Context + useReducer pattern from official React docs. SSE patterns from multiple 2025 sources. |
| Pitfalls | HIGH | All critical pitfalls from 2025-specific sources with real-world case studies. Memory leaks and SSE fragility well-documented. |

**Overall confidence:** HIGH

Stack and architecture research grounded in official documentation. Pitfalls research from 2025-specific sources addresses current-year patterns. Features confidence is MEDIUM because A2A protocol visualization is emerging (Google released A2A spec in April 2025), but table stakes features well-established in observability domain.

### Gaps to Address

- **A2A Protocol Visualization Details:** Research shows Planner → Executor flow but limited examples of how to visualize nested agent spawning and agent-as-tool calls. Handle during Phase 2 planning by creating mock data based on A2A spec.
- **Timeline Swimlane Implementation:** Research recommends swimlane layout but limited React-specific examples. Handle during Phase 2 by researching Gantt chart libraries (react-gantt-chart, vis-timeline) or custom implementation.
- **Syntax Highlighting Performance:** Research shows debouncing and incremental highlighting are critical, but specific implementation for 5000+ token streams not detailed. Handle during Phase 2 by prototyping with react-syntax-highlighter and measuring performance.
- **Event Schema Standardization:** Research assumes SSE events match provided schema (AgentEvent interface), but backend may emit different structure. Validate during Phase 1 by connecting to actual FastAPI backend and inspecting events.

## Sources

### Primary (HIGH confidence)

- [Next.js 15 App Router Best Practices 2025](https://www.startupbricks.in/blog/nextjs-app-router-best-practices-2025) — Next.js patterns, Turbopack usage, RSC integration
- [Real-Time Notifications with SSE in Next.js 15](https://www.pedroalonso.net/blog/sse-nextjs-real-time-notifications/) — SSE implementation in Next.js 15
- [shadcn/ui Components Documentation](https://ui.shadcn.com/docs/components) — Component library patterns
- [Scaling Up with Reducer and Context - React Docs](https://react.dev/learn/scaling-up-with-reducer-and-context) — State management pattern
- [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent-events) — EventSource API reference
- [Agent2Agent (A2A) Protocol - Google Developers](https://developers.google.com/agent2agent) — A2A protocol foundation (April 2025)
- [React Performance Optimization: Best Techniques for 2025](https://www.growin.com/blog/react-performance-optimization-2025/) — Re-render optimization patterns
- [Server-Sent Events don't work in Next API routes #48427](https://github.com/vercel/next.js/discussions/48427) — Production deployment issues

### Secondary (MEDIUM confidence)

- [SSE's Glorious Comeback: Why 2025 is the Year of Server-Sent Events](https://portalzine.de/sses-glorious-comeback-why-2025-is-the-year-of-server-sent-events/) — SSE patterns in 2025
- [Debug AI fast with Agent Prism](https://evilmartians.com/chronicles/debug-ai-fast-agent-prism-open-source-library-visualize-agent-traces) — Agent trace visualization patterns
- [How to Build an Interactive Real-Time Dashboard - Medium](https://medium.com/@gideont/how-to-build-an-interactive-real-time-dashboard-0a12eea9f210) — Dashboard architecture
- [JavaScript Memory Leaks in 2025](https://medium.com/@deval93/javascript-memory-leaks-in-2025-how-to-detect-prevent-and-fix-them-ade013bd8b46) — Memory leak patterns
- [LangSmith Dashboard Features](https://docs.smith.langchain.com/) — Competitive analysis
- [Langfuse AI Agent Observability](https://langfuse.com/blog/2024-07-ai-agent-observability-with-langfuse) — Competitive analysis
- [Arize Phoenix LLM Observability](https://docs.arize.com/phoenix/) — Competitive analysis

### Tertiary (LOW confidence)

- [State of AI Agent Orchestration 2025 - VDF.ai](https://vdf.ai/blog/state-of-ai-agent-orchestration-2025) — Market analysis, single source
- [UXPin: Effective Dashboard Design Principles for 2025](https://www.uxpin.com/studio/blog/dashboard-design-principles/) — UX patterns, general dashboard guidance
- [Event Sourcing is like Time Traveling](https://newsletter.systemdesignclassroom.com/p/event-sourcing-is-like-time-traveling) — Event sourcing patterns, broader domain
- [15 AI Agent Observability Tools - AIMultiple](https://research.aimultiple.com/agentic-monitoring/) — Competitive landscape summary

---
*Research completed: 2025-01-19*
*Ready for roadmap: yes*
