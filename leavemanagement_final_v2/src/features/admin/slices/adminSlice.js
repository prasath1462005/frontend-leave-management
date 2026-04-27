import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminService } from "../services/adminService";

const normalizeCollection = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  return [];
};

const defaultEmployeesState = {
  pageData: null,
  options: [],
  status: "idle",
  error: null,
  submitStatus: "idle",
  submitError: null,
  deleteStatus: "idle",
  feedback: "",
};

const defaultPoliciesState = {
  items: [],
  status: "idle",
  error: null,
  submitStatus: "idle",
  submitError: null,
  deleteStatus: "idle",
  feedback: "",
};

const defaultLeaveTrackingState = {
  pageData: null,
  status: "idle",
  error: null,
  selectedEmployee: null,
  balances: [],
  history: [],
  detailStatus: "idle",
  detailError: null,
};

const defaultReportsState = {
  pageData: null,
  status: "idle",
  error: null,
  metricsByEmployee: {},
  metricsStatus: "idle",
  analytics: null,
  analyticsStatus: "idle",
  analyticsError: null,
};

export const fetchEmployeeManagement = createAsyncThunk(
  "admin/fetchEmployeeManagement",
  async (query, thunkApi) => {
    try {
      return await adminService.getEmployees(query);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load employees."
      );
    }
  }
);

export const fetchEmployeeOptions = createAsyncThunk(
  "admin/fetchEmployeeOptions",
  async (_, thunkApi) => {
    try {
      const response = await adminService.getEmployeeOptions();
      return response?.items ?? [];
    } catch {
      return thunkApi.rejectWithValue("Unable to load employee options.");
    }
  }
);

export const createEmployee = createAsyncThunk(
  "admin/createEmployee",
  async (payload, thunkApi) => {
    try {
      return await adminService.createEmployee(payload);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save employee."
      );
    }
  }
);

export const updateEmployee = createAsyncThunk(
  "admin/updateEmployee",
  async ({ empId, payload }, thunkApi) => {
    try {
      return await adminService.updateEmployee(empId, payload);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save employee."
      );
    }
  }
);

export const deleteEmployee = createAsyncThunk(
  "admin/deleteEmployee",
  async (empId, thunkApi) => {
    try {
      await adminService.deleteEmployee(empId);
      return empId;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to delete employee."
      );
    }
  }
);

export const fetchLeavePolicies = createAsyncThunk(
  "admin/fetchLeavePolicies",
  async (_, thunkApi) => {
    try {
      return await adminService.getLeavePolicies();
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load leave policies."
      );
    }
  }
);

export const createLeavePolicy = createAsyncThunk(
  "admin/createLeavePolicy",
  async (payload, thunkApi) => {
    try {
      return await adminService.createLeavePolicy(payload);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save leave policy."
      );
    }
  }
);

export const updateLeavePolicy = createAsyncThunk(
  "admin/updateLeavePolicy",
  async ({ policyId, payload }, thunkApi) => {
    try {
      return await adminService.updateLeavePolicy(policyId, payload);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save leave policy."
      );
    }
  }
);

export const deleteLeavePolicy = createAsyncThunk(
  "admin/deleteLeavePolicy",
  async (policyId, thunkApi) => {
    try {
      await adminService.deleteLeavePolicy(policyId);
      return policyId;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to delete leave policy."
      );
    }
  }
);

export const fetchLeaveTrackingEmployees = createAsyncThunk(
  "admin/fetchLeaveTrackingEmployees",
  async (query, thunkApi) => {
    try {
      return await adminService.getEmployees(query);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load employees."
      );
    }
  }
);

export const fetchEmployeeLeaveDetails = createAsyncThunk(
  "admin/fetchEmployeeLeaveDetails",
  async (employee, thunkApi) => {
    try {
      const [balanceResponse, requestResponse] = await Promise.all([
        adminService.getLeaveBalances(employee.empId),
        adminService.getEmployeeLeaveRequests(employee.empId),
      ]);

      return {
        employee,
        balances: normalizeCollection(balanceResponse),
        history: normalizeCollection(requestResponse),
      };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load leave details."
      );
    }
  }
);

export const fetchReportEmployees = createAsyncThunk(
  "admin/fetchReportEmployees",
  async (query, thunkApi) => {
    try {
      return await adminService.getEmployees(query);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load report data."
      );
    }
  }
);

export const fetchEmployeeMetrics = createAsyncThunk(
  "admin/fetchEmployeeMetrics",
  async (employees, thunkApi) => {
    try {
      const entries = await Promise.all(
        employees.map(async (employee) => {
          try {
            const analytics = await adminService.getEmployeeAnalytics(employee.empId);
            return [
              employee.empId,
              {
                used: Number(analytics?.totalUsed ?? 0),
                remaining: Number(analytics?.totalRemaining ?? 0),
              },
            ];
          } catch {
            return [
              employee.empId,
              {
                used: 0,
                remaining: 0,
              },
            ];
          }
        })
      );

      return Object.fromEntries(entries);
    } catch {
      return thunkApi.rejectWithValue("Unable to load report metrics.");
    }
  }
);

export const fetchEmployeeAnalytics = createAsyncThunk(
  "admin/fetchEmployeeAnalytics",
  async (empId, thunkApi) => {
    try {
      return await adminService.getEmployeeAnalytics(empId);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load employee analytics."
      );
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    employeeManagement: defaultEmployeesState,
    leavePolicies: defaultPoliciesState,
    leaveTracking: defaultLeaveTrackingState,
    reports: defaultReportsState,
  },
  reducers: {
    clearAdminFeedback: (state, action) => {
      const scope = action.payload;

      if (scope && state[scope]) {
        state[scope].feedback = "";
        state[scope].error = null;
        state[scope].submitError = null;
      }
    },
    clearLeaveTrackingDetails: (state) => {
      state.leaveTracking.selectedEmployee = null;
      state.leaveTracking.balances = [];
      state.leaveTracking.history = [];
      state.leaveTracking.detailStatus = "idle";
      state.leaveTracking.detailError = null;
    },
    clearEmployeeAnalytics: (state) => {
      state.reports.analytics = null;
      state.reports.analyticsStatus = "idle";
      state.reports.analyticsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployeeManagement.pending, (state) => {
        state.employeeManagement.status = "loading";
        state.employeeManagement.error = null;
      })
      .addCase(fetchEmployeeManagement.fulfilled, (state, action) => {
        state.employeeManagement.status = "succeeded";
        state.employeeManagement.pageData = action.payload;
      })
      .addCase(fetchEmployeeManagement.rejected, (state, action) => {
        state.employeeManagement.status = "failed";
        state.employeeManagement.error = action.payload;
      })
      .addCase(fetchEmployeeOptions.fulfilled, (state, action) => {
        state.employeeManagement.options = action.payload;
      })
      .addCase(createEmployee.pending, (state) => {
        state.employeeManagement.submitStatus = "loading";
        state.employeeManagement.submitError = null;
      })
      .addCase(createEmployee.fulfilled, (state) => {
        state.employeeManagement.submitStatus = "succeeded";
        state.employeeManagement.feedback = "Employee added successfully!";
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.employeeManagement.submitStatus = "failed";
        state.employeeManagement.submitError = action.payload;
      })
      .addCase(updateEmployee.pending, (state) => {
        state.employeeManagement.submitStatus = "loading";
        state.employeeManagement.submitError = null;
      })
      .addCase(updateEmployee.fulfilled, (state) => {
        state.employeeManagement.submitStatus = "succeeded";
        state.employeeManagement.feedback = "Employee updated successfully!";
      })
      .addCase(updateEmployee.rejected, (state, action) => {
        state.employeeManagement.submitStatus = "failed";
        state.employeeManagement.submitError = action.payload;
      })
      .addCase(deleteEmployee.pending, (state) => {
        state.employeeManagement.deleteStatus = "loading";
      })
      .addCase(deleteEmployee.fulfilled, (state) => {
        state.employeeManagement.deleteStatus = "succeeded";
        state.employeeManagement.feedback = "Employee deleted.";
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.employeeManagement.deleteStatus = "failed";
        state.employeeManagement.error = action.payload;
      })
      .addCase(fetchLeavePolicies.pending, (state) => {
        state.leavePolicies.status = "loading";
        state.leavePolicies.error = null;
      })
      .addCase(fetchLeavePolicies.fulfilled, (state, action) => {
        state.leavePolicies.status = "succeeded";
        state.leavePolicies.items = action.payload ?? [];
      })
      .addCase(fetchLeavePolicies.rejected, (state, action) => {
        state.leavePolicies.status = "failed";
        state.leavePolicies.error = action.payload;
      })
      .addCase(createLeavePolicy.pending, (state) => {
        state.leavePolicies.submitStatus = "loading";
        state.leavePolicies.submitError = null;
      })
      .addCase(createLeavePolicy.fulfilled, (state) => {
        state.leavePolicies.submitStatus = "succeeded";
        state.leavePolicies.feedback = "Policy added!";
      })
      .addCase(createLeavePolicy.rejected, (state, action) => {
        state.leavePolicies.submitStatus = "failed";
        state.leavePolicies.submitError = action.payload;
      })
      .addCase(updateLeavePolicy.pending, (state) => {
        state.leavePolicies.submitStatus = "loading";
        state.leavePolicies.submitError = null;
      })
      .addCase(updateLeavePolicy.fulfilled, (state) => {
        state.leavePolicies.submitStatus = "succeeded";
        state.leavePolicies.feedback = "Policy updated!";
      })
      .addCase(updateLeavePolicy.rejected, (state, action) => {
        state.leavePolicies.submitStatus = "failed";
        state.leavePolicies.submitError = action.payload;
      })
      .addCase(deleteLeavePolicy.pending, (state) => {
        state.leavePolicies.deleteStatus = "loading";
      })
      .addCase(deleteLeavePolicy.fulfilled, (state) => {
        state.leavePolicies.deleteStatus = "succeeded";
        state.leavePolicies.feedback = "Policy deleted.";
      })
      .addCase(deleteLeavePolicy.rejected, (state, action) => {
        state.leavePolicies.deleteStatus = "failed";
        state.leavePolicies.error = action.payload;
      })
      .addCase(fetchLeaveTrackingEmployees.pending, (state) => {
        state.leaveTracking.status = "loading";
        state.leaveTracking.error = null;
      })
      .addCase(fetchLeaveTrackingEmployees.fulfilled, (state, action) => {
        state.leaveTracking.status = "succeeded";
        state.leaveTracking.pageData = action.payload;
      })
      .addCase(fetchLeaveTrackingEmployees.rejected, (state, action) => {
        state.leaveTracking.status = "failed";
        state.leaveTracking.error = action.payload;
      })
      .addCase(fetchEmployeeLeaveDetails.pending, (state, action) => {
        state.leaveTracking.selectedEmployee = action.meta.arg;
        state.leaveTracking.detailStatus = "loading";
        state.leaveTracking.detailError = null;
        state.leaveTracking.balances = [];
        state.leaveTracking.history = [];
      })
      .addCase(fetchEmployeeLeaveDetails.fulfilled, (state, action) => {
        state.leaveTracking.selectedEmployee = action.payload.employee;
        state.leaveTracking.detailStatus = "succeeded";
        state.leaveTracking.balances = action.payload.balances;
        state.leaveTracking.history = action.payload.history;
      })
      .addCase(fetchEmployeeLeaveDetails.rejected, (state, action) => {
        state.leaveTracking.detailStatus = "failed";
        state.leaveTracking.detailError = action.payload;
      })
      .addCase(fetchReportEmployees.pending, (state) => {
        state.reports.status = "loading";
        state.reports.error = null;
      })
      .addCase(fetchReportEmployees.fulfilled, (state, action) => {
        state.reports.status = "succeeded";
        state.reports.pageData = action.payload;
      })
      .addCase(fetchReportEmployees.rejected, (state, action) => {
        state.reports.status = "failed";
        state.reports.error = action.payload;
      })
      .addCase(fetchEmployeeMetrics.pending, (state) => {
        state.reports.metricsStatus = "loading";
      })
      .addCase(fetchEmployeeMetrics.fulfilled, (state, action) => {
        state.reports.metricsStatus = "succeeded";
        state.reports.metricsByEmployee = action.payload;
      })
      .addCase(fetchEmployeeMetrics.rejected, (state) => {
        state.reports.metricsStatus = "failed";
        state.reports.metricsByEmployee = {};
      })
      .addCase(fetchEmployeeAnalytics.pending, (state) => {
        state.reports.analyticsStatus = "loading";
        state.reports.analyticsError = null;
      })
      .addCase(fetchEmployeeAnalytics.fulfilled, (state, action) => {
        state.reports.analyticsStatus = "succeeded";
        state.reports.analytics = action.payload;
      })
      .addCase(fetchEmployeeAnalytics.rejected, (state, action) => {
        state.reports.analyticsStatus = "failed";
        state.reports.analyticsError = action.payload;
      });
  },
});

export const { clearAdminFeedback, clearLeaveTrackingDetails, clearEmployeeAnalytics } =
  adminSlice.actions;

export default adminSlice.reducer;
