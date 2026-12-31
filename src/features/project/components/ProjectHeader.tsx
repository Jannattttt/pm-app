import { Ellipsis, Pencil, Trash2, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { PersonAvatar } from '../../../components/common/PersonAvatar.tsx'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Popover } from '../../../components/ui/Popover.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useProjectMembers } from '../hooks/useProjects.ts'
import type { Project } from '../types.ts'
import { AddProjectMemberDialog } from './AddProjectMemberDialog.tsx'
import { DeleteProjectDialog } from './DeleteProjectDialog.tsx'
import { EditProjectDialog } from './EditProjectDialog.tsx'
import { ProjectMembersDrawer } from './ProjectMembersDrawer.tsx'
import { ProjectStatusBadge } from './ProjectStatusBadge.tsx'

const MAX_AVATARS = 4

const MENU_ITEM_CLASSES =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30'

/** The project's name and people, with the dialogs to manage them. */
export function ProjectHeader({ workspaceId, project }: { workspaceId: string; project: Project }) {
  const canManage = useAccess().can('project:manage')
  const { data: members } = useProjectMembers(workspaceId, project.id)
  const [openDialog, setOpenDialog] = useState<
    'members' | 'addMember' | 'edit' | 'delete' | null
  >(null)
  const dialogProps = { workspaceId, project, onClose: () => setOpenDialog(null) }
  const { memberCount } = project

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-3">
          <ProjectBadge project={project} size="large" />
          <h1 className="min-w-0 text-2xl font-bold tracking-tight break-words text-slate-900">
            {project.name}
          </h1>
          <span className="rounded-md border border-slate-200/60 bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
            {project.key}
          </span>
          <ProjectStatusBadge status={project.status} />
        </div>
        {project.description && (
          <p className="text-sm break-words text-slate-600">{project.description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`View ${memberCount} project ${memberCount === 1 ? 'member' : 'members'}`}
          title="View members"
          onClick={() => setOpenDialog('members')}
          className="flex h-8 items-center gap-2 rounded-full px-0.5 text-xs text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          {members && members.length > 0 ? (
            <span className="flex -space-x-1">
              {members.slice(0, MAX_AVATARS).map(({ userId, fullName }) => (
                <PersonAvatar key={userId} fullName={fullName} className="ring-2 ring-white" />
              ))}
              {members.length > MAX_AVATARS && (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-600 ring-2 ring-white">
                  +{members.length - MAX_AVATARS}
                </span>
              )}
            </span>
          ) : (
            `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
          )}
        </button>
        {canManage && (
          <>
            <Button
              variant="outline"
              size="toolbar"
              disabled={!members}
              onClick={() => setOpenDialog('addMember')}
            >
              <UserPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Add member
            </Button>
            <Popover
              label="Project actions"
              align="right"
              triggerClassName="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900"
              panelClassName="w-44 p-1"
              trigger={<Ellipsis className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
            >
              {(close) => (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      close()
                      setOpenDialog('edit')
                    }}
                    className={`${MENU_ITEM_CLASSES} text-slate-600`}
                  >
                    <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Edit project
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      close()
                      setOpenDialog('delete')
                    }}
                    className={`${MENU_ITEM_CLASSES} text-rose-600`}
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    Delete
                  </button>
                </>
              )}
            </Popover>
          </>
        )}
      </div>
      {openDialog === 'members' && <ProjectMembersDrawer {...dialogProps} canManage={canManage} />}
      {canManage && openDialog === 'addMember' && members && (
        <AddProjectMemberDialog {...dialogProps} currentMembers={members} />
      )}
      {canManage && openDialog === 'edit' && <EditProjectDialog {...dialogProps} />}
      {canManage && openDialog === 'delete' && <DeleteProjectDialog {...dialogProps} />}
    </header>
  )
}
