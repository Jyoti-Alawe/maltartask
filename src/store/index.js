// ============================================================
// REDUX STORE — Redux Toolkit
// ============================================================
import {
  configureStore,
  createSlice,
  createSelector,
  combineReducers,
} from "@reduxjs/toolkit";
import { mockData, mockUsers } from "../data/mockData";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { persistReducer, persistStore } from "redux-persist";
// ─── Auth Slice 
const authSlice = createSlice({
  name: "auth",
  initialState: { currentUser: mockData.currentUser },
  reducers: {
    switchUser(state, action) {
      state.currentUser = mockUsers[action.payload] || state.currentUser;
    },
  },
});

// ─── Appointments Slice 
const appointmentsSlice = createSlice({
  name: "appointments",
  initialState: { items: mockData.appointments },
  reducers: {
    moveAppointment(state, action) {
      const { id, newStylistId, newStart, newEnd } = action.payload;
      const appt = state.items.find((a) => a.id === id);
      if (appt) {
        if (newStylistId) appt.stylistId = newStylistId;
        if (newStart) appt.start = newStart;
        if (newEnd) appt.end = newEnd;
      }
    },
    createAppointment(state, action) {
      state.items.push({ ...action.payload, id: `a${Date.now()}` });
    },
    updateAppointment(state, action) {
      const { id, ...changes } = action.payload;
      const appt = state.items.find((a) => a.id === id);
      if (appt) Object.assign(appt, changes);
    },
    deleteAppointment(state, action) {
      state.items = state.items.filter((a) => a.id !== action.payload);
    },
  },
});

// ─── Offline Slice
const offlineSlice = createSlice({
  name: "offline",
  initialState: { isOnline: true, queue: [] },
  reducers: {
    setOnlineStatus(state, action) {
      state.isOnline = action.payload;
    },
    enqueueAction(state, action) {
      state.queue.push({ ...action.payload, timestamp: Date.now() });
    },
    processQueue(state) {
      state.queue = [];
    },
  },
});

// ─── Stylists + Config 
const stylistsSlice = createSlice({
  name: "stylists",
  initialState: { items: mockData.stylists },
  reducers: {},
});

const configSlice = createSlice({
  name: "config",
  initialState: mockData.config,
  reducers: {},
});

// ─── Memoized Selectors 
export const selectCurrentUser = (state) => state.auth.currentUser;
export const selectAllAppointments = (state) => state.appointments.items;
export const selectStylists = (state) => state.stylists.items;
export const selectConfig = (state) => state.config;
export const selectOnline = (state) => state.offline.isOnline;
export const selectQueue = (state) => state.offline.queue;


export const makeSelectAppointmentsByStylist = () =>
  createSelector(
    selectAllAppointments,
    (_state, stylistId) => stylistId,
    (appointments, stylistId) =>
      appointments.filter((a) => a.stylistId === stylistId),
  );

// ─── Actions 
export const { switchUser } = authSlice.actions;
export const {
  moveAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = appointmentsSlice.actions;
export const { setOnlineStatus, enqueueAction, processQueue } =
  offlineSlice.actions;


// All reducers combine karo
const rootReducer = combineReducers({
  auth: authSlice.reducer,
  appointments: appointmentsSlice.reducer,
  stylists: stylistsSlice.reducer,
  config: configSlice.reducer,
  offline: offlineSlice.reducer,
});

// Persist config
const persistConfig = {
  key: "root",
  storage: AsyncStorage,
  whitelist: ["auth", "appointments", "stylists", "config", "offline"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

// Store
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // required
    }),
});

// Persistor
export const persistor = persistStore(store);
