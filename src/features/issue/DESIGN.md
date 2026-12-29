# Feature Design Spec: Issues (`src/features/issue/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, badges, tables, drawers and feedback states.

## 1. Issue Fields
- **ID:** The project key and a number (`WEB-12`), in JetBrains Mono. Set automatically, unique in the workspace, never changed and never reused after a deletion.
- **Title:** Required, at most 120 characters. **Description:** Optional plain text, at most 5,000 characters.
- **Project:** Required. It cannot be changed after creation.
- **Type:** `Feature` (icon: `Sparkles`), `Bug` (`Bug`) or `Task` (`SquareCheck`).
- **Status:** `Backlog`, `To Do`, `In Progress`, `In Review`, `Done` or `Canceled`. The first four count as open.
- **Priority:** `Urgent`, `High`, `Medium` or `Low`.
- **Assignee:** Optional. Only project members can be chosen. Someone who later leaves the project stays assigned until it is changed.
- **Reporter and dates:** Set automatically.
- Values and labels are defined in `issueOptions.ts`; status and priority badges in `IssueBadges.tsx`.

## 2. Permissions
- Everyone in the workspace can see every issue.
- `issue:create` allows creating issues and editing any issue. Without it, the drawer shows badges and text instead of fields.
- `project:manage` allows deleting issues.

## 3. Issue Lists
- **All Issues (`/issues`), My Issues (`/my-issues`) and project pages** share `IssuesSection`: a table with ID, title, status, priority, type, assignee and project, newest first. Project pages leave out the project.
- **Filters:** Status (including `Open issues`), priority, assignee and project, in a wrapping row above the table, two per row on mobile. Leave out a filter when every issue in the list has the same value. `Reset filters` appears once something is changed.
- **My Issues** starts with open issues only, which matches the count in the sidebar.
- **Backlog (`/backlog`):** Issues with the Backlog status, most important first. `Move to To Do` needs `issue:create`.

## 4. Issue Drawer
- Opens over the current page from any issue title. The open issue is in the address (`?issue=WEB-12`), so every app page can show it and the link can be shared. Signed-out people return to the link after signing in.
- **Header:** ID, project and close button. **Body:** title and description with `Edit`, then status, priority, type and assignee, then the reporter, dates and `Delete issue`.
- Status, priority, type and assignee save as soon as another option is chosen. If saving fails, the field returns to the saved value and says so. Title and description have their own form with `Save changes`.
- Confirm before deleting, using the shared `ConfirmDialog`, and mention `Canceled` as the alternative.
- Show skeletons while loading, `Issue not found` for an unknown ID, and `Try again` after a failure.

## 5. New Issue Dialog
- Opened from `New Issue` in the top bar. The project is already chosen on a project page.
- Starts as a Medium priority Task in the Backlog, unassigned. Changing the project clears the assignee.
- The new issue opens in the drawer over the current page.
