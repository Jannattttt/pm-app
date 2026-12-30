# Feature Design Spec: Workspaces (`src/features/workspace/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, dialogs and feedback states.

## 1. New Workspace Dialog
- Opened from `Create Workspace` in the workspace switcher. Needs the `workspace:create` permission in the active workspace.
- **Workspace Name:** Required, at most 50 characters. It must differ from the person's other workspaces, ignoring upper and lower case. Names of workspaces they do not belong to are never revealed.
- The dialog explains what a workspace contains and that the creator becomes its administrator.
- Afterwards the app switches to the new workspace and opens its dashboard.

## 2. A New Workspace
- Has the default roles (Administrator, Project Manager and Member), its creator as the only member, and no projects or issues. Pages show their empty states.

## 3. Workspace Page (`/workspace`)
- Opened from `Manage Workspace`. Contains the roles section, described in `src/features/roles/DESIGN.md`.

## 4. Backend Notes
- The API takes the creator from the session, checks the permission, and creates the workspace, its roles and the first member in one transaction.
