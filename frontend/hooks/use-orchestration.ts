// Convenience re-export from context
// This keeps imports cleaner: import { useOrchestration } from '@/hooks/use-orchestration'
// instead of: import { useOrchestration } from '@/contexts/OrchestrationContext'

export { useOrchestration, useOrchestrationState, useOrchestrationDispatch } from '@/contexts/OrchestrationContext'
