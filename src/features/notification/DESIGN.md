# Feature Design Spec: Notifications (`src/features/notification/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography, lists and feedback states.

## 1. What People Hear About
| Event | Who is told | Opens | Icon |
|---|---|---|---|
| Issue assigned | The new assignee | The issue drawer | `UserCheck`, brand |
| Issue moved to another status | Its assignee and reporter | The issue drawer | `ArrowRightLeft`, amber |
| Added to a project | The added person | The project page | `FolderPlus`, emerald |

- People are never notified about their own actions.
- Messages start with who did it, such as `Sam Lee assigned you API-2: Rate limit login attempts`. The text is written in `notificationMessage.ts`.
- Notifications belong to a workspace, and only those of the active workspace are shown, because their links open there.
- Those about a deleted issue or project disappear.

## 2. Bell Popover (`src/components/layouts/NotificationsPopover.tsx`)
- The 5 latest, with an unread dot, message and time (`2h ago`). Choosing one marks it as read and opens it.
- `Mark all as read` appears while something is unread. `View all notifications` opens the page.
- The bell and the sidebar show the same unread count as the page.

## 3. Notifications Page (`/notifications`)
- **Header:** Title, subtitle and `Mark all as read` while something is unread.
- **List:** Icon, message, project, time and `Mark as read` or `Mark as unread`. Unread messages are bolder and have a dot. The filter shows all or only unread ones.
- Changes appear at once. If saving fails, they are undone and a message says so.

## 4. States
- **Loading:** Skeletons. Never claim there is nothing before the list is known.
- **Empty:** `You're all caught up` in the popover. The page explains what people will be notified about.
- **Error:** `Try again` on the page, and a short message in the popover.

## 5. Backend Notes
- The API creates notifications itself, together with the change they are about, and takes the person who caused them from the session.
- The app checks for new ones every minute and when the window gets focus. SignalR can replace this later.
