## 1. Visual Identity & Colour Tokens
- **Aesthetic:** Crisp, clean, moderately dense SaaS workspace inspired by Linear and Notion. Use 1px borders, subtle off-white surfaces, soft pastel badges and minimal shadows. Prioritize clarity and efficient information presentation.
- **Primary Brand (`#1D63ED`):**
  - Primary CTA: `bg-[#1D63ED] hover:bg-[#1752C9] active:bg-[#1241A1] text-white`
  - Focus Ring: `focus-visible:ring-2 focus-visible:ring-[#1D63ED]/30`
  - Soft Brand Tint: `bg-[#1D63ED]/10 text-[#1D63ED]`
- **Favicon (`public/favicon.svg`):** The `BrandLogo` badge: a white Lucide `Layers` icon on a `#1D63ED` rounded square. Update it whenever the logo or brand colour changes.
- **Surfaces & Neutrals:**
  - Main Canvas: `bg-white`
  - Secondary Surface: `bg-[#F8F9FB]`
  - Hover: `bg-slate-50`
  - Borders: `border-slate-200/80`
  - Primary Text: `text-slate-900`; Secondary: `text-slate-600`; Muted: `text-slate-400`.
- **Typography:**
  - Font: Inter, sans-serif. Use JetBrains Mono for issue IDs, sprint numbers and technical identifiers.
  - Page Title: `text-2xl font-bold tracking-tight text-slate-900`
  - Section Header: `text-sm font-semibold text-slate-900`
  - Body/Table: `text-sm text-slate-600`
  - Muted Labels: `text-xs text-slate-400`
- Organize colours around reusable semantic tokens to support future dark mode. Implement light mode only unless requested.

## 2. Spacing & Layout
- Follow Tailwind's spacing scale consistently: `gap-1` for tight elements, `gap-2` for related elements, `gap-3` for component spacing, `gap-4` to `gap-6` for sections, and `gap-8` for major page sections.
- **Compact Desktop Scale:** From `lg`, the main canvas and all dialogs and drawers are about 10% smaller through the `density-compact` utility in `src/styles/`, which changes Tailwind's spacing and text variables: `text-2xl` 21px, `text-lg` 16px, `text-sm` 13px, `text-xs` 11px and `h-9` about 32px. The dashboard is 5% larger than that through `density-dashboard`. The sidebar, top bar, tablet and mobile keep the default sizes. Keep using the normal classes listed here, and avoid fixed values such as `h-[36px]`, which do not scale.
- Page Padding: Desktop `p-6`, Tablet `p-5`, Mobile `p-4`.
- Maintain consistent spacing, alignment and content hierarchy across pages.
- Avoid cramped layouts, excessive whitespace and unnecessary decorative elements.

## 3. Semantic Badges & Data Indicators
- Never use neon or unnecessarily saturated fills. Use soft pastel badges: `rounded-md px-2 py-0.5 text-xs font-medium inline-flex items-center gap-1.5`.
- **Workflow Status:** Backlog/To-do: `indigo-500`; In Progress: `amber-500`; In Review/QA: `purple-500`; Done: `emerald-500`; Canceled/Blocked: `rose-500`.
- **Project Status:** Planning: slate; In Progress: brand; On Hold: `amber-500`; Completed: `emerald-500`. Use the shared `ProjectStatusBadge`.
- **Priority:** Urgent/High: `bg-rose-50 text-rose-600`; Medium: `bg-amber-50 text-amber-600`; Low: `bg-sky-50 text-sky-600`. Include a matching 6px leading dot.
- **Overdue Dates:** `text-rose-600` with a leading `CircleAlert` icon and `Overdue` for screen readers. Use the shared `IssueDueDate` for issues.
- **Engineering Tags:** `bg-slate-100 text-slate-700 border border-slate-200/60`.
- Maintain consistent semantic colours throughout the application. Never rely on colour alone to communicate information.

## 4. Persistent Application Shell
- **Authentication Layout (Unauthenticated Routes):**
  - Use a full-screen split-screen layout.
  - Left Panel (60%): Full-height `bg-[#F9F8FF] border-r border-slate-200/80` panel with the application logo at the top, the brand illustration in the middle, and the tagline and value proposition at the bottom.
  - Right Panel (40%): White background, vertically centered authentication form at 65% of the panel width, consistent form spacing and padding.
  - Desktop (`lg` and up): Display both panels side by side. Tablet and Mobile: Hide the left panel and center the form at `max-w-md w-full` with the logo above it.
  - Maintain the same visual structure across login, registration and other authentication pages.
- **Authenticated Application Layout:**
  - **Sidebar:** `w-60`, collapsible to `w-16`, drawer below `lg`, `bg-[#F8F9FB] border-r border-slate-200/80 flex flex-col`. From top to bottom, separated by 1px dividers: logo and sidebar toggle, `WORKSPACE`, `PERSONAL` and `PROJECTS` navigation sections, and the user profile menu. Use the slim `scrollbar-slim` scrollbar for its scrollable area.
  - Navigation Headers: `text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-2.5`.
  - Navigation Links: `h-8 px-2.5 rounded-md text-sm flex items-center gap-2.5 text-slate-600 hover:bg-slate-200/50 transition-colors`.
  - Active Link: `bg-slate-200/70 text-slate-900 font-medium`.
  - **Top Utility Bar:** `h-12 border-b border-slate-200/80 px-6 bg-white flex items-center justify-between`. Left: Workspace switcher and breadcrumbs, preceded by a menu button below `lg`. Middle: Global search field, reduced to an icon button below `md`. Right: Quick-create and notifications, spaced with `gap-4` (`gap-2` on mobile).
  - **Main Canvas:** `flex-1 bg-white overflow-y-auto`. Maintain consistent page padding and content alignment.
- Keep the authenticated application shell consistent across all pages.

## 5. Shared Components & Libraries
- Build components directly with React, Tailwind CSS and semantic HTML. Headless accessibility primitives are permitted where necessary.
- Do not use shadcn/ui, Material UI or external CSS frameworks.
- **Icons:** Use Lucide React exclusively (`strokeWidth={1.75}`). Use `w-4 h-4` in buttons/tables and `w-5 h-5` in headers/navigation.
- **Charts:** Use Recharts exclusively. Wrap charts in `<ResponsiveContainer width="100%" height={240}>`. Primary series: `#1D63ED`; secondary series: `#94a3b8` or `#0EA5E9`. Use horizontal dashed gridlines (`stroke="#e2e8f0" strokeDasharray="3 3"`), `axisLine={false}` and 12px `#64748b` tick labels. Tooltips should use clean white cards with subtle borders and shadows.
- **Buttons:** Toolbar: `h-8`; Forms: `h-9`. Use `px-3 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors`. Disabled: `disabled:opacity-50 disabled:pointer-events-none`. 
- **Destructive CTA:** `bg-rose-600 hover:bg-rose-700 text-white`
- **Inputs/Selects:** Use the shared `Input`, `Select` and `Textarea` components. `h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D63ED] focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20`.
- **View Tabs:** Links in `h-11 px-3 text-sm font-medium` with a leading icon, on a `border-b border-slate-200/80` row. Current: `border-b-2 border-brand text-slate-900`; others: `text-slate-500 hover:text-slate-900`.
- **Avatars:** Use the shared `PersonAvatar` (28px, `bg-slate-200 text-slate-700` initials) and always give the person's name as text or for screen readers.
- **Cards:** `rounded-xl border border-slate-200 bg-white shadow-sm`. Use consistent padding and minimal shadows.

## 6. Tables & Data Presentation
- **Headers:** `h-10 bg-slate-50 text-xs font-medium text-slate-500`.
- **Rows:** `h-11` or `h-12`, `border-b border-slate-200/80`, `hover:bg-slate-50`.
- **Cells:** `text-sm text-slate-600`. Maintain consistent padding and alignment.
- **Grouped Lists:** Project and issue lists use the shared `GroupTable`: one collapsible group per status with a `bg-slate-50 rounded-md h-10` band (chevron, `w-1` bar in the status colour, name, count and `+`), then a borderless table with an icon in each heading. Fixed column widths keep the groups aligned. Leave out empty groups. Use the bordered `DataTable` for people, roles and search results.
- Avoid unnecessary vertical borders. Keep issue titles prominent and secondary information muted.
- Maintain consistent presentation of issue IDs, priorities, statuses and dates.
- Lists should follow the same spacing, typography and interaction standards as tables.
- Adapt tables to smaller screens through horizontal scrolling, column prioritization or alternative layouts.

## 7. Overlays & Interactive Elements
- **Modals/Dialogs:** Centered, `rounded-xl border border-slate-200 bg-white shadow-lg`, with clear titles, descriptions and footer actions.
- **Drawers:** Slide in from the right `w-full max-w-lg bg-white border-l border-slate-200 shadow-xl with a bg-slate-900/20 backdrop` for detailed issue and project information. Use the shared `Drawer`. Prefer issue drawers when users need to inspect or edit issues without leaving their current page.
- **Dropdowns/Popovers:** Compact, white backgrounds, subtle borders and shadows. Use popovers for lightweight contextual actions, not complex forms.
- **Confirmation Dialogs:** Use the shared `ConfirmDialog`. Required for destructive actions such as deleting projects, workspaces or issues.
- Support keyboard navigation, appropriate focus management and accessible dismissal behaviour.

## 8. Interaction & Feedback States
- Provide consistent hover, focus, active, selected and disabled states.
- **Loading:** Use `animate-pulse bg-slate-100 rounded-md` skeletons matching the dimensions of the content being loaded.
- **Empty States:** Centered Lucide icon (`w-8 h-8 text-slate-300`), concise explanation and appropriate primary CTA.
- **Error States:** Clear explanations and actionable recovery options.
- **Success States:** Concise confirmation messages or toast notifications.
- Use consistent toast positioning and semantic indicators for success, errors and informational feedback.
- Use subtle transitions and avoid unnecessary animations.

## 9. Responsive Design & Accessibility
- **Desktop:** Full sidebar, multi-column dashboard sections and standard table layouts.
- **Tablet:** Collapsible sidebar, adjusted spacing and flexible card layouts.
- **Mobile:** Navigation drawer, vertically stacked sections, adapted tables and viewport-friendly forms, dialogs and drawers.
- Use responsive Tailwind utilities and flexible layouts. Avoid fixed widths that cause horizontal overflow.
- Use semantic HTML, appropriate labels, keyboard navigation, visible focus indicators and sufficient colour contrast.
- Ensure interactive controls have accessible names and usable touch targets.

## 10. Data & Design Guardrails
- Keep mock data structurally consistent with expected future API responses. Avoid tightly coupling UI components to mock data.
- Maintain consistent loading, empty, error and success states across features.
- Never use black (`#000` / `bg-zinc-900`) for primary action buttons; always use `#1D63ED`.
- Never introduce additional icon or chart libraries.
- Never create individual custom `.css` files for components.
- Avoid inline `style={{}}` except where required by library APIs such as Recharts.
- Avoid excessive gradients, heavy shadows, unnecessary animations and decorative elements.
- Reuse existing components and design patterns before creating new ones.
- Prioritize accessibility, readability, consistency and usability over visual complexity.