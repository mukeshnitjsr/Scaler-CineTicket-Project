import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./uiSlice";
import sessionReducer from "./sessionSlice";

const appStore = configureStore({
  reducer: {
    ui: uiReducer,
    session: sessionReducer,
  },
});

export default appStore;
