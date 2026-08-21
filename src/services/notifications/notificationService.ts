import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * Show notifications even when the app is open.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Ask the user for notification permission.
 */
export async function requestNotificationPermission() {
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  return finalStatus === "granted";
}

/**
 * Android notification channel.
 */
export async function setupNotificationChannel() {
  if (Platform.OS !== "android") return;

  await Notifications.setNotificationChannelAsync(
    "calendar-reminders",
    {
      name: "Calendar Reminders",
      importance:
        Notifications.AndroidImportance.HIGH,
      sound: "default",
    }
  );
}

/**
 * Schedule a calendar reminder.
 *
 * reminderMinutes:
 * 0     = no reminder
 * 5     = 5 minutes before
 * 15    = 15 minutes before
 * 30    = 30 minutes before
 * 60    = 1 hour before
 * 1440  = 1 day before
 */
export async function scheduleEventReminder(
  eventId: string,
  title: string,
  startDate: Date,
  reminderMinutes: number | null
) {
  // No reminder selected
  if (
    reminderMinutes === null ||
    reminderMinutes <= 0
  ) {
    return null;
  }

  // Calculate notification time
  const reminderDate = new Date(startDate);

  reminderDate.setMinutes(
    reminderDate.getMinutes() -
      reminderMinutes
  );

  // Don't schedule notifications in the past
  if (
    reminderDate.getTime() <= Date.now()
  ) {
    return null;
  }

  // Make sure Android channel exists
  await setupNotificationChannel();

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Calendar Reminder",

        body:
          reminderMinutes === 1
            ? `"${title}" starts in 1 minute.`
            : `"${title}" starts in ${reminderMinutes} minutes.`,

        data: {
          type: "calendar_event",
          eventId,
        },

        sound: "default",
      },

      trigger: {
        type:
          Notifications.SchedulableTriggerInputTypes
            .DATE,

        date: reminderDate,

        ...(Platform.OS === "android"
          ? {
              channelId:
                "calendar-reminders",
            }
          : {}),
      },
    });

  console.log(
    "Calendar reminder scheduled:",
    {
      eventId,
      title,
      reminderMinutes,
      reminderDate:
        reminderDate.toLocaleString(),
      notificationId,
    }
  );

  return notificationId;
}

/**
 * Cancel a previously scheduled reminder.
 */
export async function cancelEventReminder(
  notificationId:
    | string
    | null
    | undefined
) {
  if (!notificationId) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(
      notificationId
    );

    console.log(
      "Calendar reminder cancelled:",
      notificationId
    );
  } catch (error) {
    console.error(
      "Failed to cancel calendar reminder:",
      error
    );
  }
}