import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Trash2,
  Circle,
  CircleCheckBig,
} from "lucide-react-native";

import { Task } from "@/types/task";

import {
  Colors,
  Radius,
  Typography,
} from "@/theme";

interface TaskCardProps {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

function formatTaskDate(date?: string) {
  if (!date) {
    return "Today";
  }

  const taskDate = new Date(date);

  const today = new Date();

  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (
    taskDate.toDateString() ===
    today.toDateString()
  ) {
    return "Today";
  }

  if (
    taskDate.toDateString() ===
    tomorrow.toDateString()
  ) {
    return "Tomorrow";
  }

  return taskDate.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
    }
  );
}

function getPriorityLabel(
  priority: Task["priority"]
) {
  switch (priority) {
    case "high":
      return "High priority";

    case "medium":
      return "Medium priority";

    default:
      return "Low priority";
  }
}

export default function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  return (
    <View style={styles.card}>
      {/* CHECKBOX */}

      <Pressable
        onPress={onToggle}
        hitSlop={8}
        style={styles.checkbox}
      >
        {task.completed ? (
          <CircleCheckBig
            size={34}
            color={Colors.primary}
            strokeWidth={2}
          />
        ) : (
          <Circle
            size={34}
            color="#E3E5EE"
            strokeWidth={2.4}
          />
        )}
      </Pressable>

      {/* CONTENT */}

      <Pressable
        style={styles.content}
        onPress={onEdit}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.title,
            task.completed &&
              styles.completedTitle,
          ]}
        >
          {task.title}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            styles.meta,
            task.completed &&
              styles.completedMeta,
          ]}
        >
          {formatTaskDate(task.dueDate)}
          {" • "}
          {getPriorityLabel(task.priority)}
        </Text>
      </Pressable>

      {/* DELETE */}

      <Pressable
        onPress={onDelete}
        hitSlop={12}
        style={styles.deleteButton}
      >
        <Trash2
          size={22}
          color="#7B7D91"
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",

    minHeight: 82,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor: Colors.surface,

    borderRadius: 22,

    borderWidth: 1,

    borderColor: "#E2E4EC",

    paddingHorizontal: 18,

    marginBottom: 14,
  },

  checkbox: {
    width: 38,

    height: 48,

    justifyContent: "center",

    alignItems: "flex-start",

    marginRight: 10,
  },

  content: {
    flex: 1,

    justifyContent: "center",

    paddingVertical: 16,

    paddingRight: 8,
  },

  title: {
    fontSize: 17,

    lineHeight: 22,

    fontWeight: "700",

    color: Colors.text,

    letterSpacing: -0.2,
  },

  meta: {
    marginTop: 4,

    fontSize: 14,

    lineHeight: 19,

    fontWeight: "500",

    color: Colors.textSecondary,
  },

  completedTitle: {
    textDecorationLine: "line-through",

    color: Colors.textSecondary,
  },

  completedMeta: {
    opacity: 0.7,
  },

  deleteButton: {
    width: 38,

    height: 48,

    justifyContent: "center",

    alignItems: "center",

    marginLeft: 4,
  },
});