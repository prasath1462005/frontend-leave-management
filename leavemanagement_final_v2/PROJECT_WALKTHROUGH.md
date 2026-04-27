# Leave Management UI Project Walkthrough

This document is an updated walkthrough of the current project structure and flow.

## 1. Project Overview

This is a React + Vite leave management frontend with role-based access for:

- `ADMIN`
- `MANAGER`
- `EMPLOYEE`

The app uses:

- React
- React Router
- Redux Toolkit
- Axios
- CSS

The codebase follows a feature-based structure, so most business logic lives inside `src/features`.

## 2. App Startup Flow

The startup path is:

```text
index.html -> src/main.jsx -> src/App.jsx -> src/app/routes.jsx
```

### `src/main.jsx`

This file mounts the React app and wraps it with the Redux `Provider`.

### `src/App.jsx`

This file renders the router and restores the logged-in user when:

- a token already exists
- but the user profile is not yet loaded

It does this by dispatching `fetchCurrentUser()` from the auth slice.

## 3. Global State Management

Redux store setup is in:

- `src/app/store.js`
- `src/app/rootReducer.js`

### Current Redux slices

- `auth`
- `dashboard`
- `admin`
- `manager`
- `profile`
- `communication`

### What they handle

- `auth`: token, role, employee id, profile, login state
- `dashboard`: dashboard data
- `admin`: admin feature state
- `manager`: manager calendar, leave handling, and related flows
- `profile`: profile edit/update state
- `communication`: notifications, unread count, broadcasts

## 4. Authentication Flow

Authentication logic mainly lives in:

- `src/features/auth/slices/authSlice.js`
- `src/features/auth/services/authService.js`
- `src/api/axios.js`

### Login flow

1. User submits credentials from the login page.
2. `authService.login()` sends a request to `/auth/login`.
3. The response is normalized so the app always gets:
   - `token`
   - `roleName`
   - `userId`
   - `empId`
   - `profile`
4. Redux stores the auth data.
5. Auth is persisted in `localStorage` or `sessionStorage` based on `rememberSession`.

### Refresh flow

When the page reloads:

- stored auth is read back from storage
- `App.jsx` checks whether a token exists
- if profile data is missing, it fetches `/auth/me`

## 5. Routing and Role Protection

Routes are defined in `src/app/routes.jsx`.

### Public routes

- `/`
- `/login`

### Protected route groups

- `/admin/*`
- `/manager/*`
- `/employee/*`

Each protected area is wrapped like this:

```jsx
<ProtectedRoute allowedRoles={["ROLE"]}>
  <AppShell />
</ProtectedRoute>
```

`ProtectedRoute` ensures:

- the user is logged in
- the user only accesses pages allowed for their role

If the route is not allowed, the user is redirected to the correct dashboard.

## 6. Role Redirect Logic

These files control where users land:

- `src/app/RoleHomeRedirect.jsx`
- `src/features/auth/utils/getDashboardPath.js`

They decide whether the user should go to:

- `/admin`
- `/manager`
- `/employee`
- or `/login`

## 7. Shared Authenticated Layout

All logged-in pages render inside `src/layouts/AppShell.jsx`.

`AppShell` is the main shared layout for all roles.

### Responsibilities of `AppShell`

- renders `AppHeader`
- renders `AppSidebar`
- renders current page with `Outlet`
- builds role-specific navigation items
- loads and displays notifications
- shows unread counts
- loads active broadcasts
- supports mark-as-read actions
- allows broadcast creation for supported roles
- handles logout

### Role-based sidebar navigation

#### Admin

- Dashboard
- Employee Manage
- Report Tracking
- Leave Tracking
- Leave Policy
- My Profile

#### Manager

- Dashboard
- Leave Calendar
- Shift Allocation
- Task Allocation
- Team Files
- Personal Files
- My Profile

#### Employee

- Dashboard
- My Leaves
- My Calendar
- My Shift
- My Tasks
- My Files
- My Profile

## 8. Current Route Map

### Admin routes

- `/admin`
- `/admin/employees`
- `/admin/leave-policies`
- `/admin/leave-tracking`
- `/admin/reports`
- `/admin/reports/:empId`
- `/admin/profile`

### Manager routes

- `/manager`
- `/manager/calendar`
- `/manager/shifts`
- `/manager/tasks`
- `/manager/team-files`
- `/manager/my-files`
- `/manager/profile`

### Employee routes

- `/employee`
- `/employee/leaves`
- `/employee/calendar`
- `/employee/shifts`
- `/employee/tasks`
- `/employee/files`
- `/employee/profile`

## 9. Feature-Based Folder Design

Main feature folders:

- `src/features/auth`
- `src/features/admin`
- `src/features/dashboard`
- `src/features/manager`
- `src/features/employee`
- `src/features/profile`
- `src/features/communication`
- `src/features/files`
- `src/features/leave`
- `src/features/shift`
- `src/features/task`

This keeps related components, slices, and services close to each other.

## 10. Service Layer Pattern

The project uses services to keep API calls outside UI components.

Examples:

- `authService`
- `adminService`
- `managerService`
- `employeeService`
- `dashboardService`
- `leaveService`
- `shiftService`
- `taskService`
- `fileService`
- `profileService`
- `communicationService`

This makes components easier to read because they focus more on rendering and state flow.

## 11. Employee Module Walkthrough

The employee feature now includes more than just dashboard and profile.

### Main employee pages

- `EmployeeDashboardPage`
- `EmployeeLeavesPage`
- `EmployeeCalendarPage`
- `EmployeeShiftPage`
- `EmployeeTasksPage`
- `EmployeeFilesPage`
- `EmployeeProfilePage`

### Employee service

`src/features/employee/services/employeeService.js` acts like a facade over other domain services.

It connects employee pages to:

- dashboard data
- leave requests and balances
- tasks
- shifts
- files
- profile updates

That means employee screens do not call all low-level services directly.

## 12. Employee Calendar Page Walkthrough

File:

- `src/features/employee/components/EmployeeCalendarPage.jsx`

This page is one of the most important employee screens because it merges data from multiple backend sources into a single calendar.

### Main goal

The page shows the employee's:

- leave days
- shifts
- task due dates

all on the same calendar.

### Data sources used

On load, the page calls:

- `employeeService.getLeaveRequests(employeeEmpId)`
- `employeeService.getShifts(employeeEmpId)`
- `employeeService.getTasks(employeeEmpId)`

These are fetched together using `Promise.allSettled()`.

That design is useful because:

- one failed request does not always break the whole page
- shifts can still be shown even if leave or task data fails

### How employee identity is resolved

The page reads:

- `state.auth.profile`
- `state.auth.empId`

Then it resolves the real employee id using:

- `profile.empId`
- `profile.employeeId`
- fallback to auth `empId`

### How calendar data is normalized

The page contains helper functions for:

- converting different date formats into one `YYYY-MM-DD` key
- turning leave ranges into daily calendar entries
- normalizing possible shift response shapes
- formatting shift times
- prettifying task and leave status text

This matters because backend payloads are not always in one exact shape.

### How events are built

All records are converted into a single `Map` called `eventsByDate`.

Each date key stores an array of events.

There are three event types:

- `leave`
- `shift`
- `task`

#### Leave events

For every leave request:

- the code expands `startDate` to `endDate`
- each day gets its own event entry

#### Shift events

For every shift:

- the shift date becomes a date key
- the label uses shift name
- the detail usually shows `startTime - endTime`
- status becomes `Completed`, `Today`, or `Upcoming`

#### Task events

For every task:

- done tasks are excluded
- the due date becomes the date key
- the event stores title, priority, description, and status

### Event ordering

After building the map, events are sorted in this order:

1. shift
2. leave
3. task

So shift information appears first inside the UI.

### View modes

The page supports:

- `month`
- `week`
- `day`

### Month view

Month view builds a 42-cell calendar grid.

Each cell shows:

- day number
- current shift or `No Shift`
- up to two more leave/task chips
- a `+more` indicator when needed

Clicking a date switches to day view.

### Week view

Week view shows seven cards, one for each day in the selected week.

Each card displays:

- weekday
- date
- shift
- task/leave entries
- empty state if no events exist

### Day view

Day view shows detailed information for the selected date.

It separates content into:

- tasks on that date
- leave on that date
- shift details on that date

For shifts it can show:

- shift name
- time range
- employee name
- assigned by
- status
- notes

### Summary cards

At the top of the page, summary pills show:

- leave count for the current month
- shift count for the current month
- task count for the current month
- today's shift label

### Error handling

The page handles several cases:

- missing employee id
- shift API failure
- partial data failure
- complete load failure

This is why the page can still show useful calendar data even when every API does not succeed.

## 13. Manager Calendar Walkthrough

File:

- `src/features/manager/components/ManagerLeaveCalendarPage.jsx`

This page is manager-focused and different from the employee calendar.

### Main purpose

It helps the manager:

- view team leave requests on calendar dates
- inspect employee leave details
- approve or reject leave requests

So the manager calendar is mainly for leave administration, while the employee calendar is for personal planning.

## 14. Communication and Notifications

Communication state is managed by:

- `src/features/communication/slices/communicationSlice.js`

### Supported actions

- fetch notifications
- fetch unread count
- fetch active broadcasts
- mark one notification as read
- mark all notifications as read
- create broadcast

`AppShell` uses this slice so notifications are available across the protected app, not inside only one page.

## 15. Shared Infrastructure

Useful shared folders:

- `src/api/axios.js`
- `src/hooks/redux.js`
- `src/components/common`
- `src/components/layout`
- `src/components/ui`
- `src/utils/formatters.js`
- `src/styles/globals.css`

### Why they matter

- `api/axios.js` centralizes backend communication
- `hooks/redux.js` provides reusable Redux hooks
- `components/common` contains reusable app behaviors
- `components/layout` contains shell-level pieces
- `components/ui` contains reusable presentational components
- `utils/formatters.js` keeps formatting logic out of pages

## 16. End-to-End Flow

Here is the current high-level app flow:

```text
User opens app
-> React starts in main.jsx
-> App.jsx restores auth if token exists
-> router checks the current path
-> ProtectedRoute verifies login and role
-> AppShell renders header, sidebar, notifications, and outlet
-> selected role page loads
-> page-specific service calls fetch backend data
-> UI renders role-specific screens
```

## 17. Short Explanation For Viva Or Demo

You can explain the project like this:

`This is a React and Vite based leave management frontend with role-based dashboards for admin, manager, and employee users. Routing is handled with React Router, global state is managed with Redux Toolkit, and backend communication is separated into service modules using Axios. Protected pages render inside a shared AppShell that provides navigation, notifications, broadcasts, and logout. The employee side now includes a calendar page that combines leave requests, shifts, and tasks into month, week, and day views, while the manager side includes a leave calendar for reviewing and approving team leave requests.`

## 18. Best Reading Order

If you want to study the project again from scratch, follow this order:

1. `src/main.jsx`
2. `src/App.jsx`
3. `src/app/store.js`
4. `src/app/rootReducer.js`
5. `src/app/routes.jsx`
6. `src/components/common/ProtectedRoute.jsx`
7. `src/app/RoleHomeRedirect.jsx`
8. `src/layouts/AppShell.jsx`
9. `src/features/auth/slices/authSlice.js`
10. `src/features/auth/services/authService.js`
11. `src/features/communication/slices/communicationSlice.js`
12. `src/features/employee/services/employeeService.js`
13. `src/features/employee/components/EmployeeCalendarPage.jsx`

## 19. Final Note

Compared with the earlier version of the walkthrough, the current project has:

- a larger employee module
- more Redux slices
- shared notification and broadcast handling
- a richer employee calendar page
- clearer service-layer separation across features

So this updated document should match the current code more closely.
