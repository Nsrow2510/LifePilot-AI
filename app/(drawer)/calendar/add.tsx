import React, {
  useCallback,
  useState,
} from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
} from "react-native";

import { router } from "expo-router";

import {
  useFocusEffect,
} from "@react-navigation/native";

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
} from "@/services/notifications/notificationService";

import {
  Colors,
  Spacing,
} from "@/theme";

export default function AddEventScreen() {
  const { addEvent } = useCalendar();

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
    useState(
      new Date(
        Date.now() +
          60 * 60 * 1000
      )
    );

  const [saving, setSaving] =
    useState(false);

  /*
   * Reset the form
   */
  const resetForm = useCallback(() => {
    const now = new Date();

    setTitle("");

    setDescription("");

    setLocation("");

    setCategory("Personal");

    setColor("#4F46E5");

    setReminder(15);

    setAllDay(false);

    setStartDate(now);

    setEndDate(
      new Date(
        now.getTime() +
          60 * 60 * 1000
      )
    );

    setSaving(false);
  }, []);

  /*
   * Reset the form whenever
   * the Add Event screen opens.
   */
  useFocusEffect(
    useCallback(() => {
      resetForm();
    }, [resetForm])
  );

  /*
   * Save Event
   */
  async function handleSave() {
    if (saving) return;

    if (!title.trim()) {
      Alert.alert(
        "Title Required",
        "Please enter an event title."
      );
      return;
    }

    if (endDate < startDate) {
      Alert.alert(
        "Invalid Time",
        "End time must be after start time."
      );
      return;
    }

    try {
      setSaving(true);

      /*
       * Save event to Supabase
       */
      const createdEvent =
        await addEvent({
          title: title.trim(),

          description:
            description.trim(),

          start_date:
            startDate.toISOString(),

          end_date:
            endDate.toISOString(),

          all_day: allDay,

          category,

          color,

          reminder,

          location:
            location.trim(),
        });

      /*
       * Schedule notification
       *
       * All-day events don't get
       * a time-based reminder.
       */
      if (
        reminder > 0 &&
        !allDay
      ) {
        await scheduleEventReminder(
          createdEvent.id,
          createdEvent.title,
          startDate,
          reminder
        );
      }

      /*
       * Reset form after
       * successful creation.
       */
      resetForm();

      /*
       * Return to Calendar
       */
      router.replace(
        "/(drawer)/calendar"
      );
    } catch (error: any) {
      console.error(
        "SAVE EVENT ERROR:",
        error
      );

      Alert.alert(
        "Error",
        error?.message ??
          "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
   * Cancel Event Creation
   */
  function handleCancel() {
    if (saving) return;

    resetForm();

    router.replace(
      "/(drawer)/calendar"
    );
  }

  return (
    <>
      <AppHeader
        title="New Event"
        subtitle="Create calendar event"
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

        <DateTimeRow
          label="Starts"
          value={startDate}
          onChange={setStartDate}
          showTime={!allDay}
        />

        <DateTimeRow
          label="Ends"
          value={endDate}
          onChange={setEndDate}
          showTime={!allDay}
        />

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
          title="Save Event"
          loading={saving}
          disabled={saving}
          onPress={handleSave}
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