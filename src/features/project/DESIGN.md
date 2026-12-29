# Feature Design Spec: Projects (`src/features/project/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, tables, dialogs and feedback states.

## 1. Projects Page (`/projects`)
- **Header:** Page title (`Projects`) + subtitle. Right: primary `New project` button (Lucide `Plus`), only with the `project:create` permission.
- **Table:** Colour badge, linked name and description, key (JetBrains Mono) and member count. Everyone in the workspace can see every project.

## 2. Project Page (`/projects/:projectId`)
- **Header:** Large colour badge, name, key tag and description. `Edit project` and `Delete` need the `project:manage` permission.
- **Members:** Table with avatar, name and email. `Add member` and `Remove` need `project:manage`. Only people already in the workspace can be added.
- Breadcrumbs: `Projects / {project}`.
- Show skeletons while loading, `Project not found` for projects outside the active workspace, and `Try again` after a failure.

## 3. Project Dialog (New and Edit)
- **Project Name:** Required, at most 50 characters, unique within the workspace.
- **Key:** Required, 2 to 5 letters or numbers starting with a letter, saved in uppercase, unique within the workspace. It starts every issue ID (`WEB-12`), so it cannot be changed later.
- **Description:** Optional, at most 160 characters.
- **Colour:** One of the six colours in `src/lib/projectColors.ts`, chosen from swatches with accessible names.
- Creating a project opens its page and makes the creator its first member. The `Add project` button in the sidebar opens the same dialog.

## 4. Confirmation Dialogs
- Confirm before deleting a project or removing a member, using the shared `ConfirmDialog`. Deleting returns to `/projects`.
