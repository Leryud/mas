// Orchestration lifecycle status
export type OrchestrationStatus = 'idle' | 'running' | 'completed' | 'error'

// Individual task in orchestration flow
export interface Task {
  taskId: string
  agentName: string
  status: 'pending' | 'streaming' | 'completed' | 'failed'
  input: string
  artifact: string | null
  timestamp: string
}

// Orchestration state shape
export interface OrchestrationState {
  // Lifecycle
  status: OrchestrationStatus
  contextId: string | null
  runId: string | null

  // Tasks
  tasks: Task[]
  activeTaskId: string | null

  // Event history (for timeline, stream, event log)
  events: SSEEvent[]

  // Metrics (for metrics dashboard)
  tokenUsage: Record<string, number>  // agentName -> token count
  latency: Record<string, number>      // operation -> milliseconds

  // Error state
  lastError: ErrorEvent | null
}

// Base SSE event shape
export interface BaseSSEEvent {
  type: string
  timestamp: string
  orchestrationId: string
}

// Specific event types (discriminated unions - Pattern 3 from RESEARCH.md)
export interface OrchestrationStartedEvent extends BaseSSEEvent {
  type: 'orchestration_started'
  payload: {
    runId: string
    agentCount: number
  }
}

export interface AgentInvokedEvent extends BaseSSEEvent {
  type: 'agent_invoked'
  payload: {
    agentName: string
    taskId: string
    input: string
  }
}

export interface TokenStreamEvent extends BaseSSEEvent {
  type: 'token_stream'
  payload: {
    agentName: string
    taskId: string
    token: string
    isComplete: boolean
  }
}

export interface TaskCompletedEvent extends BaseSSEEvent {
  type: 'task_completed'
  payload: {
    taskId: string
    artifact: string
  }
}

export interface ErrorEvent extends BaseSSEEvent {
  type: 'error'
  payload: {
    message: string
    taskId?: string
  }
}

// Add more event types as needed for Phase 2+
export interface OrchestrationFinishedEvent extends BaseSSEEvent {
  type: 'orchestration_finished'
  payload: {
    finalStatus: 'completed' | 'failed'
  }
}

// Union type for all SSE events
export type SSEEvent =
  | OrchestrationStartedEvent
  | AgentInvokedEvent
  | TokenStreamEvent
  | TaskCompletedEvent
  | ErrorEvent
  | OrchestrationFinishedEvent

// Reducer actions (type-safe, named actions per RESEARCH.md > Anti-Patterns)
export type OrchestrationAction =
  | { type: 'SET_STATUS'; payload: OrchestrationStatus }
  | { type: 'SET_CONTEXT_ID'; payload: string }
  | { type: 'SET_RUN_ID'; payload: string }
  | { type: 'ADD_EVENT'; payload: SSEEvent }
  | { type: 'CLEAR_EVENTS' }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { taskId: string; updates: Partial<Task> } }
  | { type: 'SET_ACTIVE_TASK'; payload: string | null }
  | { type: 'INCREMENT_TOKEN_USAGE'; payload: { agentName: string; count: number } }
  | { type: 'RECORD_LATENCY'; payload: { operation: string; milliseconds: number } }
  | { type: 'SET_ERROR'; payload: ErrorEvent }
  | { type: 'CLEAR_ERROR' }
  | { type: 'RESET' }
