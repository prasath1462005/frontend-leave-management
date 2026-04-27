import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { communicationService } from "../services/communicationService";

export const fetchCommunicationCenter = createAsyncThunk(
  "communication/fetchCommunicationCenter",
  async (empId, thunkApi) => {
    try {
      const [notifications, unreadResponse, broadcasts] = await Promise.all([
        communicationService.getNotifications(empId),
        communicationService.getUnreadCount(empId),
        communicationService.getActiveBroadcasts().catch(() => []),
      ]);

      return {
        notifications: notifications ?? [],
        unreadCount: Number(unreadResponse?.unreadCount ?? 0),
        broadcasts: broadcasts ?? [],
      };
    } catch {
      return thunkApi.rejectWithValue("Unable to load notifications.");
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  "communication/markNotificationAsRead",
  async (notificationId, thunkApi) => {
    try {
      await communicationService.markRead(notificationId);
      return notificationId;
    } catch {
      return thunkApi.rejectWithValue("Unable to update notification status.");
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  "communication/markAllNotificationsAsRead",
  async (notificationIds, thunkApi) => {
    try {
      await Promise.all(notificationIds.map((notificationId) => communicationService.markRead(notificationId)));
      return notificationIds;
    } catch {
      return thunkApi.rejectWithValue("Unable to mark all notifications as read.");
    }
  }
);

export const createBroadcast = createAsyncThunk(
  "communication/createBroadcast",
  async (payload, thunkApi) => {
    try {
      return await communicationService.createBroadcast(payload);
    } catch {
      return thunkApi.rejectWithValue("Unable to send the broadcast.");
    }
  }
);

const communicationSlice = createSlice({
  name: "communication",
  initialState: {
    notifications: [],
    unreadCount: 0,
    broadcasts: [],
    status: "idle",
    loaded: false,
    error: null,
    broadcastStatus: "idle",
    message: null,
  },
  reducers: {
    clearCommunicationMessage: (state) => {
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunicationCenter.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCommunicationCenter.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.loaded = true;
        state.notifications = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
        state.broadcasts = action.payload.broadcasts;
      })
      .addCase(fetchCommunicationCenter.rejected, (state, action) => {
        state.status = "failed";
        state.loaded = true;
        state.notifications = [];
        state.unreadCount = 0;
        state.broadcasts = [];
        state.error = action.payload;
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        state.notifications = state.notifications.map((item) =>
          item.notificationId === action.payload ? { ...item, read: true } : item
        );
        state.unreadCount = Math.max(
          state.notifications.filter((item) => !item.read && item.notificationId !== action.payload).length,
          0
        );
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        state.message = action.payload;
      })
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications = state.notifications.map((item) => ({ ...item, read: true }));
        state.unreadCount = 0;
        state.message = "All notifications marked as read.";
      })
      .addCase(markAllNotificationsAsRead.rejected, (state, action) => {
        state.message = action.payload;
      })
      .addCase(createBroadcast.pending, (state) => {
        state.broadcastStatus = "loading";
      })
      .addCase(createBroadcast.fulfilled, (state, action) => {
        state.broadcastStatus = "succeeded";
        state.broadcasts = [action.payload, ...state.broadcasts];
        state.message = "Broadcast sent successfully.";
      })
      .addCase(createBroadcast.rejected, (state, action) => {
        state.broadcastStatus = "failed";
        state.message = action.payload;
      });
  },
});

export const { clearCommunicationMessage } = communicationSlice.actions;
export default communicationSlice.reducer;
