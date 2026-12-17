import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/http'
import type { TaskList } from '@/lib/operations'

export function useCycleTasks(
  cycleId: string | undefined,
  alerts = false,
) {
  return useQuery({
    queryKey: ['tasks', alerts ? 'cycle-alerts' : 'cycle', cycleId],
    enabled: Boolean(cycleId),
    queryFn: () =>
      api<TaskList>(
        `/api/v1/tasks?cycle_id=${encodeURIComponent(cycleId!)}&status=open,in_progress,paused,rescheduled,done,cancelled&rows=100${alerts ? '&is_alert=true' : ''}`,
      ),
  })
}
