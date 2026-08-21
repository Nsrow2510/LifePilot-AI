import React, { useEffect, useState } from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import AppHeader from "@/components/navigation/AppHeader";

import EventTitleInput from "@/components/calendar/event/EventTitleInput";
import EventDescriptionInput from "@/components/calendar/event/EventDescriptionInput";
import DateTimeRow from "@/components/calendar/event/DateTimeRow";
import CategoryPicker from "@/components/calendar/event/CategoryPicker";
import ColorPicker from "@/components/calendar/event/ColorPicker";
import ReminderPicker from "@/components/calendar/event/ReminderPicker";
import LocationInput from "@/components/calendar/event/LocationInput";
import AllDaySwitch from "@/components/calendar/event/AllDaySwitch";

import { PrimaryButton } from "@/components";

import { useCalendar } from "@/hooks/useCalendar";

import {
  scheduleEventReminder,
  cancelEventReminder,
} from "@/services/notifications/notificationService";

import {
  updateNotificationId,
} from "@/services/supabase/calendar/calendarService";

import {
  Colors,
  Spacing,
} from "@/theme";

export default function EditEventScreen() {
  const { id } =
    useLocalSearchParams<{
      id: string;
    }>();

  const {
    events,
    updateEvent,
  } = useCalendar();

  const event = events.find(
    (item) => item.id === id
  );

  const [title, setTitle] =
    useState("");

  const [description, setDescription] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [category, setCategory] =
    useState("Personal");

  const [color, setColor] =
    useState("#4F46E5");

  const [reminder, setReminder] =
    useState(15);

  const [allDay, setAllDay] =
    useState(false);

  const [startDate, setStartDate] =
    useState(new Date());

  const [endDate, setEndDate] =
    useState(new Date());

  const [saving, setSaving] =
    useState(false);

  /*
   * Load existing event
   */
  useEffect(() => {
    if (!event) return;

    setTitle(event.title);

    setDescription(
      event.description ?? ""
    );

    setLocation(
      event.location ?? ""
    );

    setCategory(
      event.category ?? "Personal"
    );

    setColor(
      event.color ?? "#4F46E5"
    );

    setReminder(
      event.reminder ?? 0
    );

    setAllDay(
      event.all_day ?? false
    );

    setStartDate(
      new Date(event.start_date)
    );

    setEndDate(
      new Date(event.end_date)
    );
  }, [event]);

  if (!event) {
    return null;
  }

  async function handleSave() {
    if (saving) return;

    if (!title.trim()) {
      Alert.alert(
        "Title Required",
        "Please enter an event title."
      );
      return;
    }

    if (
      !allDay &&
      endDate <= startDate
    ) {
      Alert.alert(
        "Invalid Time",
        "End time must be after start time."
      );
      return;
    }

    try {
      setSaving(true);

      /*
       * 1. Cancel the old notification
       */
      if (event.notification_id) {
        await cancelEventReminder(
          event.notification_id
        );
      }

      /*
       * 2. Update the event in Supabase
       */
      await updateEvent(event.id, {
        title: title.trim(),

        description:
          description.trim(),

        location:
          location.trim(),

        start_date:
          startDate.toISOString(),

        end_date:
          endDate.toISOString(),

        all_day: allDay,

        category,

        color,

        reminder,
      });

      /*
       * 3. Clear the old notification ID
       *
       * This is especially important when:
       * - Reminder is changed to None
       * - Event becomes All Day
       */
      await updateNotificationId(
        event.id,
        null
      );

      /*
       * 4. Schedule a new reminder
       *
       * All-day events don't get
       * time-based reminders.
       */
      if (
        reminder > 0 &&
        !allDay
      ) {
        const notificationId =
          await scheduleEventReminder(
            event.id,
            title.trim(),
            startDate,
            reminder
          );

        /*
         * 5. Save new notification ID
         */
        if (notificationId) {
          await updateNotificationId(
            event.id,
            notificationId
          );
        }
      }

      /*
       * 6. Return to event details
       */
      router.replace({
        pathname:
          "/(drawer)/calendar/event",
        params: {
          id: event.id,
        },
      });
    } catch (error: any) {
      console.error(
        "UPDATE EVENT ERROR:",
        error
      );

      Alert.alert(
        "Error",
        error?.message ??
          "Unable to update event."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    router.replace({
      pathname:
        "/(drawer)/calendar/event",
      params: {
        id: event.id,
      },
    });
  }

  return (
    <>
      <AppHeader
        title="Edit Event"
        subtitle="Update calendar event"
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={
          styles.content
        }
        showsVerticalScrollIndicator={
          false
        }
      >
        <EventTitleInput
          value={title}
          onChange={setTitle}
        />

        <EventDescriptionInput
          value={description}
          onChange={setDescription}
        />

        <LocationInput
          value={location}
          onChange={setLocation}
        />

        <AllDaySwitch
          value={allDay}
          onChange={setAllDay}
        />

        {!allDay && (
          <>
            <DateTimeRow
              label="Starts"
              value={startDate}
              onChange={setStartDate}
              showTime={true}
            />

            <DateTimeRow
              label="Ends"
              value={endDate}
              onChange={setEndDate}
              showTime={true}
            />
          </>
        )}

        {allDay && (
          <DateTimeRow
            label="Date"
            value={startDate}
            onChange={(date) => {
              const updatedStart =
                new Date(startDate);

              const updatedEnd =
                new Date(endDate);

              updatedStart.setFullYear(
                date.getFullYear(),
                date.getMonth(),
                date.getDate()
              );

              updatedEnd.setFullYear(
                date.getFullYear(),
                date.getMonth(),
                date.getDate()
              );

              setStartDate(
                updatedStart
              );

              setEndDate(
                updatedEnd
              );
            }}
            showTime={false}
          />
        )}

        <CategoryPicker
          value={category}
          onChange={setCategory}
        />

        <ColorPicker
          value={color}
          onChange={setColor}
        />

        <ReminderPicker
          value={reminder}
          onChange={setReminder}
        />

        <PrimaryButton
          title="Save Changes"
          onPress={handleSave}
          loading={saving}
          disabled={saving}
        />

        <PrimaryButton
          title="Cancel"
          onPress={handleCancel}
          disabled={saving}
          secondary
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:
      Colors.background,
  },

  content: {
    padding: Spacing.lg,
    paddingBottom: 120,
  },
});