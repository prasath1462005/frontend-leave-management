# LEAVE MANAGEMENT SYSTEM

The Leave Management System is a web-based application designed to manage employee leave operations inside an organization. It helps administrators, managers, and employees handle leave requests, policies, approvals, team coordination, files, shifts, tasks, and communication from a single platform.

## Technologies Used

### Frontend

- React.js
- Vite
- React Router
- Redux Toolkit
- Axios
- CSS

### Backend

- Spring Boot
- REST APIs
- Spring Security
- JWT Authentication

### Database

- MySQL

### Tools

- Postman for API testing
- Maven

## Modules

### Admin Module

Features:

- Admin Login
- Employee Management
- Leave Policy Management
- Leave Tracking
- Reports and Analytics Review
- Profile Management

### Manager Module

Features:

- Manager Login
- Dashboard Overview
- Leave Calendar Management
- Shift Allocation
- Task Allocation
- Team File Access
- Personal File Access
- Profile Management

### Employee Module

Features:

- Employee Login
- Apply for Leave
- View Leave Status
- View Calendar
- View Shift Details
- View Assigned Tasks
- Access Personal Files
- Profile Management

### Communication Module

Features:

- Notifications
- Broadcast Messages
- Read and Unread Tracking

## Functional Requirements

- User authentication with login
- Forgot password and reset password flow
- Employee creation and maintenance
- Leave policy creation and management
- Leave application and approval tracking
- Dashboard summaries for each role
- Shift assignment management
- Task assignment management
- File management
- Notification and broadcast communication
- Reports and analytics access

## Non-Functional Requirements

- Security using JWT authentication
- Role-based authorization
- Responsive user interface
- Modular and maintainable architecture
- Reusable frontend components
- Clear API separation through service layers

## Front End

React.js is used for the frontend implementation.

### 1. Folder Structure

```text
src/
├── app/              -> redux store, reducers, routes, role redirects
├── api/              -> shared axios client
├── components/       -> reusable UI and common components
├── features/         -> all business features grouped by domain
├── hooks/            -> reusable hooks
├── layouts/          -> shared authenticated layout
├── styles/           -> global styles
├── utils/            -> helper functions
├── App.jsx
└── main.jsx
```

### 2. Feature Folder Structure

```text
src/features/
├── auth/
│   ├── pages/
│   ├── services/
│   ├── slices/
│   └── utils/
├── admin/
├── dashboard/
├── manager/
├── employee/
├── profile/
├── communication/
├── files/
├── leave/
├── shift/
└── task/
```

### 3. Component Architecture

#### Reusable Components

- `ProtectedRoute`
- `AppHeader`
- `AppSidebar`
- `NotificationCenter`
- `Button`
- `Input`
- `SectionCard`
- `StatCard`
- `ToastNotification`
- `ConfirmDialog`
- `PasswordField`

#### Page Components

- `LoginPage`
- `ForgotPasswordPage`
- `ResetPasswordPage`
- `AdminDashboardPage`
- `EmployeeManagementPage`
- `LeavePoliciesPage`
- `LeaveTrackingPage`
- `ReportsPage`
- `EmployeeReportDetailPage`
- `ManagerDashboardPage`
- `ManagerLeaveCalendarPage`
- `ManagerShiftPage`
- `ManagerTasksPage`
- `ManagerTeamFilesPage`
- `ManagerMyFilesPage`
- `EmployeeDashboardPage`
- `EmployeeLeavesPage`
- `EmployeeCalendarPage`
- `EmployeeShiftPage`
- `EmployeeTasksPage`
- `EmployeeFilesPage`
- Role-wise profile pages

## State Management

Redux Toolkit is used for global state management.

- `createSlice` -> defines state and reducers
- `createAsyncThunk` -> handles asynchronous API calls

### Current Redux Slices

- `auth`
- `dashboard`
- `admin`
- `manager`
- `profile`
- `communication`

### What They Handle

- `auth` -> token, role, employee id, profile, login state
- `dashboard` -> dashboard summaries and counts
- `admin` -> employee data, reports, policies, tracking state
- `manager` -> calendar, shifts, tasks, files, leave review state
- `profile` -> profile fetch and update state
- `communication` -> notifications, unread counts, broadcasts

## API Communication

Frontend Flow:

`React UI -> Page -> Redux Thunk or Service -> Axios Client -> Spring Boot REST Controller -> Service Layer -> Repository Layer -> Database -> Response -> Frontend`

Each feature has its own service file to handle API requests.

Examples:

- `authService`
- `dashboardService`
- `employeeService`
- `leaveService`
- `shiftService`
- `taskService`
- `fileService`
- `profileService`
- `communicationService`

## Authentication Flow

JWT-based authentication is used.

### Process

1. User logs in through the login page.
2. Frontend sends credentials to `/auth/login`.
3. Backend validates the user and returns a JWT token with user details.
4. Token is stored in `localStorage` or `sessionStorage` based on remember-session choice.
5. Axios adds the token to protected API headers.
6. On refresh, auth state is restored from storage.
7. If token exists but profile is missing, the app calls `/auth/me`.

### Example Header

```http
Authorization: Bearer <token>
```

### Additional Auth Features

- Forgot Password
- Reset Password
- Logout with token revocation

## Hooks Usage

React Hooks are used for component logic and lifecycle handling.

- `useState` -> manage forms and page-level local state
- `useEffect` -> perform data loading when pages mount
- `useSelector` -> read Redux state
- `useDispatch` -> dispatch Redux actions and thunks
- custom Redux hooks from `src/hooks/redux.js`

### Example Usage

- Fetch current user when token exists
- Load dashboard data when the role dashboard opens
- Load leave lists, shifts, tasks, and files when pages are visited

## Routing and Role Protection

Routes are defined in `src/app/routes.jsx`.

### Public Routes

- `/`
- `/login`
- `/forgot-password`
- `/reset-password`

### Protected Admin Routes

- `/admin`
- `/admin/employees`
- `/admin/leave-policies`
- `/admin/leave-tracking`
- `/admin/reports`
- `/admin/reports/:empId`
- `/admin/profile`

### Protected Manager Routes

- `/manager`
- `/manager/calendar`
- `/manager/shifts`
- `/manager/tasks`
- `/manager/team-files`
- `/manager/my-files`
- `/manager/profile`

### Protected Employee Routes

- `/employee`
- `/employee/leaves`
- `/employee/calendar`
- `/employee/shifts`
- `/employee/tasks`
- `/employee/files`
- `/employee/profile`

`ProtectedRoute` ensures:

- the user is logged in
- the user accesses only routes allowed for the role
- invalid access redirects to the correct dashboard or login page

## Shared Layout

All authenticated pages render inside `AppShell.jsx`.

Responsibilities:

- render header
- render sidebar
- render current page through `Outlet`
- show notification center
- show unread counts
- handle broadcasts
- handle logout

## Back End

Spring Boot is used for the backend implementation.

### Backend Feature Structure

```text
src/main/java/com/example/demo/
├── feature/
│   ├── analytics/
│   ├── auth/
│   ├── common/
│   ├── dashboard/
│   ├── employee/
│   ├── files/
│   ├── leave/
│   ├── leavepolicy/
│   ├── notification/
│   ├── shift/
│   └── task/
├── model/
├── repository/
└── security/
```

### Typical Feature Layer Pattern

```text
feature-name/
├── controller/
├── service/
├── serviceImpl/
├── repository/
└── dto/
```

### Main Backend Responsibilities

- `auth` -> login, current user, password flows, logout
- `employee` -> employee CRUD and employee details
- `leavepolicy` -> leave policy configuration
- `leave` -> leave requests, leave balances, leave history
- `dashboard` -> dashboard summaries
- `shift` -> shift assignment and shift viewing
- `task` -> task allocation and tracking
- `files` -> file upload and file access
- `notification` -> notifications and broadcasts
- `analytics` -> reports and overview data

## Security

Spring Security is configured with JWT filters.

Security highlights:

- stateless session management
- JWT authentication filter
- custom unauthorized entry point
- `/auth/**` endpoints publicly accessible
- all other endpoints protected
- password hashing with `BCryptPasswordEncoder`

## Database Entities

Important backend entities include:

- `UserAccount`
- `Employee`
- `Role`
- `LeaveRequest`
- `LeaveBalance`
- `LeaveHistory`
- `LeavePolicy`
- `HolidayCalendar`
- `ShiftAssignment`
- `ShiftType`
- `Task`
- `FileRecord`
- `Notification`
- `Broadcast`
- `PasswordResetToken`
- `RevokedToken`

## Summary

The Leave Management System is built with a feature-based frontend and a layered Spring Boot backend. It supports three major user roles: Admin, Manager, and Employee. The system provides secure authentication, leave handling, employee administration, reporting, communication, and supporting modules like shifts, tasks, and files.

This documentation is written in the same style as the Online Job Portal System document, but adapted to the actual structure and features of your Leave Management project.
