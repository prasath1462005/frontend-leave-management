import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { profileService } from "../services/profileService";
import { updateLocalProfile } from "../../auth/slices/authSlice";

export const saveProfile = createAsyncThunk(
  "profile/saveProfile",
  async (form, thunkApi) => {
    try {
      const updatedProfile = await profileService.updateProfile(form);

      thunkApi.dispatch(
        updateLocalProfile({
          ...updatedProfile,
          dob: form.dob,
          bio: form.bio?.trim?.() ?? "",
          emergencyName: form.emergencyName?.trim?.() ?? "",
          emergencyRelation: form.emergencyRelation?.trim?.() ?? "",
          emergencyPhone: form.emergencyPhone?.trim?.() ?? "",
          location: form.location?.trim?.() ?? "",
        })
      );

      return updatedProfile;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to save profile."
      );
    }
  }
);

export const changeProfilePassword = createAsyncThunk(
  "profile/changeProfilePassword",
  async (payload, thunkApi) => {
    try {
      return await profileService.changePassword(payload);
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message ?? "Unable to update password."
      );
    }
  }
);

const profileSlice = createSlice({
  name: "profile",
  initialState: {
    saveStatus: "idle",
    saveError: null,
    passwordStatus: "idle",
    passwordError: null,
    message: null,
  },
  reducers: {
    clearProfileFeedback: (state) => {
      state.saveError = null;
      state.passwordError = null;
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveProfile.pending, (state) => {
        state.saveStatus = "loading";
        state.saveError = null;
        state.message = null;
      })
      .addCase(saveProfile.fulfilled, (state) => {
        state.saveStatus = "succeeded";
      })
      .addCase(saveProfile.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload;
      })
      .addCase(changeProfilePassword.pending, (state) => {
        state.passwordStatus = "loading";
        state.passwordError = null;
        state.message = null;
      })
      .addCase(changeProfilePassword.fulfilled, (state, action) => {
        state.passwordStatus = "succeeded";
        state.message = action.payload?.message ?? "Password updated successfully.";
      })
      .addCase(changeProfilePassword.rejected, (state, action) => {
        state.passwordStatus = "failed";
        state.passwordError = action.payload;
      });
  },
});

export const { clearProfileFeedback } = profileSlice.actions;

export default profileSlice.reducer;
