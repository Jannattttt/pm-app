# Feature Design Spec: Roles (`src/features/roles/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, tables, dialogs and feedback states.

## 1. Roles Section (on `/workspace`)
- Opened from `Manage Workspace` in the workspace switcher. Needs the `workspace:manage` permission.
- **Table:** Role name, permissions (`All permissions`, `View only` or a list), member count, `Edit` and `Delete`. A `New role` button sits beside the heading.
- `Administrator` is built in, always has every permission, and cannot be edited or deleted.
- Roles belong to one workspace.

## 2. Role Dialog (New and Edit)
- **Role Name:** Required, at most 40 characters, unique within the workspace.
- **Permissions:** Bordered list of checkboxes, each with a label and short description from `src/features/access/permissionDetails.ts`. A role without permissions can still view.
- Permissions the editor does not hold are disabled and keep their current value.

## 3. Delete Dialog
- Confirm before deleting. Roles used by members or pending invitations cannot be deleted; explain this in the dialog.
