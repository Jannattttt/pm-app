# Feature Design Spec: Dashboard (`src/features/dashboard/`)

> **Prerequisite:** Must strictly follow `docs/DESIGN.md` (Electric Cobalt `#1D63ED`, `bg-white` / `bg-[#F8F9FB]` surfaces, 1px `border-slate-200/80` borders, pastel semantic pills, Recharts rules, and Lucide React icons). Use the spatial layout below, NOT the visual styling of any reference mockup.

## 1. Route & Feature Directory Structure
- **Route:** `/dashboard` (Rendered inside `AppLayout`)
- **Files inside `src/features/dashboard/`:**
  - `pages/DashboardPage.tsx` — Main asymmetric 2-zone dashboard grid (Left Primary Column + Right Rail).
  - `components/DashboardHeader.tsx` — Greeting header with right-aligned date selector/indicator.
  - `components/KpiSummaryGrid.tsx` — 4-card engineering metric strip (`Total Projects`, `Issues Completed`, `Active Sprint Issues`, `Team Members`).
  - `components/ProjectProgressCard.tsx` — Recharts donut chart with side-by-side status breakdown table.
  - `components/WeeklyActivityCard.tsx` — Recharts rounded bar chart showing daily issue/commit activity (`Mon–Sun`).
  - `components/RecentProjectsRow.tsx` — 4-column compact project card grid with status pills.
  - `components/RecentActivityRail.tsx` — Right-column chronological workspace activity feed.
  - `components/UpcomingMilestonesRail.tsx` — Right-column date-split schedule/sprint milestones widget.
  - `types/dashboard.types.ts` & `services/dashboardService.ts` — Typed interfaces and decoupled mock data.

## 2. Master Spatial Grid (`DashboardPage.tsx`)
- **Outer Container:** `density-dashboard p-4 md:p-5 lg:p-6 max-w-[1440px] mx-auto`
- **Desktop Scale:** From `lg`, the dashboard is 5% larger than other pages through `density-dashboard` in `src/styles/`. Fixed sizes follow with an `lg:` step: `text-[11px]` becomes 11.5px, `text-[10px]` 10.5px, `text-[9px]` 9.5px and the bar chart 210px.
- **Asymmetric Two-Zone Layout:** `grid grid-cols-1 xl:grid-cols-12 gap-6 items-start`
  - **Left Primary Zone (`xl:col-span-8 space-y-6`):** Contains Header, 4-card KPI Strip, 2-column Analytics Row, and Recent Projects Row.
  - **Right Secondary Rail (`xl:col-span-4 space-y-6`):** Stacked vertical rail containing **Recent Activity** on top and **Upcoming** schedule/milestones below.

## 3. Left Primary Zone Specifications

### A. Greeting & Date Header (`DashboardHeader.tsx`)
- **Layout:** `flex flex-col sm:flex-row sm:items-end justify-between gap-4`
- **Left Stack:**
  - Eyebrow greeting: `Good morning,` (`text-sm font-medium text-slate-500`)
  - Large user name: `[First Name]!` (`text-2xl font-bold tracking-tight text-slate-900`)
  - Subtitle: `Here's what's happening across your engineering projects today.` (`text-sm text-slate-600 mt-0.5`)
- **Right Control:**
  - Compact date pill / selector button (`h-8 px-3 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-2`) with Lucide `Calendar` (`w-3.5 h-3.5 text-slate-400`) + formatted date (e.g., `Wed, Dec 30, 2026`).

### B. 4-Card KPI Summary Strip (`KpiSummaryGrid.tsx`)
- **Grid:** `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`
- **Card Styling:** `rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-2.5`
- **Card Structure (Top-to-Bottom):**
  1. **Icon Badge:** `w-8 h-8 rounded-lg flex items-center justify-center` with soft tinted background + matching icon (`w-4 h-4`):
     - Card 1 (**Total Projects**): `bg-[#1D63ED]/10 text-[#1D63ED]` (`FolderKanban`)
     - Card 2 (**Issues Completed**): `bg-purple-50 text-purple-600` (`CheckCircle2`)
     - Card 3 (**Active Sprint Points / Hours**): `bg-amber-50 text-amber-600` (`Clock` or `Zap`)
     - Card 4 (**Team Members**): `bg-indigo-50 text-indigo-600` (`Users`)
  2. **Label:** `text-xs font-medium text-slate-500`
  3. **Primary Metric:** `text-2xl font-bold tracking-tight text-slate-900 tabular-nums`
  4. **Trend Subtext:** `text-xs font-medium` (`text-emerald-600` with `↑` for positive deltas, `text-slate-400` with `→` for neutral).

### C. Analytics Row (`grid grid-cols-1 md:grid-cols-2 gap-6`)
- **1. Left Card — Project Progress (`ProjectProgressCard.tsx`):**
  - Container: `rounded-xl border border-slate-200 bg-white p-5 shadow-sm`
  - Header: Left title (`Project Progress`, `text-sm font-semibold text-slate-900`) + subtitle (`Overview of all projects and their current status`, `text-xs text-slate-500`); right compact scope dropdown (`Overview ▾`, `h-7 px-2.5 text-xs border border-slate-200 rounded-md`).
  - Body (`grid grid-cols-1 sm:grid-cols-12 items-center gap-4 mt-4`):
    - **Left (`sm:col-span-5`):** Recharts `<PieChart>` donut (`innerRadius="72%" outerRadius="100%" paddingAngle={3}`, so it scales with its box) with centered overlay (`12` bold tabular number + `Total Projects` in `text-[11px] text-slate-400`).
    - **Right (`sm:col-span-7 space-y-2.5`):** 4 aligned breakdown rows (`In Progress` `#1D63ED`, `Completed` `#10b981`, `On Hold` `#f59e0b`, `Planning` `#94a3b8`). Each row displays: 6px colored dot + status label (`text-xs text-slate-600 flex-1`) + raw count (`text-xs font-semibold text-slate-900 tabular-nums w-6 text-right`) + percentage (`text-xs text-slate-400 tabular-nums w-9 text-right`).
- **2. Right Card — Weekly Activity (`WeeklyActivityCard.tsx`):**
  - Container: `rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between`
  - Header: Lucide `Activity` icon (`w-4 h-4 text-slate-500`) + `Weekly Activity` (`text-sm font-semibold text-slate-900`).
  - Chart: Recharts `<BarChart>` (`Mon` through `Sun`) inside `<ResponsiveContainer width="100%" height="100%">` in a `h-50 lg:h-[210px]` box.
    - Bars: `radius={[4, 4, 0, 0]}`, max bar width `18px`. Default days use muted cobalt/slate (`#93C5FD` / `#BFDBFE`), while the peak/active day highlights in `#1D63ED` (Electric Cobalt).
    - Grid & Axes: Horizontal dashed gridlines (`#e2e8f0`), `axisLine={false}`, `tickLine={false}`, `11.5px` `#64748b` labels.

### D. Recent Projects Row (`RecentProjectsRow.tsx`)
- **Container:** `rounded-xl border border-slate-200 bg-white p-5 shadow-sm`
- **Header:** Left Lucide `FolderGit2` icon + `Recent Projects` (`text-sm font-semibold text-slate-900`); right `View all >` link (`text-xs font-medium text-[#1D63ED] hover:underline` -> navigates to `/projects`).
- **Grid:** `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-4`
- **Project Mini-Card:** `rounded-lg border border-slate-200/80 bg-[#F8F9FB] hover:bg-white hover:border-slate-300 transition-colors p-3 flex flex-col justify-between gap-3 cursor-pointer`
  - Top: Clean 16:9 mini-preview header (`h-20 rounded-md bg-white border border-slate-200/60 p-2 flex flex-col justify-between`) showing project key badge (`font-mono text-[10px] text-slate-400`), mini progress bar (`h-1.5 rounded-full bg-slate-100` with `#1D63ED` fill), and assignee avatar stack (`-space-x-1.5`). *(Keep clean and structural—no blurry screenshot thumbnails).*
  - Middle: Project title (`text-xs font-semibold text-slate-900 truncate`) + category/stack subtitle (`text-[11px] text-slate-500 truncate`) + `...` action button.
  - Bottom: Pastel status pill (`In Progress`, `In Review`, `Completed`, `On Hold`) following `docs/DESIGN.md` badge rules.

## 4. Right Secondary Rail Specifications

### A. Recent Activity Card (`RecentActivityRail.tsx`)
- **Container:** `rounded-xl border border-slate-200 bg-white p-5 shadow-sm`
- **Header:** Left Lucide `Zap` icon (`w-4 h-4 text-slate-500`) + `Recent Activity` (`text-sm font-semibold text-slate-900`); right `View all >` link (`text-xs font-medium text-slate-500 hover:text-[#1D63ED]`).
- **Feed List (`mt-4 divide-y divide-slate-100`):**
  - 5 compact items (`py-2.5 first:pt-0 last:pb-0 flex items-start gap-3`):
    - Leading circular semantic icon badge (`w-7 h-7 rounded-full shrink-0 flex items-center justify-center`): e.g., `bg-emerald-50 text-emerald-600` (Issue closed), `bg-[#1D63ED]/10 text-[#1D63ED]` (PR/Comment), `bg-amber-50 text-amber-600` (Sprint updated).
    - Middle text block (`min-w-0 flex-1`): Bold event title (`text-xs font-semibold text-slate-900 truncate`) + muted target reference (`ENG-104: Refactor auth middleware`, `text-[11px] text-slate-500 truncate`).
    - Right timestamp: `text-[11px] text-slate-400 shrink-0 tabular-nums` (`2h ago`, `4h ago`).

### B. Upcoming Schedule / Sprint Milestones (`UpcomingMilestonesRail.tsx`)
- **Container:** `rounded-xl border border-slate-200 bg-white p-5 shadow-sm`
- **Header:** Left Lucide `CalendarClock` icon (`w-4 h-4 text-slate-500`) + `Upcoming` (`text-sm font-semibold text-slate-900`); right `View all >` link.
- **Split Date + Timeline Body (`grid grid-cols-12 gap-4 mt-4`):**
  - **Left Date Anchor (`col-span-3 flex flex-col items-center justify-start pt-1 border-r border-slate-100 pr-2`):**
    - Large day number (`text-2xl font-bold text-slate-900 tabular-nums leading-none`, e.g., `30`) + uppercase month (`text-xs font-medium text-slate-400 uppercase mt-1`, e.g., `DEC`).
  - **Right Event Stack (`col-span-9 space-y-3.5`):**
    - 3 compact engineering events (e.g., *Sprint 14 Planning*, *API v2 Release Freeze*, *Architecture Sync*).
    - Each item shows: 6px colored status dot (`bg-[#1D63ED]`, `bg-emerald-500`, `bg-amber-500`) + event title (`text-xs font-semibold text-slate-900`), time range (`text-[11px] text-slate-500 font-mono`), and compact location/context line with Lucide `Video` or `GitBranch` icon (`w-3 h-3 text-slate-400`).

## 5. States & Data Decoupling
- **Loading State:** Render matching `animate-pulse bg-slate-100 rounded-xl` skeletons across the 4 KPI cards, 2 chart cards, 4 project mini-cards, and right-rail feeds.
- **Empty State:** If a workspace has no projects or activity yet, render a clean centered empty prompt inside the card (`Lucide icon` + 1-line explanation + `#1D63ED` `+ Create Project` button).
- **Decoupled Data:** All sections consume typed props from a single `useDashboardData(selectedDate, scope)` hook so TanStack Query + ASP.NET Core endpoints can replace mock data cleanly later.
