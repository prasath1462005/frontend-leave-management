# Leave Management UI Folder Structure

This file explains the main folder structure of the `leavemanagement_final_v2` project in a simple, presentation-friendly way.

## Root Level

```text
leavemanagement_final_v2/
|-- src/
|-- public/ or static entry files
|-- package.json
|-- package-lock.json
|-- vite.config.js
|-- index.html
|-- dist/
|-- node_modules/
```

## What Each Root Item Means

- `src/`: Main application source code. This is the most important folder in the project.
- `package.json`: Project metadata, dependencies, and scripts like `npm run dev` and `npm run build`.
- `package-lock.json`: Locked dependency versions for consistent installs.
- `vite.config.js`: Vite bundler configuration.
- `index.html`: Entry HTML file loaded by Vite.
- `dist/`: Production build output generated after running the build command.
- `node_modules/`: Installed packages used by the project.

## `src/` Folder Overview

```text
src/
|-- app/
|-- assets/
|-- components/
|-- features/
|-- hooks/
|-- layouts/
|-- api/
|-- styles/
|-- utils/
|-- api/        (currently minimal or reserved)
|-- pages/      (currently minimal or reserved)
|-- App.jsx
|-- main.jsx
```

## `src/` Folder Explanation

- `main.jsx`: Application entry point. It mounts React and wraps the app with Redux `Provider`.
- `App.jsx`: Top-level app component. It loads the router and restores the logged-in user if a token exists.
- `app/`: Core app configuration like routing, store setup, reducer combination, and role-based redirect logic.
- `assets/`: Static assets such as images and logos.
- `components/`: Reusable shared UI and layout components.
- `features/`: Business modules grouped by domain like auth, admin, manager, employee, dashboard, files, leave, shift, and task.
- `hooks/`: Reusable custom hooks, especially Redux helper hooks.
- `layouts/`: Shared application layout wrappers such as `AppShell`.
- `api/`: Shared API-layer files such as Axios configuration.
- `styles/`: Global stylesheet files.
- `utils/`: Small helper functions such as formatters.
- `api/`: Reserved space for API-layer organization if needed later.
- `pages/`: Reserved space for page-level components if the team wants a page-based structure later.

## `src/app/`

```text
src/app/
|-- store.js
|-- rootReducer.js
|-- routes.jsx
|-- RoleHomeRedirect.jsx
```

- `store.js`: Creates the Redux store.
- `rootReducer.js`: Combines reducers, currently including `auth` and `dashboard`.
- `routes.jsx`: Defines all route paths for admin, manager, employee, and login screens.
- `RoleHomeRedirect.jsx`: Sends users to the correct home route based on their login state and role.

## `src/components/`

```text
src/components/
|-- common/
|   |-- ProtectedRoute.jsx
|-- icons/
|   |-- AppIcon.jsx
|-- layout/
|   |-- AppHeader.jsx
|   |-- AppSidebar.jsx
|-- ui/
|   |-- Button.jsx
|   |-- Input.jsx
|   |-- SectionCard.jsx
|   |-- StatCard.jsx
```

- `common/`: Components shared across multiple features. Example: route protection.
- `icons/`: Shared icon-related UI pieces.
- `layout/`: Common structural parts used across screens like the header and sidebar.
- `ui/`: Generic reusable UI building blocks like buttons, inputs, and cards.

## `src/features/`

This is the most important architectural folder. The project mainly follows a feature-based structure.

```text
src/features/
|-- admin/
|-- auth/
|-- communication/
|-- dashboard/
|-- employee/
|-- files/
|-- leave/
|-- manager/
|-- profile/
|-- shift/
|-- task/
```

### Feature Folder Pattern

Many features follow this internal pattern:

```text
feature-name/
|-- components/
|-- services/
|-- slices/
|-- utils/
```

### Feature Explanations

- `auth/`: Login flow, auth service, auth Redux slice, and dashboard path helpers.
- `admin/`: Admin screens like employee management, leave policies, leave tracking, and reports.
- `manager/`: Manager screens like dashboard, leave calendar, shift allocation, tasks, team files, personal files, and manager profile.
- `employee/`: Employee dashboard and employee profile screens.
- `dashboard/`: Dashboard-related services, slice, and role dashboard pages.
- `profile/`: Profile screens and profile service.
- `communication/`: Notification and broadcast logic.
- `files/`: File-related API/service logic.
- `leave/`: Leave-related service logic.
- `shift/`: Shift-related service logic.
- `task/`: Task-related service logic.

## `src/layouts/`

```text
src/layouts/
|-- AppShell.jsx
```

- `AppShell.jsx`: Main authenticated layout that combines the header, sidebar, page content area, notifications, and logout flow.

## `src/hooks/`

```text
src/hooks/
|-- redux.js
```

- `redux.js`: Custom typed/helper hooks for Redux usage, usually to simplify dispatch and selector access.

## `src/api/`

```text
src/api/
|-- axios.js
```

- `axios.js`: Shared Axios configuration for API calls.

## `src/styles/`

```text
src/styles/
|-- globals.css
```

- `globals.css`: Global styling for the application.

## `src/utils/`

```text
src/utils/
|-- formatters.js
```

- `formatters.js`: Shared formatting helpers, for example date and time formatting.

## Architecture Summary

This project is mainly built with:

- `Vite` for build and development tooling
- `React` for UI rendering
- `React Router` for route handling
- `Redux Toolkit` for state management
- `Axios` for API communication

The biggest design choice in this project is the feature-based organization inside `src/features`, supported by shared folders like `components`, `layouts`, `api`, and `utils`.
