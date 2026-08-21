import { create } from "zustand";
import { getLocalDateString } from "@/utils/date";

import {
  CalendarEvent,
  CreateCalendarEvent,
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from "@/services/supabase/calendar/calendarService";

interface CalendarStore {
  events: CalendarEvent[];

  loading: boolean;

  selectedDate: string;

  selectedEvent: CalendarEvent | null;

  loadEvents: () => Promise<void>;

  addEvent: (
  event: CreateCalendarEvent
) => Promise<CalendarEvent>;

  updateEvent: (
    id: string,
    updates: Partial<CreateCalendarEvent>
  ) => Promise<void>;

  deleteEvent: (
    id: string
  ) => Promise<void>;

  setSelectedDate: (
    date: string
  ) => void;

  setSelectedEvent: (
    event: CalendarEvent | null
  ) => void;
}

export const useCalendarStore =
  create<CalendarStore>((set, get) => ({
    events: [],

    loading: false,

    selectedDate: getLocalDateString(),

    selectedEvent: null,

    loadEvents: async () => {
      set({ loading: true });

      try {
        const events =
          await getEvents();

        set({ events });
      } finally {
        set({ loading: false });
      }
    },

    addEvent: async (event) => {
  const created =
    await createEvent(event);

  set((state) => ({
    events: [
      ...state.events,
      created,
    ].sort(
      (a, b) =>
        new Date(
          a.start_date
        ).getTime() -
        new Date(
          b.start_date
        ).getTime()
    ),
  }));

  return created;
},

    updateEvent: async (
      id,
      updates
    ) => {
      const updated =
        await updateEvent(
          id,
          updates
        );

      set((state) => ({
        events: state.events
          .map((event) =>
            event.id === id
              ? updated
              : event
          )
          .sort(
            (a, b) =>
              new Date(
                a.start_date
              ).getTime() -
              new Date(
                b.start_date
              ).getTime()
          ),
      }));
    },

    deleteEvent: async (
      id
    ) => {
      await deleteEvent(id);

      set((state) => ({
        events:
          state.events.filter(
            (event) =>
              event.id !== id
          ),
      }));
    },

    setSelectedDate: (
      selectedDate
    ) =>
      set({
        selectedDate,
      }),

    setSelectedEvent: (
      selectedEvent
    ) =>
      set({
        selectedEvent,
      }),
  }));