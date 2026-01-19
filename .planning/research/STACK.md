# Technology Stack

**Project:** A2A Orchestration Dashboard
**Researched:** 2026-01-19
**Confidence:** HIGH

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Next.js | 15.x | React framework with App Router | Industry standard for React dashboards in 2025; Turbopack stable for faster builds; native SSE support via Route Handlers; excellent RSC integration for dashboard layouts |
| React | 19.x | UI library | Latest version with improved Server Components support; better concurrent rendering for real-time updates |
| TypeScript | 5.7+ | Type safety | Strict mode required; prevents runtime errors in SSE handlers and state management |

### UI Components

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| shadcn/ui | latest | Component library | Not a package - copy-paste components; full ownership; integrates with Tailwind; 104+ components including Button, Card, Dialog, Scroll Area, Separator, Skeleton, Table, Tabs, Toast |
| Tailwind CSS | 4.x | Styling | Inline theming approach in v4 eliminates config complexity; native dark mode with next-themes; perfect for rapid dashboard development |
| lucide-react | 0.562.0+ | Icon library | Tree-shakable; inline SVG rendering; 1.8M+ projects; actively maintained (last release Dec 2025); shadcn/ui standard |

### Real-Time Communication

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| EventSource API | Native | SSE connection | Browser native; no library needed for unidirectional server→client streams; automatic reconnection; lower overhead than WebSockets; perfect for dashboard event streaming |
| (Alternative) | - | react-use-websocket | Use ONLY if bidirectional communication needed; not needed for this dashboard as SSE is sufficient |

### Code Display

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| react-syntax-highlighter | 15.x | Token streaming display | Most popular React syntax highlighter; uses lowlight/refractor AST for VDOM updates; supports Prism (better for JSX) and Highlight.js themes; inline styles avoid CSS conflicts |

### Performance

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| @tanstack/react-virtual | 3.13.x | List virtualization | Headless UI for 60FPS rendering; 894M npm downloads; framework-agnostic; perfect for event log with 100k+ entries; vertical/horizontal/grid support |

### State Management

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React Context API | Native | Global state | Built-in; no external dependencies; sufficient for dashboard state (SSE connection status, filters, theme) |
| React hooks | Native | Local state | useState/useReducer for component-level state; useImmer for complex nested updates (optional) |
| (DO NOT USE) | - | Redux/Zustand/Jotai | External state management adds unnecessary complexity; Context + hooks is sufficient for this scope |

### Utilities

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| date-fns | 4.x | Date formatting | Modular; tree-shakable; "Lodash of date handling"; format, addDays, subDays for timestamps |
| next-themes | 0.4.x | Theme management | Perfect Next.js dark mode implementation; system preference detection; syncs across tabs; handles hydration with suppressHydrationWarning for Next.js 15 |

## Installation

```bash
# Core
npm install next@15 react@19 react-dom@19 typescript@5.7

# UI & Styling
npm install tailwindcss@4 next-themes@0.4 lucide-react@0.562.0

# shadcn/ui (CLI - copies components into project)
npx shadcn@latest add button card dialog scroll-area separator skeleton table tabs toast

# Real-Time & Code Display
npm install react-syntax-highlighter@15

# Performance
npm install @tanstack/react-virtual@3.13

# Utilities
npm install date-fns@4

# Dev dependencies
npm install -D @types/react@19 @types/node @types/react-syntax-highlighter
```

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| SSE implementation | EventSource (native) | react-use-websocket | WebSockets are bidirectional (overkill for unidirectional streaming); higher overhead; more complex reconnection logic |
| Syntax highlighting | react-syntax-highlighter | starry-night | Less mature React ecosystem; react-syntax-highlighter has better Prism/Highlight.js theme support |
| Virtualization | @tanstack/react-virtual | react-virtuoso | TanStack has cleaner API; headless (more control); lighter bundle (10-15kb); better TypeScript support |
| Date handling | date-fns | dayjs | date-fns is more modular (tree-shakeable); larger ecosystem; better TypeScript support |
| State management | React Context + hooks | Zustand/Jotai/Redux | External libraries unnecessary for this scope; Context is sufficient and built-in; reduces bundle size |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Redux/Zustand/Jotai | External state management adds complexity for this dashboard scope; Context API sufficient | React Context + hooks + useReducer for complex logic |
| WebSockets (socket.io, react-use-websocket) | Bidirectional protocol overkill for server→client streaming; higher TCP overhead; more complex reconnection | EventSource (SSE) - native, automatic reconnection, lower overhead |
| react-virtualized | Deprecated in favor of react-window and TanStack Virtual; unmaintained | @tanstack/react-virtual - actively maintained, better API |
| Moment.js | Massive bundle (67kb); deprecated; mutable API | date-fns - modular, tree-shakable, immutable |
| Styled-components | Runtime CSS-in-JS; slower than Tailwind; conflicts with shadcn/ui | Tailwind CSS 4.x - compile-time CSS; shadcn/ui standard |
| External SSE libraries (@microsoft/fetch-event-source, eventsource-client) | Unnecessary wrapper around EventSource; native API sufficient for basic SSE | EventSource (native browser API) - unless you need POST requests or custom headers (rare) |

## Stack Patterns by Variant

**If building for production deployment:**
- Use Next.js 15 with `--turbopack` flag for development (stable in 15.x)
- Configure ISR (Incremental Static Regeneration) for dashboard layout shell
- Use SSE Route Handlers for real-time data streams
- Implement proper error boundaries around SSE components

**If optimizing for bundle size:**
- Use `react-syntax-highlighter/dist/esm/prism-async-light` import for code highlighting
- Lazy load heavy components with `next/dynamic`
- Use `PrismAsyncLight` to defer syntax highlighter loading
- Virtualize any list with 100+ items using `@tanstack/react-virtual`

**If TypeScript strict mode causing issues:**
- Enable `noUncheckedIndexedAccess` for safer array access
- Use `suppressHydrationWarning` on `<html>` tag for next-themes in Next.js 15
- Leverage `useRef` for EventSource to avoid re-renders
- Use type guards for SSE message parsing

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| next@15 | react@19 | Next.js 15 requires React 19 for App Router RSC features |
| next-themes@0.4 | next@15 | Requires `suppressHydrationWarning` on html element for hydration mismatch |
| @tanstack/react-virtual@3.13 | react@19 | Compatible with React 19 concurrent features |
| react-syntax-highlighter@15 | react@19 | Use Prism for JSX highlighting; ` PrismAsync` for code splitting |
| shadcn/ui | tailwind@4.x | Tailwind v4 inline theming eliminates need for tailwind.config.ts |
| lucide-react@0.562 | next@15 | Tree-shakeable; no CSS imports needed |

## shadcn/ui Components to Use

For this dashboard, add these components via `npx shadcn@latest add [component]`:

**Core Layout:**
- `card` - Dashboard widgets and containers
- `separator` - Visual dividers in timeline and event log
- `scroll-area` - Custom scrollbars for event panels

**Navigation & Controls:**
- `button` - Primary actions and controls
- `tabs` - Switching between agent flows
- `dialog` - Modal for detailed event inspection
- `dropdown-menu` - Filter controls

**Feedback:**
- `toast` - SSE connection status notifications
- `skeleton` - Loading states during SSE initialization
- `badge` - Status indicators (active/complete/error)

**Data Display:**
- `table` - Event log with filtering
- `tooltip` - Hover details on timeline events

**Theme:**
- Use `next-themes` with shadcn's built-in dark mode support
- Wrap app with `ThemeProvider` from next-themes
- Add `suppressHydrationWarning` to `<html>` tag

## Sources

- [Next.js 15 App Router Best Practices 2025](https://www.startupbricks.in/blog/nextjs-app-router-best-practices-2025) - HIGH confidence (official patterns)
- [Real-Time Notifications with SSE in Next.js 15](https://www.pedroalonso.net/blog/sse-nextjs-real-time-notifications/) - HIGH confidence (specific to Next.js 15)
- [shadcn/ui Components Documentation](https://ui.shadcn.com/docs/components) - HIGH confidence (official docs)
- [TanStack Virtual Documentation](https://tanstack.com/virtual/latest) - HIGH confidence (official docs)
- [React Syntax Highlighter Documentation](https://react-syntax-highlighter.github.io/react-syntax-highlighter/) - HIGH confidence (official docs)
- [Server-Sent Events vs WebSockets 2025](https://dev.to/haraf/server-sent-events-sse-vs-websockets-vs-long-polling-whats-best-in-2025-5ep8) - HIGH confidence (recent comparison)
- [date-fns Tutorial 2025](https://juejin.cn/post/7510611302324371483) - MEDIUM confidence (community guide)
- [next-themes GitHub Repository](https://github.com/pacocoursey/next-themes) - HIGH confidence (official repo)
- [Next.js 15 with next-themes Guide](https://dev.to/darshan_bajgain/setting-up-2025-nextjs-15-with-shadcn-tailwind-css-v4-no-config-needed-dark-mode-5kl) - MEDIUM confidence (community tutorial)
- [React State Management in 2025](https://www.developerway.com/posts/react-state-management-2025) - HIGH confidence (authoritative analysis)
- [lucide-react on npm](https://www.npmjs.com/package/lucide-react) - HIGH confidence (official package page)

---
*Stack research for: A2A Orchestration Dashboard*
*Researched: 2026-01-19*
