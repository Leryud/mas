'use client'

import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { OrchestrationState, OrchestrationAction, Task, SSEEvent } from '@/types/orchestration'

// Initial state
const initialState: OrchestrationState = {
  status: 'idle',
  contextId: null,
  runId: null,
  tasks: [],
  activeTaskId: null,
  events: [],
  tokenUsage: {},
  latency: {},
  lastError: null,
}

// Reducer function
function orchestrationReducer(
  state: OrchestrationState,
  action: OrchestrationAction
): OrchestrationState {
  switch (action.type) {
    case 'SET_STATUS':
      return { ...state, status: action.payload }

    case 'SET_CONTEXT_ID':
      return { ...state, contextId: action.payload }

    case 'SET_RUN_ID':
      return { ...state, runId: action.payload }

    case 'ADD_EVENT':
      // Maintain sliding window of 1000 events (STRM-03)
      const events = [...state.events, action.payload]
      return {
        ...state,
        events: events.slice(-1000),
      }

    case 'CLEAR_EVENTS':
      return { ...state, events: [] }

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      }

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.taskId === action.payload.taskId
            ? { ...task, ...action.payload.updates }
            : task
        ),
      }

    case 'SET_ACTIVE_TASK':
      return { ...state, activeTaskId: action.payload }

    case 'INCREMENT_TOKEN_USAGE':
      const { agentName, count } = action.payload
      return {
        ...state,
        tokenUsage: {
          ...state.tokenUsage,
          [agentName]: (state.tokenUsage[agentName] || 0) + count,
        },
      }

    case 'RECORD_LATENCY':
      return {
        ...state,
        latency: {
          ...state.latency,
          [action.payload.operation]: action.payload.milliseconds,
        },
      }

    case 'SET_ERROR':
      return { ...state, lastError: action.payload }

    case 'CLEAR_ERROR':
      return { ...state, lastError: null }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

// Separate contexts for state and dispatch (Pattern 1 from RESEARCH.md)
const OrchestrationStateContext = createContext<OrchestrationState | null>(null)
const OrchestrationDispatchContext = createContext<React.Dispatch<OrchestrationAction> | null>(null)

// Provider component
export function OrchestrationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(orchestrationReducer, initialState)

  return (
    <OrchestrationStateContext.Provider value={state}>
      <OrchestrationDispatchContext.Provider value={dispatch}>
        {children}
      </OrchestrationDispatchContext.Provider>
    </OrchestrationStateContext.Provider>
  )
}

// Custom hooks for consuming contexts
export function useOrchestrationState(): OrchestrationState {
  const context = useContext(OrchestrationStateContext)
  if (!context) {
    throw new Error('useOrchestrationState must be used within OrchestrationProvider')
  }
  return context
}

export function useOrchestrationDispatch(): React.Dispatch<OrchestrationAction> {
  const context = useContext(OrchestrationDispatchContext)
  if (!context) {
    throw new Error('useOrchestrationDispatch must be used within OrchestrationProvider')
  }
  return context
}

// Combined hook (as decided in context phase)
export function useOrchestration() {
  return {
    ...useOrchestrationState(),
    dispatch: useOrchestrationDispatch(),
  }
}
