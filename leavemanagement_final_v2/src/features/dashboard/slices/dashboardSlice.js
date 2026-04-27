import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { dashboardService } from "../services/dashboardService";

export const fetchAdminDashboard = createAsyncThunk(
  "dashboard/fetchAdminDashboard",
  async (_, thunkApi) => {
    try {
      return await dashboardService.getAdminDashboard();
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load the admin dashboard."
      );
    }
  }
);

export const fetchManagerDashboard = createAsyncThunk(
  "dashboard/fetchManagerDashboard",
  async ({ empId, force = false }, thunkApi) => {
    try {
      const data = await dashboardService.getManagerDashboard(empId, { force });
      return { empId, data };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load the manager dashboard."
      );
    }
  }
);

export const fetchEmployeeDashboard = createAsyncThunk(
  "dashboard/fetchEmployeeDashboard",
  async (empId, thunkApi) => {
    try {
      const data = await dashboardService.getEmployeeDashboard(empId);
      return { empId, data };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load the employee dashboard."
      );
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: {
    admin: {
      data: null,
      status: "idle",
      error: null,
    },
    manager: {
      data: null,
      status: "idle",
      error: null,
      empId: null,
    },
    employee: {
      data: null,
      status: "idle",
      error: null,
      empId: null,
    },
  },
  reducers: {
    clearDashboardError: (state, action) => {
      const scope = action.payload;

      if (scope && state[scope]) {
        state[scope].error = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.admin.status = "loading";
        state.admin.error = null;
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.admin.status = "succeeded";
        state.admin.data = action.payload;
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.admin.status = "failed";
        state.admin.error = action.payload;
      })
      .addCase(fetchManagerDashboard.pending, (state) => {
        state.manager.status = "loading";
        state.manager.error = null;
      })
      .addCase(fetchManagerDashboard.fulfilled, (state, action) => {
        state.manager.status = "succeeded";
        state.manager.data = action.payload.data;
        state.manager.empId = action.payload.empId;
      })
      .addCase(fetchManagerDashboard.rejected, (state, action) => {
        state.manager.status = "failed";
        state.manager.error = action.payload;
      })
      .addCase(fetchEmployeeDashboard.pending, (state) => {
        state.employee.status = "loading";
        state.employee.error = null;
      })
      .addCase(fetchEmployeeDashboard.fulfilled, (state, action) => {
        state.employee.status = "succeeded";
        state.employee.data = action.payload.data;
        state.employee.empId = action.payload.empId;
      })
      .addCase(fetchEmployeeDashboard.rejected, (state, action) => {
        state.employee.status = "failed";
        state.employee.error = action.payload;
      });
  },
});

export const { clearDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
