import { useEffect } from "react";

import { useCalendarStore } from "@/store/calendarStore";

export function useCalendar() {
  const events = useCalendarStore(
    (state) => state.events
  );

  const loading = useCalendarStore(
    (state) => state.loading
  );

  const selectedDate = useCalendarStore(
    (state) => state.selectedDate
  );

  const selectedEvent = useCalendarStore(
    (state) => state.selectedEvent
  );

  const loadEvents = useCalendarStore(
    (state) => state.loadEvents
  );

  const addEvent = useCalendarStore(
    (state) => state.addEvent
  );

  const updateEvent = useCalendarStore(
    (state) => state.updateEvent
  );

  const deleteEvent = useCalendarStore(
    (state) => state.deleteEvent
  );

  const setSelectedDate = useCalendarStore(
    (state) => state.setSelectedDate
  );

  const setSelectedEvent = useCalendarStore(
    (state) => state.setSelectedEvent
  );

  useEffect(() => {
    loadEvents();
  }, []);

  return {
    events,

    loading,

    selectedDate,

    selectedEvent,

    loadEvents,

    addEvent,

    updateEvent,

    deleteEvent,

    setSelectedDate,

    setSelectedEvent,
  };
}