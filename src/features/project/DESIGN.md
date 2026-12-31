# Feature Design Spec: Projects (`src/features/project/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, tables, dialogs and feedback states.

## 1. Projects Page (`/projects`)
- **Header:** Page title (`Projects`) + subtitle. Right: primary `New project` button (Lucide `Plus`), only with the `project:create` permission.
- **Grouped List:** One group per project status, in the order of section 4, with key (JetBrains Mono), colour badge and linked name, description (from `md`) and member count. `+` on a group needs `project:create` and opens the New Project dialog with that status chosen. Everyone in the workspace can see every project.

## 2. Project Page (`/projects/:projectId`)
- **Header:** Large colour badge, name, key tag, status badge and description. Right: overlapping member avatars (at most four, then `+N`), `Add member` and a `…` menu with `Edit project` and `Delete`. The button and the menu need the `project:manage` permission.
- **Views:** `Kanban` and `List` only, as tabs with a `border-brand` underline. `List` is the default; the board is `?view=kanban`, so it survives a reload and can be shared. The issue search and `Filter` button sit on the same row and apply to both views. See `src/features/issue/DESIGN.md`.
- **New issues:** From `New Issue` in the top bar, which already chooses this project, or `+` on a status. The page has no second primary button for it.
- **Members Drawer:** Opened from the avatars. Table with avatar, name, email and project role. Icon buttons `Change role` and `Remove` need `project:manage`. Only people already in the workspace can be added.
- Breadcrumbs: `Projects / {project}`.
- Show skeletons while loading, `Project not found` for projects outside the active workspace, and `Try again` after a failure.

## 3. Project Dialog (New and Edit)
- **Project Name:** Required, at most 50 characters, unique within the workspace.
- **Key:** Required, 2 to 5 letters or numbers starting with a letter, saved in uppercase, unique within the workspace. It starts every issue ID (`WEB-12`), so it cannot be changed later.
- **Description:** Optional, at most 160 characters.
- **Status:** Starts as `Planning`. See Project Status below.
- **Colour:** One of the six colours in `src/lib/projectColors.ts`, chosen from swatches with accessible names.
- Creating a project opens its page and makes the creator its first member, as Project Lead. The `Add project` button in the sidebar opens the same dialog.

## 4. Project Status
- `Planning` (slate), `In Progress` (brand), `On Hold` (amber) or `Completed` (emerald), defined in `projectStatuses.ts` and shown with `ProjectStatusBadge`. Charts use the same colours.
- People choose it in the project dialog. It never changes by itself, so a project can be completed while some issues are still open.

## 5. Project Roles
- `Project Lead`, `Developer`, `Designer` and `QA Engineer`, defined in `projectRoles.ts`. Each person has one role per project, and it can differ between projects.
- They show responsibility only. Access always comes from the workspace role, and the change dialog says so.
- **Add Member Dialog:** Person and Project Role, both required. No role is preselected, so it is always a deliberate choice.
- **Change Project Role Dialog:** One field and `Save role`, disabled until a different role is chosen.

## 6. Confirmation Dialogs
- Confirm before deleting a project or removing a member, using the shared `ConfirmDialog`. Deleting a project also deletes its issues, and returns to `/projects`.
