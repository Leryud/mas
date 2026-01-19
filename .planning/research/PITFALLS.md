# Domain Pitfalls

**Domain:** Real-time A2A Orchestration Visualization Dashboard
**Researched:** 2025-01-19
**Confidence:** MEDIUM

## Critical Pitfalls

### Pitfall 1: Unbounded Event Accumulation in Browser Memory

**What goes wrong:**
Real-time event streams (agent messages, tool calls, token updates) accumulate indefinitely in browser memory. After 10-30 minutes of dashboard usage, the tab consumes 1-2GB RAM, becomes sluggish, and eventually crashes. Users monitoring long-running agent workflows lose all visualization context.

**Why it happens:**
Developers append events to arrays/objects without cleanup strategy. React components hold references to all historical events. SSE connections continuously push data without any windowing or pagination. No virtualization for large event lists means DOM grows unbounded.

**How to avoid:**
- Implement sliding window: keep only last N events (e.g., 1000) in memory
- Use virtualization (react-window/react-virtual) for event logs
- Implement event pagination with "load more" for historical data
- Clear event data on component unmount
- Monitor memory usage in dev mode with Chrome DevTools

**Warning signs:**
- Chrome tab RAM usage grows >500MB after 5-10 minutes
- Event list scrolling becomes progressively slower
- Timeline visualization frame rate drops below 30fps
- Browser garbage collector runs frequently (visible in DevTools Performance tab)

**Phase to address:**
Phase 1 (Foundation) — establish data retention architecture before adding visualization

**Sources:**
- [JavaScript Memory Leaks in 2025](https://medium.com/@deval93/javascript-memory-leaks-in-2025-how-to-detect-prevent-and-fix-them-ade013bd8b46) — HIGH confidence (2025-specific patterns)
- [Grafana Community: Browser Memory Usage Increases Continuously](https://community.grafana.com/t/browser-memory-usage-increases-continuously/157031) — MEDIUM confidence (real-world dashboard case)

---

### Pitfall 2: SSE Connection Fragility & Reconnection Storms

**What goes wrong:**
SSE connections drop silently (network blips, server restarts, proxy timeouts). Dashboard appears "frozen" — no new events arrive but UI shows connected state. Users miss critical agent events. When connection recovers, multiple reconnection attempts fire simultaneously, creating request storms that overwhelm backend.

**Why it happens:**
SSE EventSource API has limited error detection. Developers don't implement exponential backoff. No heartbeat/ping mechanism to detect dead connections. Reconnection logic doesn't deduplicate or queue. FastAPI SSE endpoints don't handle client disconnect detection properly.

**How to avoid:**
- Implement server-side heartbeat (ping every 15-30s)
- Client-side: detect missing heartbeat + trigger reconnection with exponential backoff
- Use connection UUID to prevent duplicate subscriptions
- Implement "connection state" component with visual indicator
- Queue events during reconnection, replay on reconnect
- Add event sequence numbers to detect gaps

**Warning signs:**
- Dashboard stops updating but no error shown
- Multiple SSE connections appear in Network tab
- Backend logs show connection spikes
- Users report "missing" agent events

**Phase to address:**
Phase 1 (Foundation) — SSE reliability is core infrastructure

**Sources:**
- [Reddit: Polling vs SSE vs WebSockets in FastAPI](https://www.reddit.com/r/FastAPI/comments/1if6o84/polling_vs_sse_vs_websockets_which_approach_use/) — HIGH confidence (production FastAPI setup discussion)
- [SSE's Glorious Comeback: Why 2025 is the Year of Server-Sent Events](https://portalzine.de/sses-glorious-comeback-why-2025-is-the-year-of-server-sent-events/) — MEDIUM confidence (SSE patterns in 2025)

---

### Pitfall 3: Overwhelming Re-renders from Streaming Token Updates

**What goes wrong:**
Each token streamed from LLM triggers React state update → full component tree re-render → timeline, event log, and syntax highlighter all re-render 60+ times per second. UI freezes, browser main thread blocks, dashboard becomes unusable during active agent execution.

**Why it happens:**
Developers put streaming token in parent component state. All child components depend on that state. No React.memo or useMemo optimization. shadcn/ui components (Dialog, Popover) re-render unnecessarily. Syntax highlighting re-calculates on every token instead of debouncing.

**How to avoid:**
- Isolate streaming state in leaf components (don't lift to parents)
- Wrap expensive components in React.memo
- Use useTransition for non-critical UI updates
- Debounce syntax highlighting (update every 100-200ms, not per-token)
- Use useDeferredValue for event list updates
- Profile with React DevTools Profiler during streaming

**Warning signs:**
- React DevTools Profiler shows 100ms+ render times during streaming
- CPU usage spikes to 100% during agent execution
- Typing in input fields feels laggy during streaming
- Console warnings about "too many re-renders"

**Phase to address:**
Phase 2 (Real-time Features) — must test with high-frequency streaming before marking complete

**Sources:**
- [React Performance Optimization: Best Techniques for 2025](https://www.growin.com/blog/react-performance-optimization-2025/) — HIGH confidence (2025-specific patterns)
- [React Re-render Optimisation](https://medium.com/@ztolley/react-re-render-optimisation-d16ba64754a5) — MEDIUM confidence (re-render patterns)

---

### Pitfall 4: Timeline Visualization Becomes Unreadable at Scale

**What goes wrong:**
Agent timeline shows parallel execution (Planner → Executor → nested agents). With 10+ concurrent agents and 100+ tool calls, timeline overlaps into an unreadable mess. Users can't distinguish which agent called which tool. Critical timing issues (blocking calls, race conditions) are hidden.

**Why it happens:**
Flat timeline layout doesn't handle concurrency. No swimlanes or grouping by agent. Color coding not sufficient for distinction. No zoom/pan capabilities for dense time ranges. Developers test with simple 1-2 agent flows, not realistic complex orchestration.

**How to avoid:**
- Swimlane layout (one row per agent/thread)
- Group related events (e.g., all tool calls for one LLM request)
- Implement zoom levels: overview (hours) → detail (seconds)
- Add filtering: show/hide agent types, collapse tool call clusters
- Use Gantt-style visualization with clear dependency arrows
- Test with 20+ concurrent agents during development

**Warning signs:**
- Timeline events overlap beyond recognition
- Users manually filter/export to understand flow
- Screenshots required to debug timing issues
- Horizontal scrolling required to see full execution

**Phase to address:**
Phase 2 (Real-time Features) — timeline visualization is core value proposition

**Sources:**
- [Debug AI fast with Agent Prism](https://evilmartians.com/chronicles/debug-ai-fast-agent-prism-open-source-library-visualize-agent-traces) — HIGH confidence (agent trace visualization patterns)
- [The Complete Guide to AI Agent Monitoring (2025)](https://www.getmaxim.ai/articles/the-complete-guide-to-ai-agent-monitoring-2025/) — MEDIUM confidence (agent observability best practices)

---

### Pitfall 5: Nginx/Proxy Buffering Breaking Real-Time Streaming

**What goes wrong:**
In production, SSE streams don't arrive in real-time. Events batch up and arrive all at once after 5-30 seconds. Dashboard appears "laggy" or "frozen" then suddenly jumps ahead. Deployed to Vercel/AWS/NGINX, streaming worked locally but breaks in production.

**Why it happens:**
Nginx default `proxy_buffering` enabled. Vercel/edge proxies buffer responses. FastAPI not configured to disable buffering. Content-Length not set, triggering buffer-until-complete behavior. Developers test locally without production proxy stack.

**How to avoid:**
- Set nginx: `proxy_buffering off;` for SSE routes
- FastAPI: use `StreamingResponse` with `Content-Type: text/event-stream`
- Add `X-Accel-Buffering: no` header
- Test behind production proxy during development (docker-compose with nginx)
- Document deployment requirements clearly
- Add buffering detection in dashboard (alert if events arrive in bursts)

**Warning signs:**
- Events arrive in batches, not continuously
- Dashboard works locally but lags in staging
- Network waterfall shows responses held until completion
- Time gaps between events >5s in production

**Phase to address:**
Phase 3 (Integration & Deployment) — must verify streaming in production-like environment

**Sources:**
- [Server-Sent Events don't work in Next API routes #48427](https://github.com/vercel/next.js/discussions/48427) — HIGH confidence (deployment buffering issues)
- [Stream Functionality Issues with Next.js Deployed](https://github.com/vercel/ai/issues/215) — HIGH confidence (production streaming problems)

---

### Pitfall 6: Syntax Highlighting Performance Collapse

**What goes wrong:**
Live token streaming with syntax highlighting works for small outputs (100 tokens) but freezes browser for large LLM responses (2000+ tokens). Each token re-triggers full text re-parse + re-highlight. Main thread blocks, dashboard becomes unresponsive for 5-10 seconds during large responses.

**Why it happens:**
Syntax highlighter re-scans entire document on each token. Using DOM-based highlighting (wrapping every token in <span>). TextMate grammar with Oniguruma regex is slow. No debouncing or incremental highlighting. Developers only test with short outputs.

**How to avoid:**
- Use lightweight highlighter (hl.js, prism.js) not DOM-heavy alternatives
- Implement incremental highlighting: only highlight changed sections
- Debounce highlighting updates (100-200ms)
- Disable highlighting for outputs >1000 tokens (show "view highlighted" button)
- Consider CSS Custom Highlight API (2025) for zero-DOM overhead
- Virtualize large code blocks (render only visible portion)

**Warning signs:**
- Large LLM outputs cause 1s+ freezes
- CPU profiler shows syntax highlighting as top function
- Browser frame rate drops during large responses
- Memory usage spikes during highlighting

**Phase to address:**
Phase 2 (Real-time Features) — performance test with 5000+ token outputs

**Sources:**
- [High-Performance Syntax Highlighting with CSS Highlights API](https://pavi2410.com/blog/high-performance-syntax-highlighting-with-css-highlights-api/) — HIGH confidence (2025 optimization technique)
- [JetBrains Rust Plugin: Big increase in CPU usage when typing code](https://youtrack.jetbrains.com/projects/RUST/issues/RUST-18459) — MEDIUM confidence (syntax highlighting performance issues)

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Store all events in React state | Simple implementation, easy to display | Memory leaks, unbounded growth, crashes | NEVER — use sliding window + pagination |
| Skip connection state UI | Faster development, less UI code | Users can't tell if frozen vs. working | MVP only, add in Phase 2 |
| Use built-in FastAPI BackgroundTasks | No Redis/queue infrastructure needed | Blocks event loop, doesn't scale past 10 concurrent users | Development/single-user only |
| Debounce entire event stream | Reduces re-renders, improves performance | Loses real-time guarantees, breaks visualization | NEVER — events must be immediate |
| Client-side filtering for event log | No backend work, faster initial dev | Doesn't scale, must fetch all events first | MVP with <1000 events, Phase 2 move to server |
| Skip heartbeat mechanism | Less code, fewer messages | Undetected dead connections, "frozen" UI | NEVER — reliability is critical |

---

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **FastAPI + Nginx** | Enable buffering by default, breaking SSE | `proxy_buffering off;` for SSE routes, add `X-Accel-Buffering: no` header |
| **Next.js API Routes** | Try to use SSE in serverless functions | SSE doesn't work in Vercel serverless, must use edge functions or separate backend |
| **React Context + Streaming** | Put streaming state in global context | Isolate streaming in leaf components, use event emitter pattern |
| **shadcn/ui Dialog** | Uncontrolled re-renders on every state change | Wrap in React.memo, extract streaming state outside dialog |
| **FastAPI BackgroundTasks** | Use for long-running streaming operations | BackgroundTasks only for fire-and-forget; use streaming response for SSE |
| **Event Sourcing Storage** | Query entire event history for each view | Materialized views, read models, or snapshot aggregation |

---

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| **No event windowing** | Memory grows linearly with event count | Keep last N events, paginate older ones | 1000+ events or 10+ minutes of streaming |
| **Synchronous DB writes during streaming** | Stream blocks on each event persistence | Async background task queue, write batching | 10+ concurrent streams or high event rate |
| **Client-side filtering of large datasets** | UI freezes on filter change, slow render | Server-side filtering, indexed queries | 5000+ events or complex filters |
| **Re-rendering entire timeline on each event** | 60fps → 5fps, unusable dashboard | Virtualization, React.memo, incremental updates | 100+ timeline events |
| **Syntax highlighting every token** | Browser freezes on large outputs | Debounce + incremental highlighting, disable for large text | 1000+ tokens in single response |
| **No connection pooling** | Database connection exhaustion under load | Use async connection pool (asyncpg, asyncmy) | 20+ concurrent dashboard users |

---

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| **Exposing internal agent prompts** | LLM system prompts泄露, revealing proprietary logic | Redact system messages in event stream, add "show internal" toggle with auth |
| **Unfiltered tool call parameters** | API keys, passwords, tokens visible in dashboard | Sanitize sensitive params before emitting events, implement allowlist |
| **No event stream authentication** | Anyone can connect to SSE endpoint and view agent activity | Require auth token in SSE connection, validate on each event |
| **CORS misconfiguration for SSE** | Malicious sites can connect to your backend | Strict Origin whitelist, validate Referer header |
| **Agent impersonation via event injection** | Attacker sends fake "agent error" events, confusing users | Sign events server-side, validate signature on client |

---

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| **No loading states during connection** | User doesn't know if dashboard is broken or connecting | Show explicit "Connecting..." → "Connected" → "Reconnecting" states |
| **Auto-scrolling event log** | User tries to read earlier events but keeps jumping to bottom | Pin scroll position, add "follow live" toggle |
| **Color-coding only for agent types** | Can't distinguish agents when many of same type | Use color + icon + label, add legend |
| **No way to pause/resume streaming** | Events fly by too fast to read during burst | Add pause button, buffer events during pause |
| **Timeline shows absolute time only** | Can't see duration of operations ("how long was this LLM call?") | Show duration labels on hover, group by execution |
| **Missing error visibility** | Agent errors buried in event flood | Highlight errors prominently, add error-only filter |
| **No export/replay capability** | User sees interesting pattern but can't share it | Add "export this session" JSON, shareable URL with event IDs |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **SSE Reconnection:** Often missing exponential backoff — verify with network throttling (Chrome DevTools → Network → Slow 3G) and server restart during active streaming
- [ ] **Memory Management:** Often missing cleanup on unmount — verify by opening/closing dashboard 10 times, check Chrome Memory tab for detached DOM nodes
- [ ] **Production Streaming:** Often breaks behind proxy — verify by deploying to staging environment with nginx/edge proxy, not just local `npm run dev`
- [ ] **Concurrent Agent Stress Test:** Often only tested with 1-2 agents — verify by generating 20+ concurrent agents with rapid tool calls, check timeline readability
- [ ] **Large Output Handling:** Often tested with <100 token outputs — verify by streaming 5000+ token response, check for browser freeze and syntax highlighting performance
- [ ] **Event Ordering:** Often assumes events arrive in order — verify by intentionally reordering SSE events, check if timeline shows incorrect causality
- [ ] **Error Recovery:** Often missing error state after connection loss — verify by killing backend process mid-stream, check if dashboard shows error vs. appearing connected

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| **Memory leak from unbounded events** | HIGH | 1. Add event windowing (slice last N) 2. Implement virtualization for event log 3. Add cleanup on component unmount 4. Consider session reset for existing users |
| **SSE reconnection storms** | MEDIUM | 1. Add client-side connection ID deduplication 2. Implement server-side connection limit per user 3. Add exponential backoff with jitter 4. Monitor connection count in backend logs |
| **Timeline becomes unreadable** | MEDIUM | 1. Add swimlane layout refactor 2. Implement zoom/pan controls 3. Add grouping/collapse for dense sections 4. Consider filtering UI for hiding non-critical agents |
| **Syntax highlighting performance** | LOW | 1. Switch to lightweight highlighter 2. Add debouncing (100-200ms) 3. Disable for large outputs (>1000 tokens) 4. Consider CSS Custom Highlight API |
| **Production proxy buffering** | MEDIUM | 1. Document deployment requirements (nginx config) 2. Add buffering detection in dashboard 3. Provide docker-compose with proper nginx config 4. Add deployment health check endpoint |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Unbounded event accumulation | Phase 1 (Foundation) | Load test with 10K events, verify memory stays <500MB |
| SSE connection fragility | Phase 1 (Foundation) | Test network throttling + server restart, verify auto-reconnect |
| Overwhelming re-renders | Phase 2 (Real-time Features) | React Profiler during streaming, verify <16ms render time |
| Timeline unreadability | Phase 2 (Real-time Features) | Test with 20+ concurrent agents, verify readability |
| Proxy buffering breaking streaming | Phase 3 (Integration & Deployment) | Deploy to staging with nginx, verify <1s event latency |
| Syntax highlighting collapse | Phase 2 (Real-time Features) | Stream 5K tokens, verify <60fps, no main thread blocking |
| Memory leaks | Phase 1 (Foundation) | Chrome DevTools Memory tab after 30min streaming, verify stable heap |
| Missing error states | Phase 2 (Real-time Features) | Simulate agent errors, verify prominent error UI |
| No export/replay | Phase 4 (Polish) | Manual test of export function, verify JSON validity |
| Security: exposed prompts | Phase 1 (Foundation) | Security audit, verify system prompts redacted by default |

---

## Sources

### Real-time Dashboard & Streaming Performance
- [React Performance Optimization: Best Techniques for 2025](https://www.growin.com/blog/react-performance-optimization-2025/) — HIGH confidence
- [React Re-render Optimisation](https://medium.com/@ztolley/react-re-render-optimisation-d16ba64754a5) — MEDIUM confidence
- [8 Reasons Your Next.js App is Slow](https://blog.logrocket.com/fix-next-js-app-slow-performance/) — MEDIUM confidence
- [A Complete Next.js Streaming Guide](https://dev.to/boopykiki/a-complete-nextjs-streaming-guide-loadingtsx-suspense-and-performance-9g9) — HIGH confidence
- [The Next.js 15 Streaming Handbook](https://www.freecodecamp.org/news/the-next-js-15-streaming-handbook/) — HIGH confidence

### SSE & Real-time Communication
- [SSE's Glorious Comeback: Why 2025 is the Year of Server-Sent Events](https://portalzine.de/sses-glorious-comeback-why-2025-is-the-year-of-server-sent-events/) — MEDIUM confidence
- [Why Server-Sent Events Beat WebSockets for 95% of Real-Time Cloud Applications](https://medium.com/codetodeploy/why-server-sent-events-beat-websockets-for-95-of-real-time-cloud-applications-830eff5a1d7c) — MEDIUM confidence
- [Reddit: Polling vs SSE vs WebSockets in FastAPI](https://www.reddit.com/r/FastAPI/comments/1if6o84/polling_vs_sse_vs_websockets_which_approach_use/) — HIGH confidence
- [MDN: Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) — HIGH confidence (official docs)

### Agent Visualization & Observability
- [Debug AI fast with Agent Prism](https://evilmartians.com/chronicles/debug-ai-fast-agent-prism-open-source-library-visualize-agent-traces) — HIGH confidence (agent trace visualization)
- [The Complete Guide to AI Agent Monitoring (2025)](https://www.getmaxim.ai/articles/the-complete-guide-to-ai-agent-monitoring-2025/) — MEDIUM confidence
- [Understanding your agent's behavior in production](https://www.vellum.ai/blog/understanding-your-agents-behavior-in-production) — MEDIUM confidence
- [Mastering AI agent observability: A comprehensive guide](https://medium.com/online-inference/mastering-ai-agent-observability-a-comprehensive-guide-b142ed3604b1) — MEDIUM confidence

### Dashboard UX & Design
- [UXPin: Effective Dashboard Design Principles for 2025](https://www.uxpin.com/studio/blog/dashboard-design-principles/) — MEDIUM confidence
- [Smashing Magazine: UX Strategies for Real-Time Dashboards](https://www.smashingmagazine.com/2025/09/ux-strategies-real-time-dashboards/) — HIGH confidence (2025-specific)
- [6 UX Design Mistakes to Avoid When Designing Dashboards](https://www.linkedin.com/pulse/6-ux-design-mistakes-avoid-when-designing-dashboards-abhi-chatterjee-wwakc) — LOW confidence
- [FuseLab: UI Design for AI Agents](https://fuselabcreative.com/ui-design-for-ai-agents/) — MEDIUM confidence

### Memory Leaks & Browser Performance
- [JavaScript Memory Leaks in 2025: How to Detect, Prevent, and Fix Them](https://medium.com/@deval93/javascript-memory-leaks-in-2025-how-to-detect-prevent-and-fix-them-ade013bd8b46) — HIGH confidence
- [How to Monitor JavaScript Memory Leaks in Production](https://trackjs.com/blog/monitoring-javascript-memory/) — MEDIUM confidence
- [Grafana Community: Browser Memory Usage Increases Continuously](https://community.grafana.com/t/browser-memory-usage-increases-continuously/157031) — HIGH confidence (real-world dashboard case)
- [Chrome Memory Leak Issue with Unraid Dashboard](https://forums.unraid.net/topic/187239-chrome-memory-leak-issue-with-unraid-dashboard/) — MEDIUM confidence

### Syntax Highlighting Performance
- [High-Performance Syntax Highlighting with CSS Highlights API](https://pavi2410.com/blog/high-performance-syntax-highlighting-with-css-highlights-api/) — HIGH confidence (2025 technique)
- [JetBrains Rust Plugin: Big increase in CPU usage when typing code](https://youtrack.jetbrains.com/projects/RUST/issues/RUST-18459) — MEDIUM confidence (syntax highlighting perf issues)
- [Optimizations in Syntax Highlighting](https://code.visualstudio.com/blogs/2017/02/08/syntax-highlighting-optimizations) — MEDIUM confidence (VS Code patterns)

### FastAPI Performance & Scaling
- [10 Common FastAPI Mistakes That Hurt Performance](https://medium.com/@connect.hashblock/10-common-fastapi-mistakes-that-hurt-performance-and-how-to-fix-them-72b8553fe8e7) — MEDIUM confidence
- [Optimizing FastAPI at Scale: Lessons from OLX](https://tech.olx.com/scaling-recommendations-service-at-olx-db4548813e3a) — HIGH confidence (production case study)
- [FastAPI Background Tasks Made My Data Pipeline 3× Faster](https://medium.com/@bhagyarana80/fastapi-background-tasks-made-my-data-pipeline-3-faster-heres-how-a2713c903c23) — MEDIUM confidence
- [Managing Background Tasks in FastAPI: BackgroundTasks vs ARQ](https://davidmuraya.com/blog/fastapi-background-tasks-arq-vs-built-in/) — MEDIUM confidence

### Event Sourcing & Timeline Visualization
- [Unleashing the Power of Event Sourcing](https://medium.com/@jefmoura/unleashing-the-power-of-event-sourcing-how-to-transform-your-data-into-a-dynamic-history-tracking-c33c9d4c642f) — LOW confidence
- [Event Sourcing is like Time Traveling](https://newsletter.systemdesignclassroom.com/p/event-sourcing-is-like-time-traveling) — MEDIUM confidence
- [Event-Driven to Change-Driven: Low-cost dependency inversion](https://techcommunity.microsoft.com/blog/linuxandopensourceblog/event-driven-to-change-driven-low-cost-dependency-inversion/4478948) — MEDIUM confidence (temporal queries)

### Deployment & Production Issues
- [Server-Sent Events don't work in Next API routes #48427](https://github.com/vercel/next.js/discussions/48427) — HIGH confidence
- [Stream Functionality Issues with Next.js Deployed in a Vercel/AWS Stack](https://github.com/vercel/ai/issues/215) — HIGH confidence
- [How to Build Scalable APIs with FastAPI in 2025](https://medium.com/@geetansh2k1/how-to-build-scalable-apis-with-fastapi-in-2025-cc7ea2eccec6) — LOW confidence

---

*Pitfalls research for: Real-time A2A Orchestration Visualization Dashboard*
*Researched: 2025-01-19*
