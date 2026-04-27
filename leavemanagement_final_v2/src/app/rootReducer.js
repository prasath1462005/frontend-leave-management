import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "../features/auth/slices/authSlice";
import dashboardReducer from "../features/dashboard/slices/dashboardSlice";
import adminReducer from "../features/admin/slices/adminSlice";
import managerReducer from "../features/manager/slices/managerSlice";
import profileReducer from "../features/profile/slices/profileSlice";
import communicationReducer from "../features/communication/slices/communicationSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  dashboard: dashboardReducer,
  admin: adminReducer,
  manager: managerReducer,
  profile: profileReducer,
  communication: communicationReducer,
});
