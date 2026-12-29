# Project Overview

A project management web application specifically designed for software engineering teams to plan, organize, track, and manage their projects and tasks collaboratively.

**Frontend Technologies:** React.js, TypeScript, Vite, and Tailwind CSS.

The application is organized around workspaces, projects, issues, and backlogs. Workspaces provide an environment for organizing team activities, projects help teams manage their work, issues represent individual tasks and work items, and backlogs provide a space for organizing and prioritizing work before it is scheduled or assigned.

The main features of the application include:
- Authentication (accounts are invitation-only)
- Roles and permissions, held per workspace (a workspace is the organization)
- Dashboard
- Persistent application layout (sidebar and navigation)
- Settings
- Workspace management
- Project management
- My Issues
- All Issues
- Backlog management
- Teams
- Notifications
- Calendar
- Global search

This is currently the frontend aspect of the project. The application will eventually have a backend built with C# and ASP.NET Core, and a PostgreSQL database.

Build the frontend with future backend and database integration in mind. Maintain a clean separation between presentation, application logic, and data-access logic. Structure the application in a way that makes integrating backend APIs, handling persistent data, and extending application functionality easier when backend development begins.

## Commands

- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Type check and build: `npm run build`
- Lint code: `npm run lint`
- Run tests: `npm test`

## Architecture & Directory Map

The project follows a **feature-based architecture**. Organize code according to its responsibilities and keep feature-specific logic within its respective feature directory.

- `src/App/` - Handles the overall application setup and configuration. Contains the `providers/` and `routes/` directories, alongside `App.tsx`.
- `src/assets/` - Contains images, icons, and other static assets.
- `src/components/ui/` - Contains reusable UI primitives such as buttons, inputs, dialogs, and other basic interface elements.
- `src/components/layouts/` - Contains shared application layouts, sidebars, headers, and navigation components.
- `src/components/common/` - Contains reusable components that are not tied to a specific feature or limited to basic UI primitives.
- `src/features/` - Contains the various application features. Each feature should keep its related components, hooks, pages, services, constants, and types within its own directory where necessary.
- `src/hooks/` - Contains custom React hooks that are reusable across different features.
- `src/lib/` - Contains shared utility functions, helper logic, and library configurations used across the application.
- `src/styles/` - Contains global styling and the main CSS entry point for Tailwind CSS.

Avoid placing feature-specific logic in shared directories. Keep shared code genuinely reusable and feature-independent. Do not create every possible subdirectory in a feature by default; add folders only when they are needed.

## Design Guidelines

- Always read and follow `docs/DESIGN.md` when implementing or modifying frontend UI.
- Treat `docs/DESIGN.md` as the single source of truth for the application's visual identity, colours, typography, spacing, component styling, layouts, responsiveness and interaction patterns.
- Reuse existing components and established design patterns to maintain visual consistency.
- Do not introduce new design patterns or deviate from the established design system without a good reason.
- If a feature requires unique layouts or interactions, follow its feature-specific design documentation where available while maintaining the global design system.

## Coding Standards

- Use TypeScript strict mode and avoid `any`. Define appropriate types and interfaces where necessary.
- Style components exclusively with Tailwind CSS utility classes. Avoid creating separate custom CSS files for individual components.
- Prefer named exports over default exports for components.
- Keep components small, focused, and responsible for a single concern.
- Use meaningful and descriptive names for variables, functions, components, and files.
- Avoid unnecessary code duplication. Extract reusable logic and components where appropriate.
- Keep business logic separate from presentation logic where practical.
- Do not place API or data-fetching logic directly inside UI components. Keep data-access logic within the appropriate feature services.
- Use consistent naming conventions and follow the existing patterns in the codebase.
- Build responsive interfaces that work well across desktop, tablet, and mobile screen sizes.
- Follow accessibility best practices, including semantic HTML, appropriate labels, keyboard navigation, and sufficient color contrast.
- Icons: Use Lucide React (`lucide-react`) for all icons throughout the application. Avoid introducing other icon libraries.
- Charts: Use Recharts (`recharts`) for data visualization and charts. Avoid introducing alternative charting libraries.
- Data Management: Use TanStack Query for server-state management and API data fetching. Use React's built-in state management for local component state. Introduce Zustand for shared client-side state when necessary.
- Keep data-fetching and API communication logic separate from UI components. 
- Avoid tightly coupling components to mock data. Structure data handling so mock data can eventually be replaced with API responses.
- Forms: Use React Hook Form for form management and Zod for schema-based validation.
- Implement appropriate form validation and provide clear feedback for validation errors.
- Ensure forms handle loading, submission, success, and error states appropriately.
- Maintain consistent spacing, typography, colors, component styles, and interaction patterns throughout the application.
- Reuse existing components and design patterns before creating new ones.
- Permissions: Check permissions, never role names, with `useAccess().can(...)` or `RequirePermission` from `src/features/access/`. New permissions go in its `types.ts` and `permissionDetails.ts`. Frontend checks only control what is shown; the API must enforce the same permissions.

## Boundaries

- **Always:** Run `npm run lint` and `npm run build` to verify changes before finishing. Run tests when relevant.
- **Ask first:** Before installing new npm packages or modifying `vite.config.ts` or `tsconfig.json`.
- **Never:** Read, modify, or commit `.env` files or expose API keys, secrets, or other sensitive credentials in client-side code.
- **Always:** Inspect the existing codebase and understand the current implementation before making changes. Avoid unnecessarily rewriting existing code or introducing new architectural patterns without a good reason.
- **Never:** Make unrelated changes outside the scope of the requested task.
