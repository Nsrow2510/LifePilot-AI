import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Plus, CheckCircle2, Clock3, AlertTriangle } from "lucide-react-native";

import {
  AppHeader,
  AppTextInput,
  TaskCard,
  AddTaskModal,
} from "@/components";

import { Screen } from "@/components";
import { useTasks } from "@/hooks/useTasks";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import {
  TaskCategory,
  TaskPriority,
} from "@/types/task";

export default function TasksScreen() {
  const {
  tasks,
  isLoading,
  load,
  addTask,
  updateTask,
  toggleTask,
  deleteTask,
} = useTasks();

  const [modalVisible, setModalVisible] =
    useState(false);

  const [editingTaskId, setEditingTaskId] =
    useState<string | null>(null);

  const [editingTitle, setEditingTitle] =
    useState("");

  const [editingDescription, setEditingDescription] =
    useState("");

  const [editingPriority, setEditingPriority] =
    useState<TaskPriority>("medium");

  const [editingCategory, setEditingCategory] =
    useState<TaskCategory>();

  const [editingDueDate, setEditingDueDate] =
    useState<string>();

  const [searchQuery, setSearchQuery] =
    useState("");

  const [filter, setFilter] = useState<
    "All" | "Pending" | "Completed"
  >("All");

  const totalTasks = tasks.length;

  const completedTasks = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const pendingTasks = totalTasks - completedTasks;

  const overdueTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          !t.completed &&
          t.dueDate &&
          new Date(t.dueDate) < new Date()
      ).length,
    [tasks]
  );

  const progress =
    totalTasks === 0
      ? 0
      : Math.round(
          (completedTasks / totalTasks) * 100
        );

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesSearch =
          task.title
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          (task.description ?? "")
            .toLowerCase()
            .includes(searchQuery.toLowerCase());

        const matchesFilter =
          filter === "All"
            ? true
            : filter === "Completed"
            ? task.completed
            : !task.completed;

        return (
          matchesSearch &&
          matchesFilter
        );
      }),
    [tasks, searchQuery, filter]
  );

  const loadTasks = useCallback(async () => {
  await load();
}, [load]);

useEffect(() => {
  loadTasks();
}, [loadTasks]);

if (isLoading) {
  return (
    <Screen>
      <AppHeader title="Tasks" compact />

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text>Loading tasks...</Text>
      </View>
    </Screen>
  );
}
  return (
  <Screen>
    <AppHeader title="Tasks" compact />

    {/* Progress Card */}
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressTitle}>
          Today's Progress
        </Text>

        <Text style={styles.progressCount}>
          {completedTasks} / {totalTasks} Tasks
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress}%`,
            },
          ]}
        />
      </View>

      <Text style={styles.progressSubtitle}>
        {progress}% Completed
      </Text>
    </View>

    {/* Statistics */}
    <View style={styles.statsRow}>
      <View style={styles.statCard}>
        <Clock3
          size={22}
          color={Colors.warning}
        />

        <Text style={styles.statValue}>
          {pendingTasks}
        </Text>

        <Text style={styles.statLabel}>
          Pending
        </Text>
      </View>

      <View style={styles.statCard}>
        <CheckCircle2
          size={22}
          color={Colors.success}
        />

        <Text style={styles.statValue}>
          {completedTasks}
        </Text>

        <Text style={styles.statLabel}>
          Completed
        </Text>
      </View>

      <View style={styles.statCard}>
        <AlertTriangle
          size={22}
          color={Colors.error}
        />

        <Text style={styles.statValue}>
          {overdueTasks}
        </Text>

        <Text style={styles.statLabel}>
          Overdue
        </Text>
      </View>
    </View>

    {/* Search */}
    <AppTextInput
      placeholder="Search tasks..."
      value={searchQuery}
      onChangeText={setSearchQuery}
    />

    {/* Filters */}
    <View style={styles.filters}>
      {["All", "Pending", "Completed"].map(
        (item) => (
          <Pressable
            key={item}
            style={[
              styles.filterButton,
              filter === item &&
                styles.activeFilter,
            ]}
            onPress={() =>
              setFilter(
                item as
                  | "All"
                  | "Pending"
                  | "Completed"
              )
            }
          >
            <Text
              style={[
                styles.filterText,
                filter === item &&
                  styles.activeFilterText,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        )
      )}
    </View>

    <FlatList
  data={filteredTasks}
  keyExtractor={(item) => item.id}
  showsVerticalScrollIndicator={false}
  refreshing={isLoading}
  onRefresh={loadTasks}
  contentContainerStyle={{
    paddingBottom: 120,
  }}
  ListEmptyComponent={
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>📝</Text>

      <Text style={styles.emptyTitle}>
        No Tasks Yet
      </Text>

      <Text style={styles.emptySubtitle}>
        Tap the + button to create your first
        task.
      </Text>
    </View>
  }
  renderItem={({ item }) => (
    <TaskCard
      task={item}
      onToggle={() => toggleTask(item.id)}
      onEdit={() => {
        setEditingTaskId(item.id);
        setEditingTitle(item.title);
        setEditingDescription(
          item.description ?? ""
        );
        setEditingPriority(item.priority);
        setEditingCategory(item.category);
        setEditingDueDate(item.dueDate);

        setModalVisible(true);
      }}
      onDelete={() => deleteTask(item.id)}
    />
  )}
/>
          <AddTaskModal
        visible={modalVisible}
        title={editingTitle}
        description={editingDescription}
        priority={editingPriority}
        category={editingCategory}
        dueDate={editingDueDate}
        heading={
          editingTaskId
            ? "Edit Task"
            : "Add Task"
        }
        buttonTitle={
          editingTaskId
            ? "Save Changes"
            : "Create Task"
        }
        onClose={() => {
          setModalVisible(false);

          setEditingTaskId(null);
          setEditingTitle("");
          setEditingDescription("");

          setEditingPriority("medium");
          setEditingCategory(undefined);
          setEditingDueDate(undefined);
        }}
        onSave={async (
          title,
          description,
          priority,
          category,
          dueDate
        ) => {
          if (editingTaskId) {
            await updateTask(editingTaskId, {
              title,
              description,
              priority,
              category,
              dueDate,
            });
          } else {
            await addTask({
              title,
              description,
              completed: false,
              priority,
              category,
              dueDate,
            });
          }

          setModalVisible(false);

          setEditingTaskId(null);
          setEditingTitle("");
          setEditingDescription("");

          setEditingPriority("medium");
          setEditingCategory(undefined);
          setEditingDueDate(undefined);
        }}
      />

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          pressed && styles.fabPressed,
        ]}
        onPress={() => {
          setEditingTaskId(null);

          setEditingTitle("");
          setEditingDescription("");

          setEditingPriority("medium");
          setEditingCategory(undefined);
          setEditingDueDate(undefined);

          setModalVisible(true);
        }}
      >
        <Plus
          color="white"
          size={30}
          strokeWidth={2.5}
        />
      </Pressable>
    </Screen>
  );
}
const styles = StyleSheet.create({
  /* ---------------- Progress Card ---------------- */

  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,

    padding: Spacing.lg,

    marginTop: Spacing.md,
    marginBottom: Spacing.lg,

    borderWidth: 1,
    borderColor: Colors.border,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  progressTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },

  progressPercent: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
  },

  progressBar: {
    height: 10,

    backgroundColor: "#E8ECF2",

    borderRadius: Radius.full,

    marginTop: 18,

    overflow: "hidden",
  },

  progressFill: {
    height: "100%",

    backgroundColor: Colors.primary,

    borderRadius: Radius.full,
  },

  progressSubtitle: {
    marginTop: 12,

    color: Colors.textSecondary,

    fontSize: Typography.caption,
  },

  /* ---------------- Statistics ---------------- */

  statsRow: {
    flexDirection: "row",

    justifyContent: "space-between",

    marginBottom: Spacing.lg,
  },

  statCard: {
    flex: 1,

    backgroundColor: Colors.surface,

    borderRadius: Radius.lg,

    paddingVertical: 14,

    alignItems: "center",

    borderWidth: 1,
    borderColor: Colors.border,

    marginHorizontal: 4,
  },

  statValue: {
    marginTop: 6,

    fontSize: 22,

    fontWeight: "800",

    color: Colors.text,
  },

  statLabel: {
    marginTop: 2,

    fontSize: Typography.small,

    color: Colors.textSecondary,
  },

  /* ---------------- Filters ---------------- */

  filters: {
    flexDirection: "row",

    marginTop: -2,

    marginBottom: 18,
  },

  filterButton: {
    paddingHorizontal: 18,

    paddingVertical: 10,

    borderRadius: Radius.full,

    borderWidth: 1,

    borderColor: Colors.border,

    marginRight: 10,

    backgroundColor: Colors.surface,
  },

  activeFilter: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,

    shadowColor: Colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: {
        width: 0,
        height: 3,
    },

    elevation: 3,
},

  filterText: {
    color: Colors.text,

    fontWeight: "600",
  },

  activeFilterText: {
    color: Colors.white,
  },

  /* ---------------- Empty State ---------------- */

  emptyContainer: {
    alignItems: "center",

    marginTop: 80,

    paddingHorizontal: 30,
  },

  emptyEmoji: {
    fontSize: 60,
  },

  emptyTitle: {
    marginTop: 20,

    fontSize: 24,

    fontWeight: "700",

    color: Colors.text,
  },

  emptySubtitle: {
    marginTop: 10,

    textAlign: "center",

    color: Colors.textSecondary,

    fontSize: Typography.body,

    lineHeight: 24,
  },

  /* ---------------- Floating Button ---------------- */

  fab: {
    position: "absolute",

    right: 24,

    bottom: 96,

    width: 64,

    height: 64,

    borderRadius: 32,

    backgroundColor: Colors.primary,

    justifyContent: "center",

    alignItems: "center",

    shadowColor: "#000",

    shadowOpacity: 0.25,

    shadowRadius: 12,

    shadowOffset: {
      width: 0,
      height: 6,
    },

    elevation: 12,
  },

  fabPressed: {
    transform: [
      {
        scale: 0.94,
      },
    ],
  },

  progressCount: {
    marginTop: 6,

    fontSize: 16,

    fontWeight: "700",

    color: Colors.primary,
},
});