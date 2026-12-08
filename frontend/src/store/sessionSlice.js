import { createSlice } from "@reduxjs/toolkit";

const sessionSlice = createSlice({
  name: "session",
  initialState: { currentUser: null },
  reducers: {
    setCurrentUser: (state, action) => { state.currentUser = action.payload; },
    clearSession: (state) => { state.currentUser = null; },
  },
});

export const { setCurrentUser, clearSession } = sessionSlice.actions;
export default sessionSlice.reducer;
