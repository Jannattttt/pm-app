# Feature Design Spec: Teams (`src/features/teams/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, tables, dialogs and feedback states.

## 1. Teams Page (`/teams`)
- **Header:** Page title (`Teams`) + subtitle (`People in {workspace} and their roles.`). Right: primary `Invite member` button (Lucide `UserPlus`), only with the `members:invite` permission.
- **Members:** Table with initials avatar, name, email and role. Visible to everyone in the workspace. `Change role` needs the `members:manage` permission.
- **Pending Invitations:** Table with email, role, expiry date, `Copy link` and `Revoke`. Only shown and loaded with the `members:invite` permission.
- Every list has skeleton loading, empty and error (`Try again`) states.

## 2. Invite Dialog
- **Fields:** Work Email and Role (roles come from the workspace, never hardcoded). No role is preselected, so it is always a deliberate choice.
- **Errors:** Existing members and people with a pending invitation are reported beneath the email field.
- **Success:** Replace the form with a confirmation and a `Copy link` button.
- Invitations work once and expire after 7 days.

## 3. Change Role Dialog
- One Role field and `Save role`, disabled until a different role is chosen.
- Warn people who are changing their own role that they may lose access.
- A workspace always keeps at least one administrator. Show the error beneath the field.
- Here and in the invite dialog, only offer roles whose permissions the signed-in user also holds.

## 4. Revoke Dialog
- Confirm before revoking, using the destructive `bg-rose-600` button.
