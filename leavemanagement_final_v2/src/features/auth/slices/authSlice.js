import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authService } from "../services/authService";

const STORAGE_KEY = "leave_auth";
const TOKEN_KEY = "leave_token";
const KEEP_LOGGED_KEY = "keepLoggedIn";

const isRememberedSession = () => localStorage.getItem(KEEP_LOGGED_KEY) === "true";

const readStorage = (key) => {
  if (isRememberedSession()) {
    return localStorage.getItem(key);
  }

  return sessionStorage.getItem(key);
};

const getStoredAuth = () => {
  try {
    const raw = readStorage(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const storedAuth = getStoredAuth();

const persistAuth = (payload, rememberSession) => {
  const storage = rememberSession ? localStorage : sessionStorage;
  const otherStorage = rememberSession ? sessionStorage : localStorage;

  storage.setItem(STORAGE_KEY, JSON.stringify(payload));
  storage.setItem(TOKEN_KEY, payload.token ?? "");
  otherStorage.removeItem(STORAGE_KEY);
  otherStorage.removeItem(TOKEN_KEY);
};

const clearPersistedAuth = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(KEEP_LOGGED_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};

export const login = createAsyncThunk("auth/login", async ({ rememberSession, ...credentials }, thunkApi) => {
  try {
    const response = await authService.login(credentials);
    return {
      ...response,
      rememberSession: Boolean(rememberSession),
    };
  } catch (error) {
    const message =
      error.response?.data?.message ??
      error.response?.data?.error ??
      "Unable to sign in. Please check your credentials.";

    return thunkApi.rejectWithValue(message);
  }
});

export const fetchCurrentUser = createAsyncThunk("auth/fetchCurrentUser", async (_, thunkApi) => {
  try {
    return await authService.me();
  } catch (error) {
    return thunkApi.rejectWithValue(
      error.response?.data?.message ?? "Unable to load your profile."
    );
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, thunkApi) => {
  try {
    await authService.logout();
  } catch {
    return thunkApi.fulfillWithValue();
  }

  return null;
});

const initialState = {
  token: storedAuth?.token ?? readStorage(TOKEN_KEY),
  roleName: storedAuth?.roleName ?? null,
  userId: storedAuth?.userId ?? null,
  empId: storedAuth?.empId ?? null,
  profile: storedAuth?.profile ?? null,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthState: (state) => {
      state.token = null;
      state.roleName = null;
      state.userId = null;
      state.empId = null;
      state.profile = null;
      state.status = "idle";
      state.error = null;
      clearPersistedAuth();
    },
    updateLocalProfile: (state, action) => {
      state.profile = {
        ...(state.profile ?? {}),
        ...(action.payload ?? {}),
      };

      if (state.token) {
        persistAuth(
          {
            token: state.token,
            roleName: state.roleName,
            userId: state.userId,
            empId: state.empId,
            profile: state.profile,
          },
          isRememberedSession()
        );
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.token = action.payload.token;
        state.roleName = action.payload.roleName;
        state.userId = action.payload.userId;
        state.empId = action.payload.empId;
        state.profile = action.payload.profile;

        persistAuth(
          {
            token: action.payload.token,
            roleName: action.payload.roleName,
            userId: action.payload.userId,
            empId: action.payload.empId,
            profile: action.payload.profile,
          },
          action.payload.rememberSession
        );
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.profile = action.payload;

        persistAuth(
          {
            token: state.token,
            roleName: state.roleName,
            userId: state.userId,
            empId: state.empId,
            profile: action.payload,
          },
          isRememberedSession()
        );
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        clearPersistedAuth();
        state.token = null;
        state.roleName = null;
        state.userId = null;
        state.empId = null;
        state.profile = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.roleName = null;
        state.userId = null;
        state.empId = null;
        state.profile = null;
        state.status = "idle";
        state.error = null;
        clearPersistedAuth();
      });
  },
});

export const { clearAuthState, updateLocalProfile } = authSlice.actions;
export default authSlice.reducer;
