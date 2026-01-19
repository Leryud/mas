# Architecture Research

**Domain:** A2A Orchestration Dashboard - Real-time Agent-to-Agent Visualization
**Researched:** 2025-01-19
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌───────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                            │
│                    (Next.js 15 + React 19)                       │
├───────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌───────────│
│  │   Control   │  │  Timeline   │  │   Stream    │  │   Event   │
│  │    Panel    │  │   Viewer    │  │    Pane     │  │    Log    │
│  │(goal input)│  │(Planner→    │  │(token stream│  │(filtered │
│  │             │  │Executor)    │  │syntax high) │  │list)      │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └────┬──────┘
│         │                │                │              │        │
│         └────────────────┴────────────────┴──────────────┘        │
│                            │ ↓                                    │
│                   ┌──────────────────────┐                        │
│                   │  Dashboard Context   │                        │
│                   │  (Reducer + Context) │                        │
│                   │  - Event Store       │                        │
│                   │  - Connection State  │                        │
│                   │  - Orchestration State│                       │
│                   └──────────┬───────────┘                        │
├──────────────────────────────┼─────────────────────────────────────┤
│                    SSE Hook (useEventSource)                      │
│                              ↓                                    │
├───────────────────────────────────────────────────────────────────┤
│                      Backend Layer (External)                     │
│                   FastAPI at localhost:8000                       │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │ POST /api/orchestrate  │  GET /api/events (SSE)             │ │
│  └──────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Control Panel** | Goal input, orchestration start/stop, connection status | shadcn/ui Input, Button, Badge components |
| **Timeline Viewer** | Visual agent flow (Planner → Executor → nested), parallel execution | Custom component using shadcn/ui Card, Badge, ScrollArea |
| **Stream Pane** | Live token streaming with markdown syntax highlighting | Custom component with react-markdown or similar |
| **Event Log** | Filterable event list, JSON export | shadcn/ui Table, Drawer, Select filters |
| **Dashboard Context** | Central state management, event aggregation, SSE connection | React Context + useReducer pattern |
| **SSE Hook** | EventSource lifecycle, reconnection, event parsing | Custom hook (useEventSource) |

## Recommended Project Structure

```
frontend/
├── app/                          # Next.js 15 App Router
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Dashboard page (main entry)
│   └── globals.css              # Tailwind + shadcn styles
├── components/
│   ├── dashboard/               # Dashboard-specific components
│   │   ├── ControlPanel.tsx     # Goal input, start/stop controls
│   │   ├── TimelineViewer.tsx   # Agent flow visualization
│   │   ├── StreamPane.tsx       # Token streaming with syntax highlighting
│   │   ├── EventLog.tsx         # Filterable event list
│   │   └── StatusIndicator.tsx  # SSE connection, orchestration state
│   ├── ui/                      # shadcn/ui components (CLI-generated)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── badge.tsx
│   │   ├── scroll-area.tsx
│   │   ├── drawer.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   └── providers/
│       └── DashboardProvider.tsx # Context + Reducer setup
├── lib/
│   ├── hooks/                   # Custom React hooks
│   │   ├── useEventSource.ts    # SSE connection management
│   │   └── useDashboard.ts      # Dashboard context consumption
│   ├── context/
│   │   └── DashboardContext.tsx # Context definitions, reducer, actions
│   ├── types/
│   │   └── events.ts            # TypeScript types for SSE events
│   └── utils/
│       ├── syntax-highlight.ts  # Token streaming formatting
│       └── export.ts            # JSON/CSV export utilities
├── styles/
│   └── markdown.css             # Custom markdown styles for streaming
└── public/
    └── fonts/                   # Custom fonts if needed
```

### Structure Rationale

- **app/**: Next.js 15 App Router convention; layout.tsx wraps app with providers
- **components/dashboard/**: Domain-specific components separate from generic UI
- **components/ui/**: shadcn/ui CLI generates here; keeps copy-paste components isolated
- **lib/hooks/**: Custom hooks for reusable logic (SSE, context consumption)
- **lib/context/**: Central state management; reducer + context pattern from React docs
- **lib/types/**: Strong typing for SSE events prevents runtime errors
- **lib/utils/**: Pure functions; syntax highlighting, export formatting

## Architectural Patterns

### Pattern 1: Reducer + Context for State Management

**What:** Combine React's useReducer hook with Context to manage complex dashboard state without external libraries.

**When to use:**
- Multiple components need to read/update the same state
- State updates follow predictable patterns (event-based)
- Want to avoid prop drilling through component tree

**Trade-offs:**
- Pros: No external dependencies, React-native, scalable to dozens of components
- Cons: More boilerplate than Zustand/Redux, requires manual optimization

**Example:**
```typescript
// lib/context/DashboardContext.tsx
import { createContext, useContext, useReducer, ReactNode } from 'react';

type State = {
  events: Event[];
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  orchestrationState: 'idle' | 'running' | 'completed' | 'failed';
  filters: EventFilters;
};

type Action =
  | { type: 'EVENT_RECEIVED'; payload: Event }
  | { type: 'CONNECTION_STATUS_CHANGED'; payload: State['connectionStatus'] }
  | { type: 'ORCHESTRATION_STATE_CHANGED'; payload: State['orchestrationState'] }
  | { type: 'FILTERS_CHANGED'; payload: EventFilters };

const initialState: State = {
  events: [],
  connectionStatus: 'disconnected',
  orchestrationState: 'idle',
  filters: { agentType: 'all', eventType: 'all' },
};

function dashboardReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'EVENT_RECEIVED':
      return {
        ...state,
        events: [...state.events, action.payload],
      };
    case 'CONNECTION_STATUS_CHANGED':
      return { ...state, connectionStatus: action.payload };
    case 'ORCHESTRATION_STATE_CHANGED':
      return { ...state, orchestrationState: action.payload };
    case 'FILTERS_CHANGED':
      return { ...state, filters: action.payload };
    default:
      return state;
  }
}

const DashboardStateContext = createContext<State | null>(null);
const DashboardDispatchContext = createContext<React.Dispatch<Action> | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  return (
    <DashboardStateContext value={state}>
      <DashboardDispatchContext value={dispatch}>
        {children}
      </DashboardDispatchContext>
    </DashboardStateContext>
  );
}

export function useDashboardState() {
  const context = useContext(DashboardStateContext);
  if (!context) throw new Error('useDashboardState must be used within DashboardProvider');
  return context;
}

export function useDashboardDispatch() {
  const context = useContext(DashboardDispatchContext);
  if (!context) throw new Error('useDashboardDispatch must be used within DashboardProvider');
  return context;
}
```

### Pattern 2: Custom SSE Hook with Reconnection

**What:** Encapsulate EventSource lifecycle, automatic reconnection, and event parsing in a reusable hook.

**When to use:**
- Long-lived SSE connections
- Need graceful reconnection on disconnect
- Multiple components might consume the same stream

**Trade-offs:**
- Pros: Reusable, testable, handles edge cases (reconnect backoff, cleanup)
- Cons: Adds abstraction layer; debugging requires understanding hook internals

**Example:**
```typescript
// lib/hooks/useEventSource.ts
import { useEffect, useState, useRef, useCallback } from 'react';

interface UseEventSourceOptions {
  url: string;
  reconnectInterval?: number; // ms
  maxReconnectAttempts?: number;
}

export function useEventSource<T = unknown>({
  url,
  reconnectInterval = 3000,
  maxReconnectAttempts = 5,
}: UseEventSourceOptions) {
  const [data, setData] = useState<T | null>(null);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setStatus('connecting');
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setStatus('connected');
      reconnectAttemptsRef.current = 0;
    };

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as T;
        setData(parsed);
      } catch (error) {
        console.error('Failed to parse SSE data:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      setStatus('disconnected');

      if (reconnectAttemptsRef.current < maxReconnectAttempts) {
        reconnectTimeoutRef.current = setTimeout(() => {
          reconnectAttemptsRef.current += 1;
          connect();
        }, reconnectInterval);
      } else {
        eventSource.close();
      }
    };
  }, [url, reconnectInterval, maxReconnectAttempts]);

  useEffect(() => {
    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect]);

  return { data, status };
}
```

### Pattern 3: Component Composition with shadcn/ui

**What:** Build complex dashboard components by composing shadcn/ui primitives (Card, Badge, ScrollArea, etc.).

**When to use:**
- Need consistent design system
- Want responsive, accessible components
- Avoid building custom UI from scratch

**Trade-offs:**
- Pros: Pre-built accessibility, responsive design, dark mode support
- Cons: Learning curve for shadcn patterns, some customization limitations

**Example:**
```typescript
// components/dashboard/TimelineViewer.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useDashboardState } from '@/lib/hooks/useDashboard';

export function TimelineViewer() {
  const { events } = useDashboardState();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Agent Flow Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[600px]">
          {events.map((event) => (
            <div key={event.id} className="flex items-center gap-2 mb-2">
              <Badge variant={event.agentType === 'planner' ? 'default' : 'secondary'}>
                {event.agentType}
              </Badge>
              <span>{event.message}</span>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
```

## Data Flow

### Request Flow (Orchestration Start)

```
[User enters goal in ControlPanel]
    ↓
[onClick → dispatch START_ORCHESTRATION action]
    ↓
[fetch POST to /api/orchestrate with goal]
    ↓
[Backend returns orchestration ID]
    ↓
[dispatch ORCHESTRATION_STARTED action with ID]
    ↓
[SSE connection opens to /api/events?id={id}]
    ↓
[Events stream in → EVENT_RECEIVED actions]
    ↓
[All subscribed components re-render with new data]
```

### State Management Flow

```
[DashboardProvider] (root)
    ↓ (provides)
[DashboardStateContext + DashboardDispatchContext]
    ↓ (consumed by)
[useDashboardState()] → [useDashboardDispatch()]
    ↓ (used in)
[ControlPanel, TimelineViewer, StreamPane, EventLog]
    ↓ (dispatch actions)
[dashboardReducer] → [new state]
    ↓ (Context updates)
[All consumers re-render automatically]
```

### Key Data Flows

1. **SSE Event Ingestion:** EventSource receives JSON → parse → dispatch EVENT_RECEIVED → reducer appends to events array → components re-render
2. **Filter Interaction:** User changes filter in EventLog → dispatch FILTERS_CHANGED → reducer updates filter state → filtered events recalculated
3. **Token Streaming:** SSE sends partial token chunks → StreamPane receives via context → append to current message → markdown rendering updates incrementally
4. **Connection Status:** EventSource onopen/onerror → dispatch CONNECTION_STATUS_CHANGED → StatusIndicator shows connected/disconnected badge

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| **0-1K events/session** | Single React Context, in-memory event array, no pagination needed |
| **1K-10K events/session** | Add event pagination in EventLog, virtual scrolling (react-virtual), consider event windowing (keep last N events) |
| **10K+ events/session** | Implement event persistence (IndexedDB), consider moving to Zustand for better performance, add event aggregation/grouping |

### Scaling Priorities

1. **First bottleneck:** In-memory event array grows unbounded → Fix: Implement event windowing (keep last 1000 events) + pagination
2. **Second bottleneck:** Too many re-renders on every event → Fix: Use React.memo for TimelineViewer, EventLog items; consider splitting contexts (connection state vs event data)

## Anti-Patterns

### Anti-Pattern 1: Prop Drilling SSE Data

**What people do:** Pass SSE connection and event data through props to every component.

```
// Bad: Prop drilling
<Dashboard sseConnection={sse} events={events}>
  <ControlPanel sseConnection={sse} events={events} />
  <TimelineViewer events={events} />
  <StreamPane events={events} />
</Dashboard>
```

**Why it's wrong:** Defeats the purpose of React Context; props become unwieldy; hard to add new consumers.

**Do this instead:** Use DashboardContext; components consume via useDashboardState().

### Anti-Pattern 2: Tight Coupling to SSE URL

**What people do:** Hardcode SSE URL in components.

```typescript
// Bad: Hardcoded URL
const eventSource = new EventSource('http://localhost:8000/api/events');
```

**Why it's wrong:** Cannot change URL per environment; difficult to test; breaks in production.

**Do this instead:** Use environment variables and inject via props/config.

```typescript
// Good: Configurable
const SSE_URL = process.env.NEXT_PUBLIC_SSE_URL || 'http://localhost:8000/api/events';
```

### Anti-Pattern 3: Giant Reducer with Everything

**What people do:** Put all dashboard state (events, filters, UI state, connection) in one reducer.

**Why it's wrong:** Every action causes all components to re-render; impossible to optimize; hard to understand.

**Do this instead:** Split concerns: ConnectionContext (SSE status), EventContext (event data), FilterContext (UI state). Or use React.memo to prevent unnecessary re-renders.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **FastAPI Backend** | SSE via EventSource, REST via fetch | SSE endpoint: GET /api/events; Orchestration: POST /api/orchestrate |
| **MCP Server** | Indirect (backend handles tool calls) | Frontend visualizes tool events from SSE stream |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| **DashboardContext ↔ Components** | Context API (read) + dispatch (write) | Components never mutate state directly; always dispatch actions |
| **SSE Hook ↔ DashboardContext** | Hook dispatches actions on events | useEventSource calls dispatch(EVENT_RECEIVED) on each message |
| **Components ↔ shadcn/ui** | Composition | Dashboard components wrap shadcn/ui primitives (Card, Badge, etc.) |

## SSE Event Handling Pattern

### Event Schema (Expected from FastAPI)

```typescript
// lib/types/events.ts
export type AgentType = 'planner' | 'executor' | 'tool' | 'nested';
export type EventType = 'status' | 'token' | 'tool_call' | 'error' | 'complete';

export interface AgentEvent {
  id: string;
  timestamp: string;
  agentType: AgentType;
  eventType: EventType;
  orchestrationId: string;
  data: {
    message?: string;
    tokens?: string;
    toolName?: string;
    toolInput?: unknown;
    toolOutput?: unknown;
    error?: string;
    metadata?: Record<string, unknown>;
  };
}
```

### SSE Message Flow

```
FastAPI sends: "data: {\"id\":\"evt_1\",\"agentType\":\"planner\",\"eventType\":\"status\",...}\n\n"
    ↓
EventSource.onmessage triggers
    ↓
JSON.parse(event.data)
    ↓
dispatch({ type: 'EVENT_RECEIVED', payload: parsedEvent })
    ↓
Reducer appends to state.events
    ↓
TimelineViewer, StreamPane, EventLog re-render with new event
```

## Build Order (Dependencies)

1. **Phase 1: Foundation**
   - Setup Next.js 15 + shadcn/ui
   - Create DashboardContext with reducer
   - Implement useEventSource hook
   - Build basic layout (ControlPanel, TimelineViewer, StreamPane, EventLog as placeholders)

2. **Phase 2: SSE Integration**
   - Connect useEventSource to DashboardContext
   - Implement EventSource lifecycle (connect, disconnect, reconnect)
   - Add StatusIndicator for connection state
   - Test with mock SSE server

3. **Phase 3: Core Features**
   - ControlPanel: goal input, POST to /api/orchestrate
   - TimelineViewer: render agent flow from events
   - StreamPane: token streaming with markdown rendering
   - EventLog: basic list with filtering

4. **Phase 4: Polish**
   - Add syntax highlighting for tokens
   - Implement JSON export
   - Responsive layout adjustments
   - Error handling with toasts

## Sources

### Next.js & React Architecture
- [Next.js Route Handlers - Official Docs](https://nextjs.org/docs/app/building-your-application/routing/route-handlers) (HIGH confidence) - Streaming, Route Handler conventions
- [Scaling Up with Reducer and Context - React Docs](https://react.dev/learn/scaling-up-with-reducer-and-context) (HIGH confidence) - Context + Reducer pattern
- [shadcn/ui Components - Official Docs](https://ui.shadcn.com/docs/components) (HIGH confidence) - Component library patterns

### SSE Implementation Patterns
- [How to Implement SSE in React - OneUptime Blog](https://oneuptime.com/blog/post/2026-01-15-server-sent-events-sse-react/view) (Jan 2026) - Comprehensive SSE patterns including reconnection
- [Implementing React SSE - Medium](https://medium.com/@dlrnjstjs/implementing-react-sse-server-sent-events-real-time-notification-system-a999bb983d1b) - hooks/useSSE.js implementation
- [Using Fetch Event Source - LogRocket](https://blog.logrocket.com/using-fetch-event-source-server-sent-events-react/) (Dec 2021) - EventSource patterns
- [React Query and Server Side Events - FragmentedThought](https://fragmentedthought.com/blog/2025/react-query-caching-with-server-side-events) (May 2025) - SSE with state management

### Real-Time Dashboard Architecture
- [How to Build an Interactive Real-Time Dashboard - Medium](https://medium.com/@gideont/how-to-build-an-interactive-real-time-dashboard-0a12eea9f210) - System architecture, data flow stages
- [Reliably Syncing Database and Frontend State - Ably Blog](https://ably.com/blog/database-sync-competitor-analysis) (May 2024) - State synchronization patterns
- [Real-Time Software Architecture - vFunction](https://vfunction.com/blog/real-time-software-architecture) (Jun 2025) - Event streaming platforms, reactive programming
- [React State Management in 2025 - Developer Way](https://www.developerway.com/posts/react-state-management-2025) (Sep 2025) - Modern React state approaches

### Agent Orchestration & Visualization
- [Agent2Agent (A2A) Protocol - Google Developers](https://developers.google.com/agent2agent) (Apr 2025) - A2A protocol foundation
- [Agent Orchestration with A2A - IBM Developer](https://developer.ibm.com/articles/agent-orchestration-a2a/) (Nov 2025) - IBM watsonx patterns
- [Agentic AI Framework - Apache Kafka Blog](https://kafka.apache.org/blog/agentic-ai-framework) (May 2025) - Kafka + MCP + A2A architecture

---
*Architecture research for: A2A Orchestration Dashboard*
*Researched: 2025-01-19*
