import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AppHeader,
  OverviewCard,
  DailyBriefingCard,
  QuickActionCard,
} from "@/components";

import {
  CalendarDays,
  FileText,
  ListTodo,
} from "lucide-react-native";

import { router } from "expo-router";

import { useTasks } from "@/hooks/useTasks";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function HomeScreen() {
  const { tasks } = useTasks();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const highPriorityTasks = tasks.filter(
    (task) =>
      task.priority === "high" &&
      !task.completed
  ).length;

  const todayTasks = tasks.filter(
    (task) => !task.completed
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <AppHeader
        showGreeting
        greeting="Good Morning 👋"
        name="Navneet"
        date={new Date().toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      />

      <View style={styles.body}>
        <OverviewCard
          totalTasks={totalTasks}
          pendingTasks={pendingTasks}
          completedTasks={completedTasks}
          highPriorityTasks={highPriorityTasks}
        />

        <DailyBriefingCard
          pendingTasks={pendingTasks}
        />

        <Text style={styles.sectionTitle}>
          Quick Actions
        </Text>

        <View style={styles.quickActions}>
          <QuickActionCard
            title="Task"
            icon={<ListTodo color={Colors.primary} size={26} />}
            onPress={() => router.push("/tasks")}
          />

          <QuickActionCard
            title="Event"
            icon={<CalendarDays color={Colors.primary} size={26} />}
            onPress={() => router.push("/calendar")}
          />

          <QuickActionCard
            title="Document"
            icon={<FileText color={Colors.primary} size={26} />}
            onPress={() => router.push("/documents")}
          />
        </View>

        <Text style={styles.sectionTitle}>
          Today's Tasks
        </Text>

        <View style={styles.placeholderCard}>
          {todayTasks.length === 0 ? (
            <Text style={styles.placeholderText}>
              No tasks yet.
            </Text>
          ) : (
            todayTasks.slice(0, 3).map((task) => (
              <Text
                key={task.id}
                style={styles.taskText}
              >
                • {task.title}
              </Text>
            ))
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Upcoming Events
        </Text>

        <View style={styles.placeholderCard}>
          <Text style={styles.placeholderText}>
            No events scheduled.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Recent Documents
        </Text>

        <View style={styles.placeholderCard}>
          <Text style={styles.placeholderText}>
            No documents added.
          </Text>
        </View>
      </View>
    </ScrollView>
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

  body: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.lg,
  },

  sectionTitle: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    fontSize: Typography.h3,
    fontWeight: "700",
    color: Colors.text,
  },

  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  placeholderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  placeholderText: {
    color: Colors.textSecondary,
    fontSize: Typography.body,
  },

  taskText: {
    fontSize: Typography.body,
    color: Colors.text,
    marginBottom: 8,
  },
});