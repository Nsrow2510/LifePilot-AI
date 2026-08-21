import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * Schedule a notification for a task.
 *
 * reminder:
 * 0    = no reminder
 * 5    = 5 minutes before
 * 15   = 15 minutes before
 * 30   = 30 minutes before
 * 60   = 1 hour before
 * 1440 = 1 day before
 */
export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: string | undefined,
  reminder: number | undefined
) {
  // No due date
  if (!dueDate) {
    return null;
  }

  // No reminder
  if (!reminder || reminder <= 0) {
    return null;
  }

  const taskDate = new Date(dueDate);

  if (isNaN(taskDate.getTime())) {
    console.log(
      "Invalid task due date:",
      dueDate
    );

    return null;
  }

  const reminderDate = new Date(taskDate);

  reminderDate.setMinutes(
    reminderDate.getMinutes() - reminder
  );

  // Don't schedule notifications in the past
  if (
    reminderDate.getTime() <= Date.now()
  ) {
    return null;
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Task Reminder",

        body:
          reminder === 1
            ? `"${title}" is due in 1 minute.`
            : `"${title}" is due in ${formatReminder(
                reminder
              )}.`,

        data: {
          taskId,
          type: "task-reminder",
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

  return notificationId;
}

/**
 * Cancel an existing task reminder.
 */
export async function cancelTaskReminder(
  notificationId:
    | string
    | null
    | undefined
) {
  if (!notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(
      notificationId
    );
  } catch (error) {
    console.log(
      "Failed to cancel task notification:",
      error
    );
  }
}

/**
 * Format reminder duration
 * for the notification text.
 */
function formatReminder(
  minutes: number
) {
  if (minutes < 60) {
    return `${minutes} minutes`;
  }

  if (minutes === 60) {
    return "1 hour";
  }

  if (minutes < 1440) {
    const hours =
      minutes / 60;

    return `${hours} hours`;
  }

  if (minutes === 1440) {
    return "1 day";
  }

  const days =
    minutes / 1440;

  return `${days} days`;
}