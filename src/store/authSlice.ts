import { createSlice } from "@reduxjs/toolkit";
import { EN } from "../utils/i18n";
import { Preference } from "../lib/Types/authTypes";
import { authService } from "../services/authService";

interface UserState {
  user: any | null;
  preferences: Preference;
  isActiveLogout: boolean; // Add this to track active logout
  profilePicTimestamp: number | null; // Track when profile pic was last updated
}

const initialState: UserState = {
  user: null,
  preferences: {
    language: EN,
  },
  isActiveLogout: false, // Initialize to false
  profilePicTimestamp: null, // Initialize to null
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    changeLanguageSelection: (state, action) => {
      state.preferences.language = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isActiveLogout = false; // Reset the flag when user logs in
    },
    logoutUser: (state) => {
      state.user = null;
      state.isActiveLogout = true; // Set the flag when user actively logs out
      state.profilePicTimestamp = null; // Reset timestamp on logout
    },
    updateProfilePic: (state, action) => {
      if (state.user) {
        state.user.profile_pic = action.payload;
        state.profilePicTimestamp = Date.now(); // Track when updated
      }
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    resetLogoutFlag: (state) => {
      state.isActiveLogout = false; // Reset the flag when needed
    }
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      authService.endpoints.login.matchFulfilled,
      (state, action: any) => {
        state.user = action.payload.data.data;
        state.isActiveLogout = false;
      }
    );
  },
});

export const { 
  changeLanguageSelection, 
  logoutUser, 
  setUser, 
  updateProfilePic, 
  updateUser,
  resetLogoutFlag 
} = authSlice.actions;

export default authSlice.reducer;