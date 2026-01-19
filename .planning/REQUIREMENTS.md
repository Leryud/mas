# Requirements: A2A Orchestration Control Center

**Defined:** 2025-01-19
**Core Value:** Make invisible A2A communication patterns visible and understandable in real-time.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Infrastructure

- [ ] **INFRA-01**: Next.js 15 project initialized in `frontend/` with App Router
- [ ] **INFRA-02**: shadcn/ui installed and configured with components
- [ ] **INFRA-03**: TypeScript strict mode enabled
- [ ] **INFRA-04**: Tailwind CSS configured with system theme preference via next-themes
- [ ] **INFRA-05**: React Context + useReducer pattern for orchestration state

### Control Panel

- [ ] **CTRL-01**: User can enter goal in textarea
- [ ] **CTRL-02**: User can click "Start Orchestration" button with loading state
- [ ] **CTRL-03**: User can optionally enter context_id to resume orchestration
- [ ] **CTRL-04**: User sees SSE connection status (ready/connected/disconnected) as Badge
- [ ] **CTRL-05**: User sees current context_id with copy button
- [ ] **CTRL-06**: User sees orchestration status (idle/running/completed/error)

### Streaming

- [ ] **STRM-01**: App connects to SSE endpoint at localhost:8000/api/events
- [ ] **STRM-02**: App automatically reconnects with exponential backoff on disconnect
- [ ] **STRM-03**: App implements sliding window cap at 1000 events to prevent memory leaks
- [ ] **STRM-04**: App debounces token rendering to max 60fps

### Agent Flow Timeline

- [ ] **TIML-01**: Timeline shows agent invocations vertically with color-coding (Planner=blue, Executor=green, Nested=purple)
- [ ] **TIML-02**: Timeline displays agent icons (BrainCircuit, Cog, ShieldCheck from lucide-react)
- [ ] **TIML-03**: Timeline shows task ID as badge
- [ ] **TIML-04**: Timeline shows status indicator (pending/streaming/completed)
- [ ] **TIML-05**: Timeline shows relative timestamp (e.g., "2s ago")
- [ ] **TIML-06**: Timeline item is expandable via accordion showing full input, tool calls, final artifact

### Live Stream Pane

- [ ] **LIVE-01**: Stream pane displays tokens in real-time with auto-scroll to latest
- [ ] **LIVE-02**: Stream pane shows header with active task ID, tokens/sec counter, agent name
- [ ] **LIVE-03**: Stream pane shows placeholder with last completed task when idle
- [ ] **LIVE-04**: Stream pane renders MCP tool calls as blue outline badges
- [ ] **LIVE-05**: Stream pane renders agent-as-tool calls as purple secondary badges
- [ ] **LIVE-06**: Stream pane applies subtle fade-in animation for new tokens

### Event Log

- [ ] **EVTLOG-01**: Event log displays chronological list of all events
- [ ] **EVTLOG-02**: Event log shows sortable timestamp column
- [ ] **EVTLOG-03**: Event log shows filterable event type column
- [ ] **EVTLOG-04**: Event log shows clickable task ID that scrolls timeline to that task
- [ ] **EVTLOG-05**: Event log has expandable JSON viewer for event payload
- [ ] **EVTLOG-06**: Event log has search input with debounce

### Metrics

- [ ] **METR-01**: Dashboard shows token usage tally per agent
- [ ] **METR-02**: Dashboard shows latency per operation

### Error Handling

- [ ] **ERR-01**: App displays toast notification for error events
- [ ] **ERR-02**: Failed items in timeline are highlighted in red

### Responsive

- [ ] **RESP-01**: Layout stacks timeline above stream on mobile (<768px)
- [ ] **RESP-02**: Layout uses 50/50 split on tablet (768-1024px)
- [ ] **RESP-03**: Layout uses 40/60 split on desktop (>1024px)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Live Stream Enhancements

- **LIVE-V2-01**: Syntax highlighting for JSON and Markdown in stream pane
- **LIVE-V2-02**: Syntax highlighting for code blocks in artifact display

### Event Log Enhancements

- **EVTLOG-V2-01**: Export events as JSON file download
- **EVTLOG-V2-02**: Multi-select event type filter dropdown

### Timeline Enhancements

- **TIML-V2-01**: Virtualization for handling 50+ timeline items efficiently

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Authentication/authorization | Single-user demo, no multi-tenancy needed |
| Persistence (database) | State resets on refresh, backend provides history API if needed |
| Editing orchestrations | Read-only history view for debugging/observability |
| Multi-context UI | One orchestration at a time |
| Playback/replay mode | Requires event storage infrastructure, defer to v2 |
| Multi-session comparison | Advanced workflow, validate single session first |
| Agent interaction graph | Timeline visualization is primary, graph is nice-to-have |
| Real-time collaboration | Single-user workflows only |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| INFRA-01 | Phase 1 | Pending |
| INFRA-02 | Phase 1 | Pending |
| INFRA-03 | Phase 1 | Pending |
| INFRA-04 | Phase 1 | Pending |
| INFRA-05 | Phase 1 | Pending |
| CTRL-01 | Phase 2 | Pending |
| CTRL-02 | Phase 2 | Pending |
| CTRL-03 | Phase 2 | Pending |
| CTRL-04 | Phase 2 | Pending |
| CTRL-05 | Phase 2 | Pending |
| CTRL-06 | Phase 2 | Pending |
| STRM-01 | Phase 2 | Pending |
| STRM-02 | Phase 2 | Pending |
| STRM-03 | Phase 2 | Pending |
| STRM-04 | Phase 2 | Pending |
| TIML-01 | Phase 3 | Pending |
| TIML-02 | Phase 3 | Pending |
| TIML-03 | Phase 3 | Pending |
| TIML-04 | Phase 3 | Pending |
| TIML-05 | Phase 3 | Pending |
| TIML-06 | Phase 3 | Pending |
| LIVE-01 | Phase 4 | Pending |
| LIVE-02 | Phase 4 | Pending |
| LIVE-03 | Phase 4 | Pending |
| LIVE-04 | Phase 4 | Pending |
| LIVE-05 | Phase 4 | Pending |
| LIVE-06 | Phase 4 | Pending |
| EVTLOG-01 | Phase 5 | Pending |
| EVTLOG-02 | Phase 5 | Pending |
| EVTLOG-03 | Phase 5 | Pending |
| EVTLOG-04 | Phase 5 | Pending |
| EVTLOG-05 | Phase 5 | Pending |
| EVTLOG-06 | Phase 5 | Pending |
| METR-01 | Phase 5 | Pending |
| METR-02 | Phase 5 | Pending |
| ERR-01 | Phase 5 | Pending |
| ERR-02 | Phase 5 | Pending |
| RESP-01 | Phase 6 | Pending |
| RESP-02 | Phase 6 | Pending |
| RESP-03 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 30 total
- Mapped to phases: 30
- Unmapped: 0 ✓

---
*Requirements defined: 2025-01-19*
*Last updated: 2025-01-19 after initial definition*
