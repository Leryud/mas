'use client'

import { useOrchestration } from '@/hooks/use-orchestration'

export default function TestOrchestration() {
  const { status, contextId, tasks, dispatch } = useOrchestration()

  const handleTestAction = () => {
    dispatch({ type: 'SET_STATUS', payload: 'running' })
    dispatch({ type: 'SET_CONTEXT_ID', payload: 'test-context-123' })
  }

  const handleReset = () => {
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Orchestration Context Test</h1>

      <div className="space-y-2 mb-4">
        <p>Status: {status}</p>
        <p>Context ID: {contextId || 'None'}</p>
        <p>Tasks: {tasks.length}</p>
      </div>

      <div className="space-x-2">
        <button
          onClick={handleTestAction}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Set Running
        </button>

        <button
          onClick={handleReset}
          className="px-4 py-2 bg-gray-500 text-white rounded"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
