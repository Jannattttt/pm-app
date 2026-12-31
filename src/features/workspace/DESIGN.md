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
- Opened from `Manage Workspace`. Needs the `workspace:manage` permission.
- **General:** A card (`max-w-lg`) with the workspace name, under the same rules as in the dialog, saved with `Save name`. Shows `Workspace renamed` beside the button until the next edit.
- **Roles:** Described in `src/features/roles/DESIGN.md`.
- **Delete workspace:** A card at the bottom, only with the `workspace:delete` permission. The dialog lists what is lost and asks for the workspace's name before the button works. Afterwards the app opens the dashboard of the person's first other workspace.
- Nobody can delete their only workspace, because the app needs one. The card explains this instead of showing the button.

## 4. Current Workspace
- Kept for as long as the person is signed in, so a reload stays in the same workspace. Signing out clears it. Someone who loses access to it lands in their first other workspace.

## 5. Backend Notes
- The API takes the creator from the session, checks the permission, and creates the workspace, its roles and the first member in one transaction.
- Deleting should cascade in the database. Consider keeping deleted workspaces for a while, so mistakes can be undone.
