import React from "react";
import {
  View,
 Text,
  StyleSheet,
  Pressable,
} from "react-native";

import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import {
  Trash2,
  MapPin,
  Clock,
} from "lucide-react-native";

import { CalendarEvent } from "@/services/supabase/calendar/calendarService";

import {
  Colors,
  Spacing,
} from "@/theme";

interface Props {
  event: CalendarEvent;

  onDelete(): void;

  onPress(): void;
}

export default function EventCard({
  event,
  onDelete,
  onPress,
}: Props) {
  function RightAction() {
    return (
      <Pressable
        style={styles.delete}
        onPress={onDelete}
      >
        <Trash2
          size={28}
          color="#fff"
        />

        <Text style={styles.deleteText}>
          Delete
        </Text>
      </Pressable>
    );
  }

  return (
    <Swipeable
      renderRightActions={RightAction}
    >
      <Pressable
        onPress={onPress}
        style={styles.card}
      >
        <View
          style={[
            styles.bar,
            {
              backgroundColor:
                event.color,
            },
          ]}
        />

        <View style={styles.info}>
          {!event.all_day && (
  <View style={styles.timeRow}>
    <Clock
      size={16}
      color={Colors.textSecondary}
    />

    <Text style={styles.eventTime}>
      {new Date(event.start_date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </Text>
  </View>
)}

          <Text style={styles.title}>
            {event.title}
          </Text>

          {!!event.location && (
            <Text style={styles.location}>
              📍 {event.location}
            </Text>
          )}
        </View>
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",

    backgroundColor: Colors.surface,

    borderRadius: 18,

    marginBottom: 14,

    overflow: "hidden",

    borderWidth: 1,

    borderColor: Colors.border,
  },

  bar: {
    width: 6,
  },

  info: {
    flex: 1,
    padding: 18,
  },

  title: {
    fontSize: 18,

    fontWeight: "700",

    color: Colors.text,

    marginTop: 4,
  },

  time: {
    color: Colors.textSecondary,

    fontSize: 14,
  },

  location: {
    marginTop: 8,

    color: Colors.textSecondary,
  },

  delete: {
    width: 110,

    backgroundColor: "#EF4444",

    justifyContent: "center",

    alignItems: "center",

    borderRadius: 18,

    marginBottom: 14,
  },

  deleteText: {
    color: "#fff",

    fontWeight: "700",

    marginTop: 4,
  },
});