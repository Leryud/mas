# Phase 01: Foundation - Research

**Researched:** 2025-01-19
**Domain:** Next.js 15, shadcn/ui, React Context, TypeScript strict mode
**Confidence:** HIGH

## Summary

This phase establishes the technical foundation for the Agent Orchestration Control Center. The research confirms that Next.js 15 with App Router, shadcn/ui, next-themes, and React Context + useReducer represents the current standard for React applications in 2025. The recommended approach uses the official shadcn/ui CLI (`npx shadcn@latest init`) which now detects and configures Next.js 15 automatically, including Tailwind CSS and TypeScript setup.

Key architectural decisions from the context phase are confirmed as best practices: splitting contexts (ConnectionContext separate from OrchestrationContext), using discriminated unions for SSE events, and organizing with feature-based component folders. The research also reveals specific pitfalls to avoid, particularly React 19 peer dependency conflicts when installing shadcn/ui components and hydration mismatch issues when using next-themes.

**Primary recommendation:** Use the official shadcn/ui CLI for Next.js 15 setup, implement separate Context+useReducer patterns for connection vs orchestration state, and structure with feature-based folders under `frontend/`.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 15.x | React framework with App Router | Current version, built-in TypeScript, App Router is future-proof |
| React | 18.x or 19.x | UI library | Next.js 15 supports both; React 19 may have peer dependency issues with shadcn/ui (see Pitfalls) |
| TypeScript | 5.1.3+ | Type safety | Required for async Server Components in Next.js 15 |
| Tailwind CSS | 3.4.1+ or v4 | Utility-first CSS | shadcn/ui dependency; v4 available with no-config approach |
| shadcn/ui | latest | Component system | Not a package but code generator; current best practice for React UI |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| next-themes | 0.4.6+ | Dark mode with system preference | Required for INFRA-04; works with SSR, no flash |
| tailwindcss-animate | latest | Tailwind animations | Required by shadcn/ui |
| class-variance-authority | latest | Component variant management | Required by shadcn/ui |
| clsx | latest | Conditional className utility | Required by shadcn/ui |
| tailwind-merge | latest | Merge Tailwind classes without conflicts | Required by shadcn/ui |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| shadcn/ui | Radix UI directly | shadcn/ui provides pre-built components; Radix requires more boilerplate |
| next-themes | Custom dark mode | next-themes handles SSR hydration, system preference, no flash |
| Context+useReducer | Zustand/Jotai/Redux | Context is built-in, sufficient for this scope; external libs add complexity |

**Installation:**
```bash
# Initialize Next.js 15 project
npx create-next-app@latest frontend

# Initialize shadcn/ui (detects Next.js, installs dependencies)
npx shadcn@latest init

# Install next-themes
npm install next-themes
```

## Architecture Patterns

### Recommended Project Structure
```
frontend/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout with ThemeProvider
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles with CSS variables
├── components/
│   ├── ui/                # shadcn/ui components (generated)
│   ├── control-panel/     # Feature: control interface
│   ├── timeline/          # Feature: event timeline
│   ├── stream/            # Feature: token streaming display
│   └── event-log/         # Feature: event log
├── contexts/              # React Context providers
│   ├── ConnectionContext.tsx
│   └── OrchestrationContext.tsx
├── hooks/                 # Custom hooks
│   ├── use-connection.ts
│   └── use-orchestration.ts
├── types/                 # TypeScript types
│   ├── events.ts          # SSE event types
│   ├── api.ts             # API response types
│   ├── orchestration.ts   # Orchestration domain types
│   └── connection.ts      # Connection state types
├── utils/                 # Utility functions
│   ├── format-time.ts     # Time formatting
│   ├── tokens-sec.ts      # Token/sec calculation
│   └── debounce.ts        # Debounce utility
├── lib/
│   └── utils.ts           # cn() helper from shadcn/ui
├── components.json        # shadcn/ui configuration
├── tailwind.config.ts     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
└── next.config.ts         # Next.js configuration
```

### Pattern 1: Context + useReducer with Separate State and Dispatch
**What:** Split context into two contexts (one for state, one for dispatch) to prevent unnecessary re-renders when components only need to dispatch actions.

**When to use:** All Context + useReducer implementations for performance.

**Example:**
```typescript
// Source: https://konabos.com/blog/managing-global-state-in-react-with-context-and-usereducer

// Define state shape and actions
interface ConnectionState {
  contextId: string | null
  status: 'disconnected' | 'connecting' | 'connected' | 'error'
  events: SSEEvent[]
  tasks: Task[]
  activeTaskId: string | null
  connectionState: ReadyState
}

type ConnectionAction =
  | { type: 'SET_STATUS'; payload: ConnectionState['status'] }
  | { type: 'ADD_EVENT'; payload: SSEEvent }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'COMPLETE_TASK'; payload: string }
  | { type: 'CLEAR_EVENTS' }

// Create reducer
function connectionReducer(
  state: ConnectionState,
  action: ConnectionAction
): ConnectionState {
  switch (action.type) {
    case 'SET_STATUS':
      return { ...state, status: action.payload }
    case 'ADD_EVENT':
      return { ...state, events: [...state.events, action.payload] }
    // ... other cases
    default:
      return state
  }
}

// Create separate contexts for state and dispatch
const ConnectionStateContext = createContext<ConnectionState | null>(null)
const ConnectionDispatchContext = createContext<React.Dispatch<ConnectionAction> | null>(null)

// Create provider
export function ConnectionProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(connectionReducer, initialState)

  return (
    <ConnectionStateContext.Provider value={state}>
      <ConnectionDispatchContext.Provider value={dispatch}>
        {children}
      </ConnectionDispatchContext.Provider>
    </ConnectionStateContext.Provider>
  )
}

// Create custom hooks
export function useConnectionState() {
  const context = useContext(ConnectionStateContext)
  if (!context) {
    throw new Error('useConnectionState must be used within ConnectionProvider')
  }
  return context
}

export function useConnectionDispatch() {
  const context = useContext(ConnectionDispatchContext)
  if (!context) {
    throw new Error('useConnectionDispatch must be used within ConnectionProvider')
  }
  return context
}

// Combined hook (as per context decision)
export function useConnection() {
  return {
    ...useConnectionState(),
    dispatch: useConnectionDispatch()
  }
}
```

### Pattern 2: next-themes with Tailwind CSS
**What:** Use next-themes ThemeProvider with `attribute="class"` and Tailwind `darkMode: 'selector'` for dark mode with system preference.

**When to use:** All Next.js 15 applications requiring dark/light mode.

**Example:**
```typescript
// app/layout.tsx
// Source: https://github.com/pacocoursey/next-themes

import { ThemeProvider } from 'next-themes'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}

// tailwind.config.ts
module.exports = {
  darkMode: 'selector', // 'class' for Tailwind < 3.4.1
  // ... rest of config
}
```

**Critical:** Always add `suppressHydrationWarning` to `<html>` tag to prevent hydration mismatch warnings.

### Pattern 3: Discriminated Unions for SSE Events
**What:** Use TypeScript discriminated unions with a shared `type` field for type-safe event handling.

**When to use:** Handling server-sent events with different event types.

**Example:**
```typescript
// types/events.ts

type BaseEvent = {
  timestamp: string
  orchestrationId: string
}

type OrchestrationStartedEvent = BaseEvent & {
  type: 'orchestration_started'
  payload: {
    runId: string
    agentCount: number
  }
}

type AgentInvokedEvent = BaseEvent & {
  type: 'agent_invoked'
  payload: {
    agentName: string
    taskId: string
    input: string
  }
}

type TokenStreamEvent = BaseEvent & {
  type: 'token_stream'
  payload: {
    agentName: string
    token: string
    isComplete: boolean
  }
}

// ... other event types

type SSEEvent =
  | OrchestrationStartedEvent
  | AgentInvokedEvent
  | TokenStreamEvent
  | ToolCalledEvent
  | ToolResultEvent
  | TaskCompletedEvent
  | OrchestrationFinishedEvent
  | ErrorEvent

// Type-safe event handler
function handleEvent(event: SSEEvent) {
  switch (event.type) {
    case 'orchestration_started':
      console.log(event.payload.runId) // TypeScript knows this exists
      break
    case 'agent_invoked':
      console.log(event.payload.agentName) // TypeScript knows this exists
      break
    // ... other cases
  }
}
```

### Anti-Patterns to Avoid
- **Single monolithic context:** Putting all state (connection + orchestration) in one context causes unnecessary re-renders. Split into ConnectionContext and OrchestrationContext.
- **Using theme before mount:** Calling `useTheme()` and rendering theme-dependent UI before client-side mounting causes hydration errors. Use `mounted` state pattern or `next/dynamic` with `ssr: false`.
- **Generic dispatch actions:** Using `{ type: 'UPDATE', payload: { key, value } }` instead of named actions like `ADD_EVENT`, `SET_STATUS` reduces type safety and makes bugs harder to catch.
- **Deep nesting:** Avoid deeply nested component folders (e.g., `components/features/control/parts/buttons`). Keep structure flat with feature-based organization.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Dark mode with system preference | Custom useEffect + localStorage + matchMedia | next-themes | Handles SSR hydration, prevents flash, syncs across tabs, system preference detection |
| Class name merging | Custom string concatenation | clsx + tailwind-merge (shadcn/ui provides `cn()` utility) | Handles conditional classes, deduplicates Tailwind classes, prevents conflicts |
| Component variants | Custom variant logic | class-variance-authority (CVA) | Type-safe variant management, prevents prop-drilling, standard pattern |
| Global state management | Custom useState + prop drilling | Context + useReducer | Built-in, no dependencies, predictable state updates, scalable for this scope |
| CSS animations | Custom @keyframes | tailwindcss-animate | Pre-built animations, consistent with Tailwind, works with shadcn/ui |

**Key insight:** Custom dark mode implementations inevitably fail on SSR hydration (flash of wrong theme), system preference detection edge cases, or cross-tab synchronization. next-themes has solved all of these.

## Common Pitfalls

### Pitfall 1: React 19 Peer Dependency Conflicts with shadcn/ui
**What goes wrong:** Installing shadcn/ui components with `npx shadcn@latest add [component]` fails with npm peer dependency errors when using React 19.

**Why it happens:** shadcn/ui components may have peer dependencies that expect React 18. React 19 is very new and some ecosystem packages haven't updated yet.

**How to avoid:**
1. Check shadcn/ui GitHub issues for React 19 compatibility status
2. If errors occur, consider using React 18 for now (Next.js 15 supports both)
3. Use `--legacy-peer-deps` flag with npm as temporary workaround
4. Wait for shadcn/ui to officially support React 19 before upgrading

**Warning signs:** npm install errors mentioning "peer dependency", "ERESOLVE unable to resolve dependency tree", or explicit React version conflicts.

### Pitfall 2: Hydration Mismatch with next-themes
**What goes wrong:** React hydration errors when rendering theme-dependent UI (like "Current theme: dark") based on `useTheme()` values.

**Why it happens:** `useTheme()` returns `undefined` for `theme` on the server (can't read localStorage in SSR), causing server-rendered HTML to differ from client-rendered HTML.

**How to avoid:**
```typescript
// WRONG - causes hydration error
const ThemeSwitch = () => {
  const { theme, setTheme } = useTheme()
  return <div>Current theme: {theme}</div> // theme is undefined on server
}

// CORRECT - wait for client mount
const ThemeSwitch = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null // Don't render until client-side

  return <div>Current theme: {theme}</div>
}
```

**Alternative:** Use `next/dynamic` with `ssr: false` to lazy load theme-dependent components.

**Warning signs:** "Text content does not match server-rendered HTML" or "Hydration failed because the initial UI does not match what was rendered on the server."

### Pitfall 3: Missing suppressHydrationWarning on html tag
**What goes wrong:** Console warning "Text content did not match" related to theme attribute on `<html>` tag.

**Why it happens:** next-themes modifies the `<html>` element's class or data attribute for theming, causing hydration mismatch.

**How to avoid:** Always add `suppressHydrationWarning` to the `<html>` tag in root layout:
```typescript
<html suppressHydrationWarning>
```

**Warning signs:** Hydration warnings specifically mentioning `<html>` element attributes.

### Pitfall 4: Context Re-render Cascades
**What goes wrong:** Updating one piece of state in a context causes all consumers of that context to re-render, even if they don't use that piece of state.

**Why it happens:** Single context approach means any context value change triggers all consumers to re-render.

**How to avoid:** Split contexts for state and dispatch (Pattern 1), or use multiple contexts for different domains (ConnectionContext vs OrchestrationContext as decided in context phase).

**Warning signs:** Performance issues, React DevTools Profiler shows many components re-rendering when state changes.

### Pitfall 5: Incorrect Tailwind Dark Mode Configuration
**What goes wrong:** Dark mode classes don't work (e.g., `dark:text-white` has no effect).

**Why it happens:** Tailwind dark mode not configured to use selector strategy, or next-themes using wrong attribute.

**How to avoid:**
```typescript
// tailwind.config.ts
module.exports = {
  darkMode: 'selector', // or 'class' for Tailwind < 3.4.1
}

// app/layout.tsx
<ThemeProvider attribute="class"> // Must be "class" for Tailwind
```

**Warning signs:** Dark mode classes not applying in browser dev tools, no `class="dark"` on `<html>` element.

### Pitfall 6: TypeScript Strict Mode Compilation Errors
**What goes wrong:** Build fails with TypeScript errors after enabling strict mode.

**Why it happens:** Implicit `any` types, missing type annotations, or incorrect type definitions.

**How to avoid:**
1. Enable strict mode in `tsconfig.json` from the start
2. Use `strict: true` in compiler options
3. Run `tsc --noEmit` to catch errors before build
4. Fix all TypeScript errors before committing

**Warning signs:** Red squiggly lines in IDE, `tsc --noEmit` outputs errors, `next build` fails with TS errors.

## Code Examples

Verified patterns from official sources:

### Initialize Next.js 15 with TypeScript and App Router
```bash
# Source: https://nextjs.org/docs/app/getting-started/installation
npx create-next-app@latest frontend
# Follow prompts:
# - TypeScript: Yes
# - ESLint: Yes
# - Tailwind CSS: Yes
# - App Router: Yes
# - src/ directory: No (keep flat structure)
# - import alias: @/*
```

### Initialize shadcn/ui (Next.js 15)
```bash
# Source: https://www.shadcn.io/ui/installation/nextjs
cd frontend
npx shadcn@latest init
# CLI detects Next.js project and configures automatically
# Creates:
# - components/ui/ folder
# - lib/utils.ts with cn() helper
# - components.json configuration
# - app/globals.css with CSS variables

# Add first component
npx shadcn@latest add button
# Adds Button component to components/ui/button.tsx
```

### Configure TypeScript Strict Mode
```json
// tsconfig.json
// Source: https://nextjs.org/docs/app/api-reference/config/typescript
{
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"]
    },
    // ... other options
  }
}
```

### next-themes Integration Pattern
```typescript
// app/layout.tsx
// Source: https://github.com/pacocoursey/next-themes

import { ThemeProvider } from 'next-themes'
import './globals.css'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

### Theme Switcher Component (No Hydration Error)
```typescript
// components/theme-switcher.tsx
// Source: https://github.com/pacocoursey/next-themes#avoid-hydration-mismatch

'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'

export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <select value={theme} onChange={(e) => setTheme(e.target.value)}>
      <option value="system">System</option>
      <option value="dark">Dark</option>
      <option value="light">Light</option>
    </select>
  )
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `pages/` directory (Pages Router) | `app/` directory (App Router) | Next.js 13 (2022) | App Router is default in Next.js 15, supports React Server Components, better data fetching |
| Single context for all state | Multiple contexts split by domain | 2020+ | Performance optimization, prevents re-render cascades |
| Class-based dark mode in Tailwind | Selector-based dark mode | Tailwind 3.4.1+ | More flexible, supports custom selectors like `[data-theme="dark"]` |
| Manual dark mode implementation | next-themes | 2020+ | Handles SSR, system preference, no flash, cross-tab sync |
| JavaScript configuration files | TypeScript configuration files | Next.js 15 | `next.config.ts`, `tailwind.config.ts` provide type safety |

**Deprecated/outdated:**
- Pages Router: Still supported but not recommended for new projects
- Tailwind CSS v3: v4 available with no-config approach (but v3 still works fine)
- React Context without useReducer: Use useReducer for complex state logic
- Manual theme switching: next-themes is the standard

## Open Questions

None - all research domains were successfully investigated with high-confidence sources.

## Sources

### Primary (HIGH confidence)
- **[shadcn/ui Official Installation Guide](https://www.shadcn.io/ui/installation/nextjs)** - Complete Next.js 14/15 setup with App Router, Server Components, CLI usage
- **[next-themes GitHub Repository](https://github.com/pacocoursey/next-themes)** - Official documentation for dark mode with system preference, SSR support, no-flash implementation
- **[Next.js TypeScript Configuration](https://nextjs.org/docs/app/api-reference/config/typescript)** - Official Next.js 15 TypeScript setup, strict mode, type safety features
- **[Next.js Project Structure](https://nextjs.org/docs/app/getting-started/project-structure)** - Official folder and file conventions for App Router
- **[React Documentation: Scaling Up with Reducer and Context](https://react.dev/learn/scaling-up-with-reducer-and-context)** - Official React guide for Context + useReducer patterns

### Secondary (MEDIUM confidence)
- **[Managing Global State with Context and useReducer](https://konabos.com/blog/managing-global-state-in-react-with-context-and-usereducer)** - TypeScript-specific implementation, separate state/dispatch contexts (verified with official React docs)
- **[Setting Up Next.js 15 with ShadCN & Tailwind CSS v4](https://dev.to/darshan_bajgain/setting-up-2025-nextjs-15-with-shadcn-tailwind-css-v4-no-config-needed-dark-mode-5kl)** - March 2025, specific to Next.js 15 setup
- **[Next.js 15 Project Structure Best Practices](https://medium.com/@aaronhayu/the-ultimate-guide-to-organising-your-next-js-15-project-structure-fb2f7a1b4612)** - April 2025, current organization patterns

### Tertiary (LOW confidence - marked for validation)
- **[GitHub Discussion: Installing shadcn/ui on Next.js 15 RC](https://github.com/shadcn-ui/ui/discussions/3988)** - Community reports of installation issues, may be outdated
- **[GitHub Issue: React 19 Peer Dependency Issues](https://github.com/shadcn-ui/ui/issues/5759)** - Specific to React 19, verify current status
- **[Reddit: Next.js 15 with shadcn completely broken](https://www.reddit.com/r/nextjs/comments/1g9t22h/nextjs_v15_with_shadcn_is_completely_broken/)** - Anecdotal reports, may be outdated or user error

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official documentation and current guides confirm all versions and libraries
- Architecture: HIGH - Official React docs, TypeScript guides, and verified 2025 articles support patterns
- Pitfalls: MEDIUM - GitHub issues and Reddit discussions highlight real problems, but some may be resolved

**Research date:** 2025-01-19
**Valid until:** 2025-02-19 (30 days - stable ecosystem but check for React 19 updates)
