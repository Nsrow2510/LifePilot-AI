import React, { useMemo, useState } from "react";
import { getLocalDateString } from "@/utils/date";
import { router } from "expo-router";

import FloatingAddButton from "@/components/calendar/FloatingAddButton";
import EventCard from "@/components/calendar/EventCard";
import {
  cancelEventReminder,
} from "@/services/notifications/notificationService";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";

import AppHeader from "@/components/navigation/AppHeader";

import CalendarHeader from "@/components/calendar/CalendarHeader";
import MonthGrid from "@/components/calendar/MonthGrid";

import { useCalendar } from "@/hooks/useCalendar";

import { Colors, Spacing } from "@/theme";

export default function CalendarScreen() {
  const {
    events,
    selectedDate,
    setSelectedDate,
    deleteEvent,
  } = useCalendar();

  const [currentMonth, setCurrentMonth] =
    useState(new Date());

  const selectedEvents = useMemo(() => {
    return events.filter((event) => {
      const eventDate = new Date(
        event.start_date
      );

      const localDate =
        eventDate.getFullYear() +
        "-" +
        String(
          eventDate.getMonth() + 1
        ).padStart(2, "0") +
        "-" +
        String(
          eventDate.getDate()
        ).padStart(2, "0");

      return localDate === selectedDate;
    });
  }, [events, selectedDate]);

  const goToPreviousMonth = () => {
    setCurrentMonth(
      (prev) =>
        new Date(
          prev.getFullYear(),
          prev.getMonth() - 1,
          1
        )
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      (prev) =>
        new Date(
          prev.getFullYear(),
          prev.getMonth() + 1,
          1
        )
    );
  };

  const goToToday = () => {
    const today = new Date();

    setCurrentMonth(today);

    setSelectedDate(
      getLocalDateString(today)
    );
  };

  function handleDelete(
  id: string,
  notificationId: string | null
) {
  Alert.alert(
    "Delete Event",
    "Are you sure you want to delete this event?",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",

        onPress: async () => {
          try {
            // 1. Cancel scheduled notification
            if (notificationId) {
              await cancelEventReminder(
                notificationId
              );
            }

            // 2. Delete event
            await deleteEvent(id);
          } catch (error) {
            console.error(
              "DELETE EVENT ERROR:",
              error
            );

            Alert.alert(
              "Error",
              "Couldn't delete the event."
            );
          }
        },
      },
    ]
  );
}

  function handleEventPress(id: string) {
    router.push({
      pathname:
        "/(drawer)/calendar/event",
      params: { id },
    });
  }

  return (
    <View style={styles.container}>
      <AppHeader
        title="Calendar"
        subtitle="Plan your schedule"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.content
        }
      >
        <CalendarHeader
          month={currentMonth}
          onPrevious={goToPreviousMonth}
          onNext={goToNextMonth}
          onToday={goToToday}
        />

        <MonthGrid
          month={currentMonth}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          events={events}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Events
          </Text>

          {selectedEvents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No events scheduled for this day.
              </Text>
            </View>
          ) : (
            selectedEvents.map((event) => (
              <EventCard
                event={event}
                onPress={() =>
                  handleEventPress(event.id)
              }
                onDelete={() =>
                  handleDelete(
                  event.id,
                  event.notification_id
                )
              }
            />
            ))
          )}
        </View>
      </ScrollView>

      <FloatingAddButton
        onPress={() =>
          router.push(
            "/(drawer)/calendar/add"
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingBottom: 120,
  },

  section: {
    marginTop: 28,
    paddingHorizontal: Spacing.lg,
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },

  emptyText: {
    color: Colors.textSecondary,
    fontSize: 15,
  },
});