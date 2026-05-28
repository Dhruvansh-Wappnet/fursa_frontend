import { createSlice } from "@reduxjs/toolkit";


interface RoleModalState {
  roleModalState: boolean;
  opportunityId : string | null
}

const initialState: RoleModalState = {
  roleModalState: false,
  opportunityId : null
};

const roleModalSlice = createSlice({
  name: "roleModal",
  initialState,
  reducers: {
    openRoleModal: (state) => {
      state.roleModalState = true
    },
    closeRoleModal: (state) => {
      state.roleModalState = false
    },
    setVolunteerOpportunityId: (state, action) => {
      state.opportunityId = action.payload
    },
    clearRoleModal: (state) => {
      state.roleModalState = false;
      state.opportunityId = null;
    }
   
  },
});

export const {
  openRoleModal,
  closeRoleModal,
  setVolunteerOpportunityId,
  clearRoleModal
} = roleModalSlice.actions;

export default roleModalSlice.reducer;