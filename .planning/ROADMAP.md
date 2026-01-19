# Roadmap: A2A Orchestration Control Center

## Overview

Build a real-time dashboard that makes invisible Agent-to-Agent communication visible. Start with project scaffolding and SSE infrastructure, then build the control panel for orchestrating tasks, add agent flow visualization with timeline and live streaming, enhance with event logging and metrics, and finish with responsive layout polish.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation** - Project scaffolding with Next.js, shadcn/ui, and core infrastructure
- [ ] **Phase 2: Control Panel & Streaming** - Orchestration controls and SSE event processing
- [ ] **Phase 3: Timeline Visualization** - Agent flow timeline showing Planner → Executor coordination
- [ ] **Phase 4: Live Stream Pane** - Real-time token streaming with tool call visualization
- [ ] **Phase 5: Event Log & Metrics** - Filterable event history and performance metrics
- [ ] **Phase 6: Responsive Layout** - Mobile-first responsive design polish

## Phase Details

### Phase 1: Foundation
**Goal**: Working Next.js 15 project with shadcn/ui components and React Context state infrastructure
**Depends on**: Nothing (first phase)
**Requirements**: INFRA-01, INFRA-02, INFRA-03, INFRA-04, INFRA-05
**Success Criteria** (what must be TRUE):
  1. Next.js 15 app runs in `frontend/` with TypeScript strict mode and no build errors
  2. shadcn/ui components render correctly with system theme preference (light/dark mode)
  3. React Context + useReducer pattern initialized for orchestration state management
**Plans**: 3 plans

Plans:
- [ ] 01-01: Initialize Next.js 15 project in frontend/ with App Router and TypeScript strict mode
- [ ] 01-02: Install and configure shadcn/ui with Tailwind CSS and next-themes
- [ ] 01-03: Create DashboardContext with useReducer for orchestration state

### Phase 2: Control Panel & Streaming
**Goal**: Control panel for starting orchestrations and SSE infrastructure with reconnection handling
**Depends on**: Phase 1
**Requirements**: CTRL-01, CTRL-02, CTRL-03, CTRL-04, CTRL-05, CTRL-06, STRM-01, STRM-02, STRM-03, STRM-04
**Success Criteria** (what must be TRUE):
  1. User can enter goal, click "Start Orchestration" with loading state, and see SSE connection status
  2. User sees current context_id with copy button and orchestration status (idle/running/completed/error)
  3. SSE connection auto-reconnects with exponential backoff and maintains sliding window of 1000 events
  4. Token rendering debounces to max 60fps during high-frequency streaming
**Plans**: 3 plans

Plans:
- [ ] 02-01: Build control panel UI with goal input, start button, context_id field, and status badges
- [ ] 02-02: Implement SSE connection to localhost:8000/api/events with EventSource
- [ ] 02-03: Add exponential backoff reconnection, sliding window cap, and debounced token rendering

### Phase 3: Timeline Visualization
**Goal**: Vertical timeline showing agent invocations with color-coding and expandable details
**Depends on**: Phase 2
**Requirements**: TIML-01, TIML-02, TIML-03, TIML-04, TIML-05, TIML-06
**Success Criteria** (what must be TRUE):
  1. Timeline displays agent invocations vertically with color-coded icons (Planner=blue, Executor=green, Nested=purple)
  2. Each timeline item shows task ID badge, status indicator, and relative timestamp (e.g., "2s ago")
  3. Timeline items expand via accordion to show full input, tool calls, and final artifact
**Plans**: 2 plans

Plans:
- [ ] 03-01: Build timeline component with vertical layout, agent icons, color-coding, and badges
- [ ] 03-02: Add expandable accordion details and status indicators

### Phase 4: Live Stream Pane
**Goal**: Real-time token streaming pane with tool call badges and animations
**Depends on**: Phase 3
**Requirements**: LIVE-01, LIVE-02, LIVE-03, LIVE-04, LIVE-05, LIVE-06
**Success Criteria** (what must be TRUE):
  1. Stream pane displays tokens in real-time with auto-scroll to latest
  2. Stream pane shows header with active task ID, tokens/sec counter, and agent name
  3. Stream pane renders MCP tool calls as blue outline badges and agent-as-tool calls as purple secondary badges
  4. New tokens fade in with subtle animation and pane shows placeholder with last completed task when idle
**Plans**: 2 plans

Plans:
- [ ] 04-01: Build stream pane with real-time token rendering and auto-scroll
- [ ] 04-02: Add tool call badges, animations, and idle state placeholder

### Phase 5: Event Log & Metrics
**Goal**: Filterable chronological event log and performance metrics dashboard
**Depends on**: Phase 4
**Requirements**: EVTLOG-01, EVTLOG-02, EVTLOG-03, EVTLOG-04, EVTLOG-05, EVTLOG-06, METR-01, METR-02, ERR-01, ERR-02
**Success Criteria** (what must be TRUE):
  1. Event log displays chronological list with sortable timestamp and filterable event type columns
  2. Clicking task ID in event log scrolls timeline to that task
  3. Event log has expandable JSON viewer and search input with debounce
  4. Dashboard shows token usage tally per agent and latency per operation
  5. Error events display toast notifications and failed timeline items are highlighted in red
**Plans**: 3 plans

Plans:
- [ ] 05-01: Build event log with chronological list, sortable columns, and event type filtering
- [ ] 05-02: Add clickable task ID linking, expandable JSON viewer, and search functionality
- [ ] 05-03: Create metrics dashboard and error handling with toast notifications

### Phase 6: Responsive Layout
**Goal**: Mobile-first responsive design with adaptive layout breakpoints
**Depends on**: Phase 5
**Requirements**: RESP-01, RESP-02, RESP-03
**Success Criteria** (what must be TRUE):
  1. Layout stacks timeline above stream on mobile (<768px)
  2. Layout uses 50/50 split on tablet (768-1024px)
  3. Layout uses 40/60 split on desktop (>1024px)
**Plans**: 1 plan

Plans:
- [ ] 06-01: Implement responsive layout with Tailwind breakpoints for mobile, tablet, and desktop

## Progress

**Execution Order:**
Phases execute in numeric order: 2 → 2.1 → 2.2 → 3 → 3.1 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/3 | Not started | - |
| 2. Control Panel & Streaming | 0/3 | Not started | - |
| 3. Timeline Visualization | 0/2 | Not started | - |
| 4. Live Stream Pane | 0/2 | Not started | - |
| 5. Event Log & Metrics | 0/3 | Not started | - |
| 6. Responsive Layout | 0/1 | Not started | - |
