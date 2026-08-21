import React from "react";
import { getLocalDateString } from "@/utils/date";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import { Colors, Spacing } from "@/theme";

interface Props {
  month: Date;
  selectedDate: string;
  onSelectDate: (date: string) => void;

  events: {
    start_date: string;
    color: string;
  }[];
}

const WEEK_DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export default function MonthGrid({
  month,
  selectedDate,
  onSelectDate,
  events,
}: Props) {
  const today = new Date();

  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);
  const firstWeekday = firstDay.getDay();

  const daysInMonth = new Date(
    year,
    monthIndex + 1,
    0
  ).getDate();

  const daysInPreviousMonth = new Date(
    year,
    monthIndex,
    0
  ).getDate();

  const cells: {
    date: Date;
    currentMonth: boolean;
  }[] = [];

  // Previous month
  for (let i = firstWeekday - 1; i >= 0; i--) {
    cells.push({
      date: new Date(
        year,
        monthIndex - 1,
        daysInPreviousMonth - i
      ),
      currentMonth: false,
    });
  }

  // Current month
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      date: new Date(year, monthIndex, day),
      currentMonth: true,
    });
  }

  // Next month
  let nextDay = 1;

  while (cells.length < 42) {
    cells.push({
      date: new Date(
        year,
        monthIndex + 1,
        nextDay++
      ),
      currentMonth: false,
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.weekHeader}>
        {WEEK_DAYS.map((day) => (
          <Text
            key={day}
            style={styles.weekDay}
          >
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell) => {
          const iso = getLocalDateString(cell.date);

          const isSelected =
            iso === selectedDate;

          const isToday =
            cell.date.toDateString() ===
            today.toDateString();

          const dayEvents = events.filter(
            (event) => {
              const eventDate = new Date(
                event.start_date
              );

              return (
                eventDate.getFullYear() ===
                  cell.date.getFullYear() &&
                eventDate.getMonth() ===
                  cell.date.getMonth() &&
                eventDate.getDate() ===
                  cell.date.getDate()
              );
            }
          );

          return (
            <Pressable
              key={iso}
              style={[
                styles.dayCell,
                isSelected &&
                  styles.selectedCell,
              ]}
              onPress={() =>
                onSelectDate(iso)
              }
            >
              <>
                <Text
                  style={[
                    styles.dayText,

                    !cell.currentMonth &&
                      styles.otherMonth,

                    isToday &&
                      styles.todayText,

                    isSelected &&
                      styles.selectedText,
                  ]}
                >
                  {cell.date.getDate()}
                </Text>

                {dayEvents.length > 0 && (
                  <View
                    style={styles.dotsRow}
                  >
                    {dayEvents
                      .slice(0, 3)
                      .map(
                        (
                          event,
                          index
                        ) => (
                          <View
                            key={index}
                            style={[
                              styles.dot,
                              {
                                backgroundColor:
                                  event.color,
                              },
                            ]}
                          />
                        )
                      )}
                  </View>
                )}
              </>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },

  weekHeader: {
    flexDirection: "row",
    marginBottom: 10,
  },

  weekDay: {
    flex: 1,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    marginBottom: 6,
  },

  dayText: {
    fontSize: 16,
    color: Colors.text,
  },

  otherMonth: {
    color: Colors.textSecondary,
    opacity: 0.4,
  },

  todayText: {
    color: Colors.primary,
    fontWeight: "700",
  },

  selectedCell: {
    backgroundColor: Colors.primary,
  },

  selectedText: {
    color: "#fff",
    fontWeight: "700",
  },

  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 3,
  },

  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginHorizontal: 1,
  },
});