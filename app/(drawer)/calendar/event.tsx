import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  ArrowLeft,
  Bell,
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react-native";

import { useCalendar } from "@/hooks/useCalendar";

import {
  Colors,
  Spacing,
} from "@/theme";

export default function EventDetailsScreen() {
  const { id } =
    useLocalSearchParams<{
      id: string;
    }>();

  const {
    events,
    deleteEvent,
  } = useCalendar();

  const event = events.find(
    (item) => item.id === id
  );

  if (!event) {
    return (
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() =>
                router.replace("/(drawer)/calendar")
            }
            style={styles.iconButton}
          >
            <ArrowLeft
              size={24}
              color={Colors.text}
            />
          </Pressable>

          <Text style={styles.topTitle}>
            Event
          </Text>

          <View style={styles.placeholder} />
        </View>

        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            Event not found
          </Text>

          <Text style={styles.notFoundText}>
            This event could not be loaded.
          </Text>
        </View>
      </View>
    );
  }

  const start = new Date(
    event.start_date
  );

  const end = new Date(
    event.end_date
  );

  const dateText =
    start.toLocaleDateString(
      undefined,
      {
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );

  const startTime =
    start.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });

  const endTime =
    end.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });

  function handleEdit() {
    router.push({
      pathname:
        "/(drawer)/calendar/edit",
      params: {
        id: event.id,
      },
    });
  }

  function handleDelete() {
    Alert.alert(
      "Delete Event",
      `Are you sure you want to delete "${event.title}"?`,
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
              await deleteEvent(event.id);

              router.replace(
                "/(drawer)/calendar"
              );
            } catch (error) {
              console.error(error);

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

  function getReminderText() {
    if (
      event.reminder === null ||
      event.reminder === undefined ||
      event.reminder === 0
    ) {
      return "No reminder";
    }

    if (event.reminder === 5) {
      return "5 minutes before";
    }

    if (event.reminder === 15) {
      return "15 minutes before";
    }

    if (event.reminder === 30) {
      return "30 minutes before";
    }

    if (event.reminder === 60) {
      return "1 hour before";
    }

    if (event.reminder === 1440) {
      return "1 day before";
    }

    return `${event.reminder} minutes before`;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() =>
  router.replace("/(drawer)/calendar")
}
          style={styles.iconButton}
        >
          <ArrowLeft
            size={24}
            color={Colors.text}
          />
        </Pressable>

        <Text style={styles.topTitle}>
          Event
        </Text>

        <Pressable
          onPress={handleEdit}
          style={styles.editButton}
        >
          <Pencil
            size={17}
            color={Colors.primary}
          />

          <Text style={styles.editText}>
            Edit
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.content
        }
      >
        {/* Event title */}
        <View style={styles.titleSection}>
          <View
            style={[
              styles.colorBar,
              {
                backgroundColor:
                  event.color ||
                  Colors.primary,
              },
            ]}
          />

          <View style={styles.titleContent}>
            <Text style={styles.title}>
              {event.title}
            </Text>

            <Text style={styles.category}>
              {event.category}
            </Text>
          </View>
        </View>

        {/* Date and time */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <CalendarDays
              size={22}
              color={Colors.primary}
            />

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                {dateText}
              </Text>

              {event.all_day ? (
                <Text
                  style={styles.infoSubtitle}
                >
                  All-day
                </Text>
              ) : (
                <View style={styles.timeRow}>
                  <Clock
                    size={16}
                    color={
                      Colors.textSecondary
                    }
                  />

                  <Text
                    style={styles.infoSubtitle}
                  >
                    {startTime} – {endTime}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Location */}
        {!!event.location && (
          <View style={styles.card}>
            <View style={styles.infoRow}>
              <MapPin
                size={22}
                color={Colors.primary}
              />

              <View
                style={styles.infoContent}
              >
                <Text
                  style={styles.infoLabel}
                >
                  Location
                </Text>

                <Text
                  style={styles.infoTitle}
                >
                  {event.location}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Description */}
        {!!event.description && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Description
            </Text>

            <Text style={styles.description}>
              {event.description}
            </Text>
          </View>
        )}

        {/* Reminder */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Bell
              size={22}
              color={Colors.primary}
            />

            <View
              style={styles.infoContent}
            >
              <Text style={styles.infoLabel}>
                Reminder
              </Text>

              <Text style={styles.infoTitle}>
                {getReminderText()}
              </Text>
            </View>
          </View>
        </View>

        {/* Category */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <View
              style={[
                styles.colorPreview,
                {
                  backgroundColor:
                    event.color ||
                    Colors.primary,
                },
              ]}
            />

            <View
              style={styles.infoContent}
            >
              <Text style={styles.infoLabel}>
                Category
              </Text>

              <Text style={styles.infoTitle}>
                {event.category}
              </Text>
            </View>
          </View>
        </View>

        {/* Delete */}
        <Pressable
          onPress={handleDelete}
          style={styles.deleteButton}
        >
          <Trash2
            size={19}
            color="#EF4444"
          />

          <Text style={styles.deleteText}>
            Delete Event
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:
      Colors.background,
  },

  topBar: {
    height: 110,
    paddingTop: 48,
    paddingHorizontal: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor:
      Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  topTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },

  placeholder: {
    width: 44,
  },

  editButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor:
      Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  editText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: "700",
  },

  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    paddingBottom: 50,
  },

  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  colorBar: {
    width: 6,
    height: 64,
    borderRadius: 3,
    marginRight: 15,
  },

  titleContent: {
    flex: 1,
  },

  title: {
    fontSize: 30,
    fontWeight: "800",
    color: Colors.text,
  },

  category: {
    marginTop: 5,
    fontSize: 15,
    fontWeight: "600",
    color:
      Colors.textSecondary,
  },

  card: {
    backgroundColor:
      Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginBottom: 14,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
    marginLeft: 15,
  },

  infoLabel: {
    fontSize: 13,
    color:
      Colors.textSecondary,
    marginBottom: 3,
  },

  infoTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },

  infoSubtitle: {
    marginTop: 5,
    fontSize: 15,
    color:
      Colors.textSecondary,
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 5,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 10,
  },

  description: {
    fontSize: 16,
    lineHeight: 24,
    color:
      Colors.textSecondary,
  },

  colorPreview: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },

  deleteButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor:
      Colors.surface,
    borderWidth: 1,
    borderColor: "#FECACA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 10,
  },

  deleteText: {
    color: "#EF4444",
    fontSize: 16,
    fontWeight: "700",
  },

  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  notFoundTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },

  notFoundText: {
    marginTop: 8,
    color:
      Colors.textSecondary,
    fontSize: 15,
  },
});