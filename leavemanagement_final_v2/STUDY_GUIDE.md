# Study Guide For This Project

This project is a frontend Leave Management application built mainly with:

- React
- Vite
- React Router
- Redux Toolkit
- React Redux
- Axios
- JavaScript ES6+
- CSS

## What To Study First

Study these topics in this order so the project becomes easier to understand.

## 1. JavaScript ES6+ Fundamentals

You should be comfortable with:

- `import` and `export`
- arrow functions
- object and array destructuring
- spread operator
- template literals
- optional chaining
- array methods like `map`, `filter`, `find`
- `async/await`
- promises
- error handling with `try/catch`

Why it matters:

The whole project uses modern JavaScript syntax.

Files to look at:

- `src/features/auth/slices/authSlice.js`
- `src/features/dashboard/slices/dashboardSlice.js`
- `src/api/axios.js`

## 2. React Basics

You should study:

- JSX
- functional components
- props
- state
- conditional rendering
- rendering lists
- event handling
- forms in React

Why it matters:

Almost every page in the project is a React component.

Files to look at:

- `src/App.jsx`
- `src/features/auth/components/LoginPage.jsx`
- `src/features/auth/components/LoginForm.jsx`

## 3. React Hooks

You should study:

- `useState`
- `useEffect`
- `useMemo`
- `useCallback`
- custom hooks

Why it matters:

These hooks are used across dashboards, forms, filters, and page logic.

Files to look at:

- `src/hooks/redux.js`
- `src/layouts/AppShell.jsx`
- `src/features/dashboard/components/AdminDashboardPage.jsx`
- `src/features/manager/components/ManagerLeaveCalendarPage.jsx`

## 4. React Router

You should study:

- `createBrowserRouter`
- nested routes
- route guards
- `Navigate`
- `Outlet`
- `useNavigate`
- `useLocation`
- `useParams`
- `NavLink`

Why it matters:

This project has role-based routing for admin, manager, and employee users.

Files to look at:

- `src/app/routes.jsx`
- `src/components/common/ProtectedRoute.jsx`
- `src/app/RoleHomeRedirect.jsx`
- `src/layouts/AppShell.jsx`

## 5. Redux Toolkit

You should study:

- global state management
- Redux store
- reducers
- actions
- slices
- `createSlice`
- `createAsyncThunk`
- async state flow: loading, success, error

Why it matters:

Authentication and dashboard data are managed with Redux Toolkit.

Files to look at:

- `src/app/store.js`
- `src/app/rootReducer.js`
- `src/features/auth/slices/authSlice.js`
- `src/features/dashboard/slices/dashboardSlice.js`

## 6. React Redux

You should study:

- `Provider`
- `useDispatch`
- `useSelector`
- custom Redux hooks

Why it matters:

Components read data from the Redux store and dispatch async actions.

Files to look at:

- `src/main.jsx`
- `src/hooks/redux.js`
- `src/App.jsx`

## 7. API Calls With Axios

You should study:

- `axios.create()`
- base URL setup
- request interceptors
- response interceptors
- attaching auth tokens
- handling API errors

Why it matters:

The app talks to backend APIs using Axios service files.

Files to look at:

- `src/api/axios.js`
- `src/features/auth/services/authService.js`
- `src/features/dashboard/services/dashboardService.js`
- `src/features/admin/services/adminService.js`

## 8. Authentication And Token Storage

You should study:

- login flow
- logout flow
- token-based authentication
- `localStorage`
- `sessionStorage`
- remembered sessions

Why it matters:

This project stores login data and uses tokens for protected API access.

Files to look at:

- `src/features/auth/slices/authSlice.js`
- `src/features/auth/services/authService.js`
- `src/api/axios.js`

## 9. Authorization And Role-Based Access

You should study:

- role-based UI
- route protection
- redirect logic
- checking permissions in frontend

Why it matters:

This app shows different pages for:

- `ADMIN`
- `MANAGER`
- `EMPLOYEE`

Files to look at:

- `src/components/common/ProtectedRoute.jsx`
- `src/app/RoleHomeRedirect.jsx`
- `src/features/auth/utils/getDashboardPath.js`
- `src/app/routes.jsx`

## 10. Feature-Based Project Structure

You should study how the app is organized by feature instead of by file type alone.

Main feature folders:

- `src/features/auth`
- `src/features/admin`
- `src/features/dashboard`
- `src/features/employee`
- `src/features/manager`
- `src/features/profile`
- `src/features/leave`
- `src/features/shift`
- `src/features/task`
- `src/features/files`
- `src/features/communication`

Why it matters:

Understanding the folder structure helps you quickly find where logic belongs.

## 11. Services Layer Pattern

You should study:

- separating API code from UI code
- service modules
- reusing business logic

Why it matters:

This project keeps API logic in `services` files and UI logic in `components`.

Examples:

- `src/features/admin/services/adminService.js`
- `src/features/manager/services/managerService.js`
- `src/features/profile/services/profileService.js`

## 12. Reusable UI Components

You should study:

- reusable component design
- passing props
- layout components
- common dialog and notification patterns

Why it matters:

The project uses shared UI building blocks.

Files to look at:

- `src/components/ui/Button.jsx`
- `src/components/ui/Input.jsx`
- `src/components/common/ConfirmDialog.jsx`
- `src/components/common/ToastNotification.jsx`
- `src/components/layout/AppHeader.jsx`
- `src/components/layout/AppSidebar.jsx`

## 13. CSS And Layout Basics

You should study:

- CSS selectors
- flexbox
- grid basics
- spacing
- responsive layout
- global styles

Why it matters:

The UI structure and styling depend on CSS and layout understanding.

Files to look at:

- `src/styles/globals.css`
- `src/layouts/AppShell.jsx`

## 14. Data Formatting Utilities

You should study:

- utility functions
- formatting dates
- formatting numbers
- keeping helpers separate from UI

Why it matters:

This project uses helper functions to keep components cleaner.

Files to look at:

- `src/utils/formatters.js`

## Best Order To Read This Project

Follow this reading order:

1. `src/main.jsx`
2. `src/App.jsx`
3. `src/app/store.js`
4. `src/app/rootReducer.js`
5. `src/hooks/redux.js`
6. `src/app/routes.jsx`
7. `src/components/common/ProtectedRoute.jsx`
8. `src/features/auth/slices/authSlice.js`
9. `src/api/axios.js`
10. `src/features/auth/services/authService.js`
11. `src/layouts/AppShell.jsx`
12. then explore each feature folder one by one

## Most Important Topics For This Project

If you want the shortest study list, focus on these first:

- JavaScript ES6+
- React fundamentals
- React Hooks
- React Router
- Redux Toolkit
- React Redux
- Axios
- authentication and authorization

## Simple 7-Day Study Plan

### Day 1

- JavaScript ES6+
- modules
- async/await

### Day 2

- React basics
- JSX
- components
- props
- state

### Day 3

- React hooks
- forms
- conditional rendering

### Day 4

- React Router
- nested routing
- protected routes

### Day 5

- Redux Toolkit
- slices
- async thunks
- store

### Day 6

- Axios
- API calls
- token handling
- interceptors

### Day 7

- read this project file by file
- trace login flow
- trace dashboard flow
- trace route protection flow

## Final Advice

Do not try to understand every feature page first.

Start with:

- app entry
- routing
- Redux
- auth
- API setup

After that, the admin, manager, and employee pages will make much more sense.
