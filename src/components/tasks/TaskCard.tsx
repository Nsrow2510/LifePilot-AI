import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import {
  Trash2,
  Circle,
  CircleCheckBig,
  Pencil,
  CalendarDays,
  Tag,
  Flag,
} from "lucide-react-native";

import { Task } from "@/types/task";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

interface TaskCardProps {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function getPriorityColor(priority: Task["priority"]) {
  switch (priority) {
    case "high":
      return Colors.error;

    case "medium":
      return Colors.warning;

    default:
      return Colors.success;
  }
}

function getPriorityLabel(priority: Task["priority"]) {
  switch (priority) {
    case "high":
      return "High";

    case "medium":
      return "Medium";

    default:
      return "Low";
  }
}

function formatDueDate(date?: string) {
  if (!date) return null;

  const due = new Date(date);

  const today = new Date();

  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (due.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (due.toDateString() === tomorrow.toDateString()) {
    return "Tomorrow";
  }

  return due.toLocaleDateString();
}

function isOverdue(task: Task) {
  if (!task.dueDate || task.completed) {
    return false;
  }

  return new Date(task.dueDate) < new Date();
}

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const renderRightActions = () => (
    <Pressable
      style={styles.deleteButton}
      onPress={onDelete}
    >
      <Trash2
        color="white"
        size={24}
      />

      <Text style={styles.deleteText}>
        Delete
      </Text>
    </Pressable>
  );

  return (
    <ReanimatedSwipeable
      renderRightActions={renderRightActions}
      overshootRight={false}
    >
      <Pressable
        style={styles.card}
        onPress={onToggle}
      >
        {task.completed ? (
          <CircleCheckBig
            color={Colors.success}
            size={24}
          />
        ) : (
          <Circle
            color={Colors.textSecondary}
            size={24}
          />
        )}

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              task.completed &&
                styles.completed,
            ]}
          >
            {task.title}
          </Text>

          {!!task.description && (
            <Text style={styles.description}>
              {task.description}
            </Text>
          )}

          <View style={styles.metaContainer}>
            <View
              style={[
                styles.badge,
                {
                  borderColor:
                    getPriorityColor(
                      task.priority
                    ),
                },
              ]}
            >
              <Flag
                size={14}
                color={getPriorityColor(
                  task.priority
                )}
              />

              <Text
                style={[
                  styles.badgeText,
                  {
                    color:
                      getPriorityColor(
                        task.priority
                      ),
                  },
                ]}
              >
                {getPriorityLabel(
                  task.priority
                )}
              </Text>
            </View>

            {task.category && (
              <View style={styles.badge}>
                <Tag
                  size={14}
                  color={
                    Colors.textSecondary
                  }
                />

                <Text
                  style={
                    styles.badgeText
                  }
                >
                  {task.category}
                </Text>
              </View>
            )}

            {task.dueDate && (
              <View
                style={[
                  styles.badge,
                  isOverdue(task) &&
                    styles.overdueBadge,
                ]}
              >
                <CalendarDays
                  size={14}
                  color={
                    isOverdue(task)
                      ? Colors.error
                      : Colors.primary
                  }
                />

                <Text
                  style={[
                    styles.badgeText,
                    isOverdue(task) &&
                      styles.overdueText,
                  ]}
                >
                  {formatDueDate(
                    task.dueDate
                  )}
                </Text>
              </View>
            )}
          </View>
        </View>

        <Pressable
          style={styles.editButton}
          onPress={onEdit}
          hitSlop={10}
        >
          <Pencil
            size={20}
            color={Colors.primary}
          />
        </Pressable>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({  
  card: {
  flexDirection: "row",
  alignItems: "flex-start",

  backgroundColor: Colors.surface,

  borderRadius: Radius.xl,

  paddingVertical: 18,
  paddingHorizontal: 18,

  marginBottom: 14,

  borderWidth: 1,
  borderColor: "#EEF2F7",

  shadowColor: "#000",
  shadowOpacity: 0.05,
  shadowRadius: 12,
  shadowOffset: {
    width: 0,
    height: 4,
  },

  elevation: 3,
},

  content: {
    flex: 1,
    marginLeft: Spacing.md,
  },

  title: {
  fontSize: 19,
  fontWeight: "800",
  color: Colors.text,
  letterSpacing: -0.4,
},

  completed: {
    textDecorationLine: "line-through",
    color: Colors.textSecondary,
  },

  description: {
    marginTop: 8,
    color: Colors.textSecondary,
    fontSize: Typography.caption,
    lineHeight: 22,
  },

  metaContainer: {
  flexDirection: "row",
  flexWrap: "wrap",

  marginTop: 14,

  gap: 10,
},

  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.full,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: Colors.white,
  },

  badgeText: {
    marginLeft: 4,
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },

  overdueBadge: {
    borderColor: Colors.error,
    backgroundColor: "#FEF2F2",
  },

  overdueText: {
    color: Colors.error,
  },

  editButton: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },

  deleteButton: {
    width: 110,
    marginBottom: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.error,
    justifyContent: "center",
    alignItems: "center",
  },

  deleteText: {
    color: Colors.white,
    fontWeight: "700",
    marginTop: 4,
  },
});