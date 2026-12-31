import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { CreateProjectDialog } from '../../project/components/CreateProjectDialog.tsx'
import { toCalendarDate } from '../../../lib/calendarDate.ts'
import { DashboardHeader } from '../components/DashboardHeader.tsx'
import { DashboardLayout } from '../components/DashboardLayout.tsx'
import { DashboardSkeleton } from '../components/DashboardSkeleton.tsx'
import { KpiSummaryGrid } from '../components/KpiSummaryGrid.tsx'
import { ProjectProgressCard } from '../components/ProjectProgressCard.tsx'
import { RecentActivityRail } from '../components/RecentActivityRail.tsx'
import { RecentProjectsRow } from '../components/RecentProjectsRow.tsx'
import { UpcomingMilestonesRail } from '../components/UpcomingMilestonesRail.tsx'
import { WeeklyActivityCard } from '../components/WeeklyActivityCard.tsx'
import { useDashboardData } from '../services/useDashboardData.ts'
import type { DashboardScope } from '../types/dashboard.types.ts'

export function DashboardPage() {
  const { can, activeMembership } = useAccess()
  const user = useSessionStore((state) => state.session?.user)
  const [selectedDate, setSelectedDate] = useState(() => toCalendarDate(new Date()))
  const [scope, setScope] = useState<DashboardScope>('all')
  const [isCreatingProject, setIsCreatingProject] = useState(false)
  const { data, isError, refetch } = useDashboardData(selectedDate, scope)
  if (!user) return null

  const createProject = can('project:create') ? () => setIsCreatingProject(true) : undefined
  const header = (
    <DashboardHeader
      fullName={user.fullName}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
    />
  )

  const renderContent = () => {
    if (data) {
      return (
        <DashboardLayout
          header={header}
          kpis={<KpiSummaryGrid kpis={data.kpis} />}
          analytics={
            <>
              <ProjectProgressCard
                statuses={data.projectStatuses}
                scope={scope}
                onSelectScope={setScope}
                onCreateProject={createProject}
              />
              <WeeklyActivityCard activity={data.weeklyActivity} />
            </>
          }
          projects={
            <RecentProjectsRow projects={data.recentProjects} onCreateProject={createProject} />
          }
          rail={
            <>
              <RecentActivityRail activity={data.recentActivity} />
              <UpcomingMilestonesRail upcoming={data.upcoming} />
            </>
          }
        />
      )
    }
    if (!isError) return <DashboardSkeleton header={header} />
    return (
      <div className="space-y-6">
        {header}
        <div role="alert" className="flex items-center gap-3 text-sm text-slate-600">
          We couldn't load the dashboard.
          <Button variant="outline" size="toolbar" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="density-dashboard mx-auto max-w-[1440px] p-4 md:p-5 lg:p-6">
      {renderContent()}
      {isCreatingProject && (
        <CreateProjectDialog
          workspaceId={activeMembership.workspace.id}
          onClose={() => setIsCreatingProject(false)}
        />
      )}
    </div>
  )
}
