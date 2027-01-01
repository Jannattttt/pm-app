# Component Design Spec: Persistent App Shell (`src/components/layouts/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for `#1D63ED` primary tokens, `bg-[#F8F9FB]` surface colors, `border-slate-200/80` 1px borders, typography, and Lucide React icons (`strokeWidth={1.75}`).

## 1. Directory Structure & Files
- `src/components/layouts/AppLayout.tsx` — Outer viewport shell wrapping all authenticated routes (`<Outlet />`).
- `src/components/layouts/Sidebar.tsx` — Sidebar content, shared by the persistent desktop sidebar and the mobile drawer.
- `src/components/layouts/SidebarSection.tsx` — Titled navigation section with an optional heading action.
- `src/components/layouts/SidebarLink.tsx` — Navigation link with active, collapsed and count states.
- `src/components/layouts/UserMenu.tsx` — User profile and account menu at the bottom of the sidebar.
- `src/components/layouts/TopBar.tsx` — `h-12` utility header with the workspace switcher, breadcrumbs, global search, quick-create (`+`) and notifications.
- `src/components/layouts/GlobalSearch.tsx` — Search field in the middle of the top bar.
- `src/components/layouts/WorkspaceSwitcher.tsx` — Top-bar dropdown menu to switch, manage or create workspaces.
- `src/components/layouts/Breadcrumbs.tsx` — Page trail shown after the workspace switcher.
- `src/components/layouts/NotificationsPopover.tsx` — Bell button and recent notifications popover.
- `src/components/layouts/MobileSidebarDrawer.tsx` — Backdrop + slide-in navigation drawer for `< lg` viewports.

## 2. Viewport Shell Architecture (`AppLayout.tsx`)
- **Outer Container:** `flex h-screen w-full overflow-hidden bg-white text-slate-900`
- **Desktop (`lg` and up):**
  - Left column: Fixed `<Sidebar />` (`w-60 shrink-0`, collapsible to `w-16` icon-only mode via the toggle in the sidebar header).
  - Right column: `flex flex-1 flex-col min-w-0 overflow-hidden` containing `<TopBar />` (`h-12 shrink-0`) above `<main className="flex-1 overflow-y-auto bg-white">`.
- **Tablet & Mobile (`< lg`):**
  - Hide persistent desktop sidebar (`hidden lg:flex`).
  - Render `<MobileSidebarDrawer />` triggered by the hamburger menu button in `<TopBar />`.

## 3. Left Sidebar Specification (`Sidebar.tsx`)
- **Container:** `w-60 bg-[#F8F9FB] border-r border-slate-200/80 flex flex-col select-none`
- Sections are separated by full-width 1px dividers (`border-slate-200/80`). The header and user profile stay fixed; the sections between them scroll together, with a slim 6px scrollbar (`scrollbar-slim` utility from `src/styles/index.css`).
- **A. Header (`h-12 px-3 border-b border-slate-200/80 flex items-center justify-between`):**
  - Left: App logo (`BrandLogo`).
  - Right: Sidebar toggle (`PanelLeft`, `p-1.5 rounded-md text-slate-500 hover:bg-slate-200/50 hover:text-slate-900`). It always sits inside the sidebar.
- **B. Navigation (`flex-1 overflow-y-auto divide-y divide-slate-200/80`, each section `px-2.5 py-3 space-y-1`):**
  - **Section Headings:** `text-[11px] font-semibold tracking-wider text-slate-400 uppercase`, in an `h-6 px-2.5` row.
  - **`WORKSPACE`:**
    - `Dashboard` (`/dashboard` — icon: `LayoutDashboard`)
    - `Project` (`/projects` — icon: `FolderKanban`, active only on the exact path because each project has its own link)
    - `My Issues` (`/my-issues` — icon: `CheckCircle2`, right-aligned muted count of open issues)
    - `All Issues` (`/issues` — icon: `Layers`)
    - `Backlog` (`/backlog` — icon: `ListTodo`)
    - `Teams` (`/teams` — icon: `Users`)
  - **`PERSONAL`:**
    - `Notifications` (`/notifications` — icon: `Bell`, right-aligned muted unread count)
    - `Calendar` (`/calendar` — icon: `Calendar`)
    - `Settings` (`/settings` — icon: `Settings`, personal preferences and account configuration)
  - **`PROJECTS`:**
    - Heading action: right-aligned `Add project` icon button (Lucide `Plus`, `w-3.5 h-3.5 text-slate-400 hover:text-slate-700`) to trigger the Create Project modal.
    - Project Items: Each project renders a `w-5 h-5 rounded text-[10px] font-bold text-white flex items-center justify-center shrink-0` square initial badge + truncated project name (`text-sm`). Clicking navigates to `/projects/:projectId`.
  - **Link Styling Rules:**
    - Default: `h-8 px-2.5 rounded-md text-sm flex items-center gap-2.5 text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 transition-colors`
    - Active Route (`NavLink` active state): `bg-slate-200/70 text-slate-900 font-medium` (icon shifts to `text-[#1D63ED]`).
- **C. User Profile (`p-2.5 border-t border-slate-200/80`):**
  - Full-width button: circular initials avatar (`w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-xs font-semibold ring-1 ring-slate-200`) + name (`text-sm font-medium`) and email (`text-xs text-slate-500`) + `ChevronsUpDown`.
  - Menu opens upwards with `Profile Settings` and `Sign out` (`text-rose-600`). When the sidebar is collapsed, the menu also shows the name and email.
- **Collapsed (`w-16`):** Hide the logo, headings, labels and counts. Keep the toggle, icons, project badges, `Add project` button, dividers and avatar, all centered.
- **Mobile Drawer (`< lg`):** Same content at `w-60`, always expanded. The header toggle closes the drawer.

## 4. Top Utility Bar (`TopBar.tsx`)
- **Container:** `h-12 border-b border-slate-200/80 px-4 lg:px-6 bg-white flex items-center justify-between gap-4 shrink-0`
- **Left Cluster (`flex flex-1 items-center gap-1.5 min-w-0`):**
  - Hamburger Button (`Menu`, `< lg` only): opens the mobile drawer. On desktop, the sidebar toggle is in the sidebar header, not here.
  - Workspace Switcher (`flex items-center gap-2 px-2 py-1 rounded-md hover:bg-slate-100`):
    - Square workspace avatar (`w-6 h-6 rounded-md bg-[#1D63ED] text-white text-xs font-bold`) + truncated workspace name (`text-sm font-semibold text-slate-900`, hidden on `< sm`) + `ChevronsUpDown` (`w-4 h-4 text-slate-400`).
    - Popover Menu: Lists available workspaces (active workspace shows a `#1D63ED` `Check` icon) + divider + `Manage Workspace` (`/workspace` — icon: `Building2`, members, roles and workspace overview) + `Create Workspace` (icon: `Plus`, opens the dialog described in `src/features/workspace/DESIGN.md`).
  - Dynamic Breadcrumbs (`flex items-center gap-1.5 text-sm truncate`), after a `/` separator (`text-slate-300`):
    - Optional muted parent segments (`text-slate-400 hover:text-slate-600`) + active page title (`font-medium text-slate-900 truncate`).
- **Middle — Global Search (`md:w-56 lg:w-60 xl:w-md`, exactly centered from `xl`):**
  - Shared `Input` (`h-9`, `type="search"`, `pl-8`) with a leading `Search` icon (`w-4 h-4 text-slate-400`) and placeholder `Search issues and projects`. Wrapped in a `role="search"` form.
  - Submitting navigates to `/search?q=...`. Blank searches are ignored. The field shows the current search while its results are open, and is empty after leaving them.
  - Below `md`: Collapses to a `Search` icon button in the right cluster. Opening it moves focus to the field, which replaces the bar's other controls until it is submitted or closed (`X` button or `Escape`). Focus then returns to the icon button.
- **Right Cluster (`flex items-center justify-end gap-2 sm:gap-4 shrink-0 xl:flex-1`):**
  - **Global Quick-Create Button:** Compact `#1D63ED` button (`h-8 px-2.5 rounded-md bg-[#1D63ED] hover:bg-[#1752C9] text-white text-xs font-medium flex items-center gap-1.5`) with Lucide `Plus` (`w-3.5 h-3.5`) + label `New Issue` (hidden on `< sm`, icon-only square `w-8 h-8` on mobile). Triggers global Create Issue modal from anywhere in the app, with the project already chosen on a project page.
  - **Notifications Button:** `relative w-9 h-9 rounded-md flex items-center justify-center text-slate-500 hover:bg-slate-100` (`Bell` icon `w-5 h-5`) with optional `w-2 h-2 rounded-full bg-[#1D63ED] ring-2 ring-white` unread indicator dot. Opens the notifications popover (`w-80`). See `src/features/notification/DESIGN.md`.
  - The user profile menu is in the sidebar, not here.

## 5. Interaction, State & Accessibility Rules
- **Props & Data Decoupling:** `<Sidebar />` (`projects`, `currentUser`, `myIssuesCount`, `unreadCount`) and `<TopBar />` (`workspaces`, `activeWorkspace`, `breadcrumbs`, `notifications`, `notificationsStatus`, `unreadCount`) receive data via props or lightweight layout hooks—never hardcode user or project arrays inside JSX.
- **Permissions:** The layout never checks roles itself. `AppShell` omits `onCreateProject`, `onCreateIssue` or `onCreateWorkspace`, and sets `canManageWorkspace` to false, when the user's role in the active workspace does not allow them. Hide the matching controls rather than disabling them. Only list workspaces the user belongs to.
- **Restricted Pages:** Opening a page without permission shows a centered `Lock` icon (`w-8 h-8 text-slate-300`), `You don't have access to this page` and a link to the dashboard, inside the app shell.
- **Loading Permissions:** Show the shell skeleton until permissions are known, so restricted controls never flash.
- **Loading Pages:** Pages, the create dialogs and the issue drawer are downloaded separately (`src/App/routes/lazyModules.ts`) and preloaded once the browser is idle. Register new pages there and in `lazyPages.ts`. While a page downloads for the first time, show `PageLoading` in the main area with the shell in place.
- **Failed Pages:** A page that cannot be downloaded or shown is replaced by `PageError`: a centered `CircleAlert` icon (`w-8 h-8 text-slate-300`), `We couldn't load this page` and a `Reload page` button. Inside the shell, navigation stays usable.
- **Loading Projects:** Show skeletons in the Projects group until the list is known, or `Projects could not be loaded` after a failure. Never show the empty state in either case.
- **Empty Projects State:** When a workspace has 0 projects, render a subtle muted prompt inside the Projects group (`No projects yet` + `#1D63ED` `+ Create your first project` link, if the user may create projects).
- **Accessibility:**
  - Use `<aside aria-label="Workspace navigation">` for the sidebar and `<header>` for the top bar.
  - Support `Escape` key to close the mobile drawer, mobile search, workspace dropdown, notifications popover, and user profile menu.
  - Ensure collapsed icon-only sidebar items display native `title` tooltips on hover.
