import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { managerService } from "../services/managerService";
import { adminService } from "../../admin/services/adminService";

const normalizeCollection = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  return [];
};

const normalizeShiftTypeId = (shiftTypeId) => {
  const normalized = String(shiftTypeId ?? "");

  if (normalized === "3") {
    return "4";
  }

  if (normalized === "5" || normalized === "6") {
    return "2";
  }

  return normalized;
};

export const fetchManagerCalendar = createAsyncThunk(
  "manager/fetchManagerCalendar",
  async ({ managerEmpId, force = true }, thunkApi) => {
    try {
      const [dashboard, leaveRequests] = await Promise.all([
        managerService.getDashboard(managerEmpId, { force }),
        managerService.getLeaveRequests(managerEmpId),
      ]);

      return {
        dashboard,
        leaveRequests: leaveRequests ?? [],
      };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load calendar."
      );
    }
  }
);

export const fetchManagerEmployeeLeaveDetails = createAsyncThunk(
  "manager/fetchManagerEmployeeLeaveDetails",
  async (empId, thunkApi) => {
    try {
      const [history, balances] = await Promise.all([
        managerService.getEmployeeLeaveRequests(empId),
        adminService.getLeaveBalances(empId),
      ]);

      return {
        history: normalizeCollection(history),
        balances: normalizeCollection(balances),
      };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load leave details."
      );
    }
  }
);

export const approveManagerLeaveRequest = createAsyncThunk(
  "manager/approveManagerLeaveRequest",
  async ({ requestId, managerEmpId }, thunkApi) => {
    try {
      await managerService.approveLeaveRequest(requestId, managerEmpId);
      return "Leave request approved.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to update the leave request."
      );
    }
  }
);

export const rejectManagerLeaveRequest = createAsyncThunk(
  "manager/rejectManagerLeaveRequest",
  async ({ requestId, managerEmpId }, thunkApi) => {
    try {
      await managerService.rejectLeaveRequest(requestId, managerEmpId);
      return "Leave request rejected.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to update the leave request."
      );
    }
  }
);

export const fetchManagerShiftData = createAsyncThunk(
  "manager/fetchManagerShiftData",
  async (managerEmpId, thunkApi) => {
    try {
      const [rosterResponse, employeeResponse] = await Promise.all([
        managerService.getShiftRoster(managerEmpId),
        managerService.getEmployeeOptions().catch(() => ({ items: [] })),
      ]);

      const teamMembers = (employeeResponse?.items ?? []).filter(
        (item) => Number(item.managerEmpId) === Number(managerEmpId)
      );

      const rosterMap = {};
      (rosterResponse ?? []).forEach((item) => {
        rosterMap[`${item.employeeId}-${item.shiftDate}`] = normalizeShiftTypeId(item.shiftTypeId);
      });

      return {
        employees: teamMembers,
        rosterMap,
      };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load shift allocation."
      );
    }
  }
);

export const saveManagerShiftRoster = createAsyncThunk(
  "manager/saveManagerShiftRoster",
  async (payload, thunkApi) => {
    try {
      await managerService.saveShiftRoster(payload);
      return "Shift allocation saved successfully.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save weekly roster."
      );
    }
  }
);

export const fetchManagerTasks = createAsyncThunk(
  "manager/fetchManagerTasks",
  async (managerEmpId, thunkApi) => {
    try {
      const [taskResponse, employeeResponse] = await Promise.all([
        managerService.getTasks(managerEmpId),
        managerService.getEmployeeOptions().catch(() => ({ items: [] })),
      ]);

      const employees = (employeeResponse?.items ?? []).filter(
        (item) =>
          Number(item.managerEmpId) === Number(managerEmpId) ||
          Number(item.empId) === Number(managerEmpId)
      );

      return {
        tasks: taskResponse ?? [],
        employees,
      };
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load manager tasks."
      );
    }
  }
);

export const createManagerTask = createAsyncThunk(
  "manager/createManagerTask",
  async (payload, thunkApi) => {
    try {
      await managerService.createTask(payload);
      return "Task created successfully.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to create task."
      );
    }
  }
);

export const updateManagerTaskProgress = createAsyncThunk(
  "manager/updateManagerTaskProgress",
  async ({ taskId, payload }, thunkApi) => {
    try {
      await managerService.updateTaskProgress(taskId, payload);
      return "Task progress updated.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to update task progress."
      );
    }
  }
);

export const fetchManagerFiles = createAsyncThunk(
  "manager/fetchManagerFiles",
  async (_, thunkApi) => {
    try {
      return await managerService.getFiles();
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to load files."
      );
    }
  }
);

export const uploadManagerFiles = createAsyncThunk(
  "manager/uploadManagerFiles",
  async ({ files, managerEmpId }, thunkApi) => {
    try {
      await Promise.all(
        files.map((file) =>
          managerService.uploadFile({
            file,
            uploadedByEmpId: managerEmpId,
          })
        )
      );
      return "Files uploaded successfully.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to upload files."
      );
    }
  }
);

export const deleteManagerFile = createAsyncThunk(
  "manager/deleteManagerFile",
  async (fileId, thunkApi) => {
    try {
      await managerService.deleteFile(fileId);
      return "File deleted successfully.";
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to delete file."
      );
    }
  }
);

const managerSlice = createSlice({
  name: "manager",
  initialState: {
    calendar: {
      dashboard: null,
      leaveRequests: [],
      status: "idle",
      error: null,
      detailStatus: "idle",
      detailError: null,
      balances: [],
      history: [],
      actionStatus: "idle",
      message: "",
    },
    shifts: {
      employees: [],
      rosterMap: {},
      status: "idle",
      error: null,
      saveStatus: "idle",
      message: "",
    },
    tasks: {
      items: [],
      employees: [],
      status: "idle",
      error: null,
      submitStatus: "idle",
      message: "",
    },
    files: {
      items: [],
      status: "idle",
      error: null,
      uploadStatus: "idle",
      deleteStatus: "idle",
      message: "",
    },
  },
  reducers: {
    clearManagerMessage: (state, action) => {
      const scope = action.payload;

      if (scope && state[scope]) {
        state[scope].message = "";
        state[scope].error = null;
      }
    },
    clearManagerEmployeeLeaveDetails: (state) => {
      state.calendar.balances = [];
      state.calendar.history = [];
      state.calendar.detailStatus = "idle";
      state.calendar.detailError = null;
    },
    setManagerRosterMap: (state, action) => {
      state.shifts.rosterMap = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchManagerCalendar.pending, (state) => {
        state.calendar.status = "loading";
        state.calendar.error = null;
      })
      .addCase(fetchManagerCalendar.fulfilled, (state, action) => {
        state.calendar.status = "succeeded";
        state.calendar.dashboard = action.payload.dashboard;
        state.calendar.leaveRequests = action.payload.leaveRequests;
      })
      .addCase(fetchManagerCalendar.rejected, (state, action) => {
        state.calendar.status = "failed";
        state.calendar.error = action.payload;
      })
      .addCase(fetchManagerEmployeeLeaveDetails.pending, (state) => {
        state.calendar.detailStatus = "loading";
        state.calendar.detailError = null;
      })
      .addCase(fetchManagerEmployeeLeaveDetails.fulfilled, (state, action) => {
        state.calendar.detailStatus = "succeeded";
        state.calendar.history = action.payload.history;
        state.calendar.balances = action.payload.balances;
      })
      .addCase(fetchManagerEmployeeLeaveDetails.rejected, (state, action) => {
        state.calendar.detailStatus = "failed";
        state.calendar.detailError = action.payload;
      })
      .addCase(approveManagerLeaveRequest.pending, (state) => {
        state.calendar.actionStatus = "loading";
      })
      .addCase(approveManagerLeaveRequest.fulfilled, (state, action) => {
        state.calendar.actionStatus = "succeeded";
        state.calendar.message = action.payload;
      })
      .addCase(approveManagerLeaveRequest.rejected, (state, action) => {
        state.calendar.actionStatus = "failed";
        state.calendar.message = action.payload;
      })
      .addCase(rejectManagerLeaveRequest.pending, (state) => {
        state.calendar.actionStatus = "loading";
      })
      .addCase(rejectManagerLeaveRequest.fulfilled, (state, action) => {
        state.calendar.actionStatus = "succeeded";
        state.calendar.message = action.payload;
      })
      .addCase(rejectManagerLeaveRequest.rejected, (state, action) => {
        state.calendar.actionStatus = "failed";
        state.calendar.message = action.payload;
      })
      .addCase(fetchManagerShiftData.pending, (state) => {
        state.shifts.status = "loading";
        state.shifts.error = null;
      })
      .addCase(fetchManagerShiftData.fulfilled, (state, action) => {
        state.shifts.status = "succeeded";
        state.shifts.employees = action.payload.employees;
        state.shifts.rosterMap = action.payload.rosterMap;
      })
      .addCase(fetchManagerShiftData.rejected, (state, action) => {
        state.shifts.status = "failed";
        state.shifts.error = action.payload;
      })
      .addCase(saveManagerShiftRoster.pending, (state) => {
        state.shifts.saveStatus = "loading";
      })
      .addCase(saveManagerShiftRoster.fulfilled, (state, action) => {
        state.shifts.saveStatus = "succeeded";
        state.shifts.message = action.payload;
      })
      .addCase(saveManagerShiftRoster.rejected, (state, action) => {
        state.shifts.saveStatus = "failed";
        state.shifts.message = action.payload;
      })
      .addCase(fetchManagerTasks.pending, (state) => {
        state.tasks.status = "loading";
        state.tasks.error = null;
      })
      .addCase(fetchManagerTasks.fulfilled, (state, action) => {
        state.tasks.status = "succeeded";
        state.tasks.items = action.payload.tasks;
        state.tasks.employees = action.payload.employees;
      })
      .addCase(fetchManagerTasks.rejected, (state, action) => {
        state.tasks.status = "failed";
        state.tasks.error = action.payload;
      })
      .addCase(createManagerTask.pending, (state) => {
        state.tasks.submitStatus = "loading";
      })
      .addCase(createManagerTask.fulfilled, (state, action) => {
        state.tasks.submitStatus = "succeeded";
        state.tasks.message = action.payload;
      })
      .addCase(createManagerTask.rejected, (state, action) => {
        state.tasks.submitStatus = "failed";
        state.tasks.message = action.payload;
      })
      .addCase(updateManagerTaskProgress.fulfilled, (state, action) => {
        state.tasks.message = action.payload;
      })
      .addCase(updateManagerTaskProgress.rejected, (state, action) => {
        state.tasks.message = action.payload;
      })
      .addCase(fetchManagerFiles.pending, (state) => {
        state.files.status = "loading";
        state.files.error = null;
      })
      .addCase(fetchManagerFiles.fulfilled, (state, action) => {
        state.files.status = "succeeded";
        state.files.items = action.payload ?? [];
      })
      .addCase(fetchManagerFiles.rejected, (state, action) => {
        state.files.status = "failed";
        state.files.error = action.payload;
      })
      .addCase(uploadManagerFiles.pending, (state) => {
        state.files.uploadStatus = "loading";
      })
      .addCase(uploadManagerFiles.fulfilled, (state, action) => {
        state.files.uploadStatus = "succeeded";
        state.files.message = action.payload;
      })
      .addCase(uploadManagerFiles.rejected, (state, action) => {
        state.files.uploadStatus = "failed";
        state.files.message = action.payload;
      })
      .addCase(deleteManagerFile.pending, (state) => {
        state.files.deleteStatus = "loading";
      })
      .addCase(deleteManagerFile.fulfilled, (state, action) => {
        state.files.deleteStatus = "succeeded";
        state.files.message = action.payload;
      })
      .addCase(deleteManagerFile.rejected, (state, action) => {
        state.files.deleteStatus = "failed";
        state.files.message = action.payload;
      });
  },
});

export const {
  clearManagerMessage,
  clearManagerEmployeeLeaveDetails,
  setManagerRosterMap,
} = managerSlice.actions;

export default managerSlice.reducer;
