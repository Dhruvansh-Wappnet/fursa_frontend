import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TimeSlot } from "../pages/Events/Modal/EventTimeSlotModal";
interface EventDetails {
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
}

interface TimeSlotsState {
  timeSlots: TimeSlot[];
  eventDetails: EventDetails | null;
}

const initialState: TimeSlotsState = {
  timeSlots: [],
  eventDetails: null,
};

const timeSlotsSlice = createSlice({
  name: "timeSlots",
  initialState,
  reducers: {
    addTimeSlot: (state, action: PayloadAction<TimeSlot>) => {
      state.timeSlots.push(action.payload);
    },
    updateTimeSlot: (state, action: PayloadAction<TimeSlot>) => {
      const index = state.timeSlots.findIndex(
        (slot) => slot.id === action.payload.id
      );
      if (index !== -1) {
        state.timeSlots[index] = action.payload;
      }
    },
    deleteTimeSlot: (state, action: PayloadAction<number>) => {
      state.timeSlots = state.timeSlots.filter(
        (slot) => slot.id !== action.payload
      );
    },
    clearTimeSlots: (state) => {
      state.timeSlots = [];
    },
    setTimeSlots : (state, action : PayloadAction<TimeSlot[]>) => {
      state.timeSlots = action.payload
    },
    setEventDetails: (state, action: PayloadAction<EventDetails>) => {
      state.eventDetails = action.payload;
    },
  },
});

export const {
  addTimeSlot,
  updateTimeSlot,
  deleteTimeSlot,
  clearTimeSlots,
  setTimeSlots,
  setEventDetails,
} = timeSlotsSlice.actions;

export default timeSlotsSlice.reducer;