import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import authReducer from "./authSlice";
import roleModalReducer from "./roleModalSlice"
import {baseApi} from "../services/rootService"
import timeSlotReducer from "./timeSlotsSlice";

const authPersistConfig = {
  key: "auth",
  version: 1,
  storage,
  whitelist: ["user", "preferences"],
};

const roleModalPersistConfig = {
  key: "roleModal",
  version: 1,
  storage,
  whitelist: ["roleModalState", "opportunityId"],
};


// Persisted Reducer
const persistedAuthReducer = persistReducer(authPersistConfig, authReducer);
const persistedRoleModalReducer = persistReducer(roleModalPersistConfig, roleModalReducer);

// Configure Store
export const store = configureStore({
  reducer: { [baseApi.reducerPath]: baseApi.reducer, auth: persistedAuthReducer, timeSlots : timeSlotReducer, roleModal : persistedRoleModalReducer },
   middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable warning for non-serializable data in Redux Persist
    }).concat(baseApi.middleware),
});

// Persistor
export const persistor = persistStore(store);

// Setup Listeners
setupListeners(store.dispatch);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;