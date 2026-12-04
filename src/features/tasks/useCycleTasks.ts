import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/http'
import type { TaskList } from '@/lib/operations'

export function useCycleTasks(cycleId: string | undefined) {
  return useQuery({
    queryKey: ['tasks', 'cycle', cycleId],
    enabled: Boolean(cycleId),
    queryFn: () =>
      api<TaskList>(
        `/api/v1/tasks?cycle_id=${encodeURIComponent(cycleId!)}&status=open,in_progress,paused,rescheduled,done,cancelled&rows=100`,
      ),
  })
}
