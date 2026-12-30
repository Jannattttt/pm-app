# Feature Design Spec: Calendar (`src/features/calendar/`)

> **Prerequisite:** Must follow `docs/DESIGN.md` for colours, typography and feedback states. Due dates are described in `src/features/issue/DESIGN.md`.

## 1. What It Shows
- Issues of the active workspace on the day they are due. Issues without a due date and canceled ones are left out.
- Within a day, open issues come first, then the most important.
- `All issues` or `Assigned to me`. The month and this choice are in the address (`/calendar?month=2027-01&show=mine`), so they survive a reload and can be shared.

## 2. Controls
- Left: month and the number of issues due in it, announced when they change. Right: the filter, previous month, `Today` and next month.
- Months run from January 2000 to December 2099, like due dates.

## 3. Month Grid (`md` and up)
- A table with weeks from Monday to Sunday. Days of other months are on `bg-slate-50` and show their issues too, but are not counted.
- Today's number is white on a brand circle and has `aria-current="date"`.
- Up to 3 issues a day. `2 more` expands the day in place.

## 4. Day List (below `md`)
- Only days with issues, each with a heading and larger links that also show the ID and project. A month grid is too cramped at this width.

## 5. Issue Links
- Open the issue drawer over the calendar. The full title, ID and project are in the tooltip.
- **Open:** `bg-slate-100` with a dot in the project's colour. **Overdue:** `bg-rose-50 text-rose-700` with `CircleAlert`. **Done:** muted, crossed out, with `Check`. The last two also say so to screen readers.

## 6. States
- **Loading:** Skeleton. **Empty month:** `No issues due this month`; the grid stays. **Error:** `Try again`.

## 7. Backend Notes
- Uses the same issues as the lists. With many issues, the API should return only those due in the visible weeks.
