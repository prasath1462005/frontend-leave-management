# Frontend Data Workflow Guide

This file explains how data moves through the frontend in this project.

The goal is to help you answer questions like:
- Which page loads this data?
- Which API endpoint is called?
- Which service function is used?
- Is the data stored in Redux or only inside the page?
- Which file should I debug if something is not showing?

## 1. High-Level Architecture

Most features follow this flow:

`Route -> Page -> Service or Redux thunk -> axios API client -> Backend -> State -> UI render`

Main files:
- Routes: [src/app/routes.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/routes.jsx:1)
- Store: [src/app/store.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/store.js:1)
- Root reducer: [src/app/rootReducer.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/rootReducer.js:1)
- Shared API client: [src/api/axios.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/api/axios.js:1)
- Redux hooks: [src/hooks/redux.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/hooks/redux.js:1)

## 1.1 How The Project Starts

If you want to know how the app starts from zero, follow this order:

### Step 1: `index.html`

Vite loads:
- [index.html](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/index.html:1)

That file contains the root DOM element:
- `<div id="root"></div>`

### Step 2: `main.jsx`

React starts in:
- [src/main.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/main.jsx:1)

What happens there:
- React finds `document.getElementById("root")`
- creates the React root
- wraps the app in Redux `<Provider store={store}>`
- renders `<App />`

So this is the first true frontend entry point.

Flow:

`index.html -> main.jsx -> Provider(store) -> App`

### Step 3: `App.jsx`

Then React renders:
- [src/App.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/App.jsx:1)

What `App.jsx` does:
- reads `token` and `profile` from Redux auth state
- if a token exists but profile is missing, it dispatches `fetchCurrentUser()`
- renders `<RouterProvider router={router} />`

So `App.jsx` is the bridge between:
- app startup
- auth restoration
- router rendering

Flow:

`App -> maybe fetchCurrentUser -> RouterProvider -> routes.jsx`

### Step 4: Router decides first screen

The router is defined in:
- [src/app/routes.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/routes.jsx:1)

The root route is:

```jsx
{
  path: "/",
  element: <RoleHomeRedirect />,
}
```

That means when the app opens at `/`, it does not directly render a page like dashboard or login.
It first renders:
- [src/app/RoleHomeRedirect.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/RoleHomeRedirect.jsx:1)

### Step 5: Why login page shows first automatically

`RoleHomeRedirect.jsx` checks Redux auth state:
- if there is no token -> redirect to `/login`
- if token exists -> redirect to dashboard based on role

Logic:

```jsx
if (!token) {
  return <Navigate to="/login" replace />;
}

return <Navigate to={getDashboardPath(roleName)} replace />;
```

So the login page appears first because:
1. app starts
2. router opens `/`
3. `/` renders `RoleHomeRedirect`
4. `RoleHomeRedirect` sees no token
5. it redirects to `/login`
6. `/login` route renders `LoginPage`

Full startup flow when user is not logged in:

`index.html -> main.jsx -> App.jsx -> RouterProvider -> "/" -> RoleHomeRedirect -> "/login" -> LoginPage`

Full startup flow when user is already logged in:

`index.html -> main.jsx -> App.jsx -> RouterProvider -> "/" -> RoleHomeRedirect -> role dashboard`

### Step 6: What happens if token exists in storage

Redux auth state is initialized in:
- [src/features/auth/slices/authSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/slices/authSlice.js:1)

That slice reads stored auth data during initialization:
- `leave_auth`
- `leave_token`
- `keepLoggedIn`

So on refresh:
- if token/profile are already in storage, Redux starts with them
- `RoleHomeRedirect` can send the user directly to their dashboard
- if token exists but profile is missing, `App.jsx` dispatches `fetchCurrentUser()`

This is why the app can reopen already logged in.

## 2. Route to Page

Every screen starts in the router.

Example routes:
- `/login` -> `LoginPage`
- `/admin/leave-policies` -> `LeavePoliciesPage`
- `/employee/leaves` -> `EmployeeLeavesPage`
- `/employee/calendar` -> `EmployeeCalendarPage`
- `/employee/shifts` -> `EmployeeShiftPage`
- `/manager/shifts` -> `ManagerShiftPage`

See: [src/app/routes.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/routes.jsx:1)

Protected pages go through:
- [src/components/common/ProtectedRoute.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/components/common/ProtectedRoute.jsx:1)

That file:
- reads auth state from Redux
- checks token and role
- redirects to login if not authenticated
- redirects to the correct dashboard if the role is wrong

## 3. Layout Layer

After route protection, most pages render inside:
- [src/layouts/AppShell.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/layouts/AppShell.jsx:1)

`AppShell` is responsible for:
- header
- sidebar navigation
- logout
- notification center
- rendering the active page through `<Outlet />`

So if navigation, notification, or logout behavior is broken, check `AppShell`.

## 4. API Layer

All HTTP calls go through:
- [src/api/axios.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/api/axios.js:1)

This file does 3 important things:

### 4.1 Adds the auth token

Before every request, it reads:
- `leave_token` from `localStorage` or `sessionStorage`

Then it sets:
- `Authorization: Bearer <token>`

### 4.2 Unwraps backend response shape

If backend returns:

```json
{
  "status": "success",
  "message": "Loaded",
  "data": [...]
}
```

the interceptor changes `response.data` to only:

```json
[...]
```

So inside services, most code can simply use:
- `response.data`

### 4.3 Clears auth on 401

If backend responds with `401`, the frontend clears stored auth data.

## 5. Where State Lives

This project uses 2 state styles.

### 5.1 Redux state

Used for:
- auth/session
- dashboards
- admin feature data
- manager feature data
- profile feedback
- communication/notifications

Root reducer:
- [src/app/rootReducer.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/rootReducer.js:1)

Redux slices:
- auth: [src/features/auth/slices/authSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/slices/authSlice.js:1)
- dashboard: [src/features/dashboard/slices/dashboardSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/dashboard/slices/dashboardSlice.js:1)
- admin: [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)
- manager: [src/features/manager/slices/managerSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/slices/managerSlice.js:1)
- profile: [src/features/profile/slices/profileSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/profile/slices/profileSlice.js:1)

### 5.2 Local page state with `useState`

Used for page-specific data where Redux is not necessary.

Examples:
- employee leave page
- employee shift page
- employee calendar page

These pages fetch data directly through service files and store it locally inside the component.

## 6. Auth Workflow

Main files:
- Page/components: `LoginPage`, `LoginForm`
- Slice: [src/features/auth/slices/authSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/slices/authSlice.js:1)
- Service: [src/features/auth/services/authService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/services/authService.js:1)

Flow:
1. User enters credentials on login page.
2. UI dispatches `login`.
3. `login` thunk calls `authService.login`.
4. `authService.login` calls `POST /auth/login`.
5. Response is normalized:
   - token
   - roleName
   - userId
   - empId
   - profile
6. `authSlice` stores it in Redux.
7. `authSlice` also persists it in browser storage.
8. Protected routes and `AppShell` start using that state.

Important files:
- Login thunk: [src/features/auth/slices/authSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/slices/authSlice.js:37)
- Auth normalization: [src/features/auth/services/authService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/services/authService.js:12)

Stored browser keys:
- `leave_auth`
- `leave_token`
- `keepLoggedIn`

## 7. Service Layer Pattern

Services are thin wrappers around API calls.

Examples:
- auth: [src/features/auth/services/authService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/services/authService.js:1)
- leave: [src/features/leave/services/leaveService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/leave/services/leaveService.js:1)
- admin: [src/features/admin/services/adminService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/services/adminService.js:1)
- manager: [src/features/manager/services/managerService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/services/managerService.js:1)
- employee: [src/features/employee/services/employeeService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/services/employeeService.js:1)

Important idea:
- `employeeService` and `managerService` often compose lower-level services instead of owning raw API calls themselves.

Example:
- `employeeService.getLeaveBalances` delegates to `leaveService.getLeaveBalances`
- `employeeService.getLeavePolicies` delegates to `adminService.getLeavePolicies`

## 8. Redux Thunk Pattern

Used mostly in admin and manager features.

General flow:
1. Page dispatches thunk
2. Thunk calls service
3. Slice handles:
   - `pending`
   - `fulfilled`
   - `rejected`
4. Page reads updated Redux state with `useAppSelector`

See:
- [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)
- [src/features/dashboard/slices/dashboardSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/dashboard/slices/dashboardSlice.js:1)

## 9. Local State Pattern

Used mostly in employee pages.

General flow:
1. Page mounts
2. `useEffect` runs a local async function
3. That function calls service methods directly
4. Results are stored in component state via `setState`
5. UI renders from local state

Example:
- [src/features/employee/pages/EmployeeLeavesPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/pages/EmployeeLeavesPage.jsx:1)

## 10. Feature-by-Feature Workflow

### 10.1 Employee: My Leaves

Files:
- Page: [src/features/employee/pages/EmployeeLeavesPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/pages/EmployeeLeavesPage.jsx:1)
- Service: [src/features/employee/services/employeeService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/services/employeeService.js:1)
- Lower-level leave API: [src/features/leave/services/leaveService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/leave/services/leaveService.js:1)
- Shared leave policy API: [src/features/admin/services/adminService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/services/adminService.js:1)

Flow on page load:
1. Page gets `employeeEmpId` from auth Redux state.
2. `loadData()` runs inside `useEffect`.
3. It calls:
   - `employeeService.getLeaveBalances(employeeEmpId)`
   - `employeeService.getLeavePolicies()`
   - `employeeService.getLeaveRequests(employeeEmpId)`
   - `employeeService.getLeaveHistory(employeeEmpId)`
4. Results are stored in local state:
   - `balances`
   - `policies`
   - `requests`
   - `history`
5. `useMemo` creates `balanceSummary` by merging policy list with employee balances.
6. UI renders:
   - leave balance cards
   - leave type dropdown
   - requests table
   - history table

Where stored:
- local component state only

Create leave request flow:
1. User fills form
2. `handleCreateLeave` calls `employeeService.createLeaveRequest`
3. That delegates to `leaveService.createLeaveRequest`
4. API call: `POST /leave-requests`
5. On success, page reloads all leave data

### 10.2 Employee: My Shift

Files:
- Page: [src/features/employee/pages/EmployeeShiftPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/pages/EmployeeShiftPage.jsx:1)
- Service: [src/features/employee/services/employeeService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/services/employeeService.js:1)
- Lower-level shift API: [src/features/shift/services/shiftService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/shift/services/shiftService.js:1)

Flow:
1. Page gets employee ID from auth state.
2. `useEffect` calls `employeeService.getShifts(employeeEmpId)`.
3. That delegates to `shiftService.getEmployeeShifts(empId)`.
4. API call: `GET /shift-assignments/employee/{employeeId}`
5. Result is stored in local `shifts` state.
6. `shiftMap` is created with `useMemo`.
7. UI builds:
   - today's shift
   - weekly cards
   - monthly table

Where stored:
- local component state only

### 10.3 Employee: My Calendar

Files:
- Page: [src/features/employee/pages/EmployeeCalendarPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/pages/EmployeeCalendarPage.jsx:1)
- Service: [src/features/employee/services/employeeService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/services/employeeService.js:1)

Flow:
1. Page gets employee ID from auth state.
2. `useEffect` loads 3 sources in parallel:
   - leave requests
   - shifts
   - tasks
3. Results are merged into `eventsByDate`
4. Each date in the calendar gets:
   - shift events
   - leave events
   - task events
5. Month, week, and day views all render from the same merged structure.

Where stored:
- local component state only

### 10.4 Admin: Leave Policies

Files:
- Page: [src/features/admin/pages/LeavePoliciesPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/pages/LeavePoliciesPage.jsx:1)
- Slice: [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)
- Service: [src/features/admin/services/adminService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/services/adminService.js:1)

Flow:
1. Page mounts
2. `useEffect` dispatches `fetchLeavePolicies()`
3. Thunk calls `adminService.getLeavePolicies()`
4. API call: `GET /leave-policies`
5. Slice stores result in `state.admin.leavePolicies.items`
6. Page reads that via `useAppSelector`
7. UI renders policy list and stats

Where stored:
- Redux `state.admin.leavePolicies`

Create/update/delete:
1. Page dispatches thunk
2. Thunk calls service
3. Backend saves data
4. Page fetches policies again to refresh list

### 10.5 Admin: Leave Tracking

Files:
- Page: [src/features/admin/pages/LeaveTrackingPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/pages/LeaveTrackingPage.jsx:1)
- Slice: [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)

Flow:
1. Page dispatches `fetchLeaveTrackingEmployees({ page, limit, search })`
2. Thunk calls employee API through `adminService.getEmployees`
3. Employee list is stored in `state.admin.leaveTracking.pageData`
4. When admin clicks an employee, page dispatches `fetchEmployeeLeaveDetails(employee)`
5. Thunk loads:
   - leave balances
   - leave requests
6. Slice stores:
   - `selectedEmployee`
   - `balances`
   - `history`
7. Page merges balance rows with policy list and renders details

Where stored:
- Redux `state.admin.leaveTracking`

### 10.6 Admin: Reports

Files:
- Page list: [src/features/admin/pages/ReportsPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/pages/ReportsPage.jsx:1)
- Detail page: [src/features/admin/pages/EmployeeReportDetailPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/pages/EmployeeReportDetailPage.jsx:1)
- Slice: [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)

List flow:
1. Page dispatches `fetchReportEmployees`
2. Slice stores employee page data
3. Page dispatches `fetchEmployeeMetrics(employees)`
4. Thunk fetches analytics per employee
5. Slice stores in `metricsByEmployee`

Detail flow:
1. Route `/admin/reports/:empId`
2. Page dispatches `fetchEmployeeAnalytics(empId)`
3. Slice stores analytics in `state.admin.reports.analytics`
4. Page renders KPI cards, charts, and breakdown table

Where stored:
- Redux `state.admin.reports`

### 10.7 Manager: Dashboard

Files:
- Slice: [src/features/dashboard/slices/dashboardSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/dashboard/slices/dashboardSlice.js:1)
- Service: [src/features/dashboard/services/dashboardService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/dashboard/services/dashboardService.js:1)

Flow:
1. Page dispatches `fetchManagerDashboard({ empId, force })`
2. Thunk calls `dashboardService.getManagerDashboard`
3. Service may return cached data unless `force` is true
4. API call: `GET /dashboard/manager/{empId}`
5. Slice stores result in `state.dashboard.manager.data`

Where stored:
- Redux `state.dashboard.manager`

### 10.8 Manager: Shift Allocation

Files:
- Page: [src/features/manager/pages/ManagerShiftPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/pages/ManagerShiftPage.jsx:1)
- Slice: [src/features/manager/slices/managerSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/slices/managerSlice.js:1)
- Service: [src/features/manager/services/managerService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/services/managerService.js:1)

Flow:
1. Page gets `managerEmpId` from auth state
2. Page dispatches `fetchManagerShiftData(managerEmpId)`
3. Thunk loads:
   - shift roster
   - employee options
4. Thunk filters employees belonging to that manager
5. Thunk builds `rosterMap`
6. Slice stores:
   - `employees`
   - `rosterMap`
7. Page renders shift select boxes
8. When manager changes a select, page dispatches `setManagerRosterMap`
9. On save, page dispatches `saveManagerShiftRoster(payload)`
10. Backend saves assignments
11. Page reloads roster

Where stored:
- Redux `state.manager.shifts`

## 11. How to Debug a Feature

When something is not showing, follow this order:

1. Find the route in [src/app/routes.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/app/routes.jsx:1)
2. Open the page file
3. Check whether it uses:
   - local `useState`
   - or Redux `dispatch/useSelector`
4. If Redux:
   - open the slice
   - find the thunk
   - see which service it calls
5. Open the service
6. See which API endpoint is called
7. Verify where the response is stored
8. Return to JSX and see which variable is rendered

## 12. Quick Recognition Rules

### If you see this:

```js
dispatch(fetchSomething())
```

it usually means:
- data will go into Redux

### If you see this:

```js
const [items, setItems] = useState([]);
const data = await service.getSomething();
setItems(data);
```

it usually means:
- data stays local to the page

### If you see this:

```js
const profile = useAppSelector((state) => state.auth.profile);
```

it means:
- this page depends on globally stored auth/session data

## 13. Where To Learn Next

Best learning order in this repo:
1. `auth` flow
2. one employee page with local state
3. one admin page with Redux
4. one manager page with Redux + composed services

Recommended files to study:
- [src/features/auth/slices/authSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/slices/authSlice.js:1)
- [src/features/auth/services/authService.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/auth/services/authService.js:1)
- [src/features/employee/pages/EmployeeLeavesPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/employee/pages/EmployeeLeavesPage.jsx:1)
- [src/features/admin/pages/LeavePoliciesPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/pages/LeavePoliciesPage.jsx:1)
- [src/features/admin/slices/adminSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/admin/slices/adminSlice.js:1)
- [src/features/manager/pages/ManagerShiftPage.jsx](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/pages/ManagerShiftPage.jsx:1)
- [src/features/manager/slices/managerSlice.js](/d:/Downloads/leavemanagement_ui3/leavemanagement_final_v2/src/features/manager/slices/managerSlice.js:1)

## 14. Final Summary

Think of this frontend in layers:

- `routes.jsx` decides which page opens
- `ProtectedRoute` decides whether the user is allowed
- `AppShell` provides app layout
- page files decide what data is needed
- service files decide which API to call
- `axios.js` sends the HTTP request
- Redux slices or local state store the result
- JSX renders that state

If you keep asking these 4 questions, you can trace any feature:
- Which page loads it?
- Which service calls it?
- Where is the result stored?
- Which JSX variable renders it?
