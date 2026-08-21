import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";

import {
  AppHeader,
  TaskCard,
  AddTaskModal,
  Screen,
} from "@/components";

import { useTasks } from "@/hooks/useTasks";

import {
  Colors,
  Radius,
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

  const { user } = useAuth();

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
    "All" | "Today" | "Upcoming" | "Completed"
  >("All");

  const loadTasks = useCallback(async () => {
    if (!user) return;
    await load();
  }, [user, load]);

  useEffect(() => {
    if (user) {
      loadTasks();
    }
  }, [user, loadTasks]);

  const getDateString = (date: Date) => {
    return (
      date.getFullYear() +
      "-" +
      String(date.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(date.getDate()).padStart(2, "0")
    );
  };

  const todayString = getDateString(
    new Date()
  );

  const filteredTasks = useMemo(() => {
    const query =
      searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        task.title
          .toLowerCase()
          .includes(query) ||
        (task.description ?? "")
          .toLowerCase()
          .includes(query);

      if (!matchesSearch) {
        return false;
      }

      // Completed filter
      if (filter === "Completed") {
        return task.completed;
      }

      // All other filters show incomplete tasks
      if (task.completed) {
        return false;
      }

      // All tasks
      if (filter === "All") {
        return true;
      }

      // Today
      if (filter === "Today") {
        if (!task.dueDate) {
          return true;
        }

        return (
          getDateString(
            new Date(task.dueDate)
          ) === todayString
        );
      }

      // Upcoming
      if (filter === "Upcoming") {
        if (!task.dueDate) {
          return false;
        }

        return (
          getDateString(
            new Date(task.dueDate)
          ) > todayString
        );
      }

      return true;
    });
  }, [
    tasks,
    searchQuery,
    filter,
    todayString,
  ]);

  const handleEdit = (task: any) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingDescription(
      task.description ?? ""
    );
    setEditingPriority(task.priority);
    setEditingCategory(task.category);
    setEditingDueDate(task.dueDate);
    setModalVisible(true);
  };

  const resetModal = () => {
    setModalVisible(false);
    setEditingTaskId(null);
    setEditingTitle("");
    setEditingDescription("");
    setEditingPriority("medium");
    setEditingCategory(undefined);
    setEditingDueDate(undefined);
  };

  const handleSave = async (
    title: string,
    description: string,
    priority: TaskPriority,
    category: TaskCategory | undefined,
    dueDate: string | undefined,
    reminder: number | undefined
  ) => {
    if (editingTaskId) {
      await updateTask(
        editingTaskId,
        {
          title,
          description,
          priority,
          category,
          dueDate,
          reminder,
        }
      );
    } else {
      await addTask({
        title,
        description,
        completed: false,
        priority,
        category,
        dueDate,
        reminder,
      });
    }

    resetModal();
  };

  if (user && isLoading && tasks.length === 0) {
    return (
      <Screen>
        <AppHeader
          title="Tasks"
          subtitle="Things to focus on today"
          compact
        />

        <View style={styles.loading}>
          <Text style={styles.loadingText}>
            Loading tasks...
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.container}>

        {/* HEADER */}

        <AppHeader
          title="Tasks"
          subtitle="Things to focus on today"
          compact
        />

        {/* SEARCH */}

        <View style={styles.searchContainer}>
          <Search
            size={19}
            color={Colors.textSecondary}
            strokeWidth={2.2}
          />

          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* FILTERS */}

        <View style={styles.filterRow}>
          <View style={styles.chips}>
            {(
              [
                "All",
                "Today",
                "Upcoming",
                "Completed",
              ] as const
            ).map((item) => {
              const active =
                filter === item;

              return (
                <Pressable
                  key={item}
                  onPress={() =>
                    setFilter(item)
                  }
                  style={[
                    styles.filterChip,
                    active &&
                      styles.activeFilterChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active &&
                        styles.activeFilterChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            style={styles.addButton}
            onPress={() => {
              resetModal();
              setModalVisible(true);
            }}
          >
            <Plus
              size={24}
              color={Colors.white}
              strokeWidth={2.4}
            />
          </Pressable>
        </View>

        {/* SECTION HEADER */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {filter === "All"
              ? "All Tasks"
              : filter}
          </Text>

          <Pressable
            style={styles.filterButton}
          >
            <SlidersHorizontal
              size={16}
              color={Colors.primary}
            />

            <Text
              style={styles.filterButtonText}
            >
              Filter
            </Text>
          </Pressable>
        </View>

        {/* TASK LIST */}

        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={loadTasks}
          contentContainerStyle={
            styles.listContent
          }
          ListEmptyComponent={
            <View
              style={styles.emptyContainer}
            >
              <Text
                style={styles.emptyTitle}
              >
                No tasks here
              </Text>

              <Text
                style={styles.emptySubtitle}
              >
                Tap the + button to create
                a task.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onToggle={() =>
                toggleTask(item.id)
              }
              onEdit={() =>
                handleEdit(item)
              }
              onDelete={() =>
                deleteTask(item.id)
              }
            />
          )}
        />

        {/* ADD / EDIT MODAL */}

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
          onClose={resetModal}
          onSave={handleSave}
        />
      </View>
    </Screen>
  );
}

function TextInput({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const RNTextInput =
    require("react-native").TextInput;

  return (
    <RNTextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search tasks"
      placeholderTextColor={
        Colors.textSecondary
      }
      style={styles.searchInput}
      autoCapitalize="none"
      autoCorrect={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  searchContainer: {
    height: 46,

    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#F0F0F8",

    borderRadius: 14,

    paddingHorizontal: 14,

    marginTop: 10,
    marginBottom: 14,
  },

  searchInput: {
    flex: 1,

    marginLeft: 9,

    paddingVertical: 0,

    fontSize: 15,

    color: Colors.text,
  },

  filterRow: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    marginBottom: 18,
  },

  chips: {
    flexDirection: "row",

    alignItems: "center",

    flex: 1,
  },

  filterChip: {
    paddingHorizontal: 13,

    paddingVertical: 7,

    borderRadius: Radius.full,

    backgroundColor: "#EEEEFA",

    marginRight: 7,
  },

  activeFilterChip: {
    backgroundColor: Colors.primary,
  },

  filterChipText: {
    fontSize: 13,

    fontWeight: "700",

    color: Colors.primary,
  },

  activeFilterChipText: {
    color: Colors.white,
  },

  addButton: {
    width: 48,
    height: 48,

    borderRadius: 15,

    backgroundColor: Colors.primary,

    alignItems: "center",
    justifyContent: "center",

    marginLeft: 8,
  },

  sectionHeader: {
    flexDirection: "row",

    justifyContent:
      "space-between",

    alignItems: "center",

    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 20,

    fontWeight: "800",

    color: Colors.text,

    letterSpacing: -0.3,
  },

  filterButton: {
    flexDirection: "row",

    alignItems: "center",

    gap: 5,
  },

  filterButtonText: {
    fontSize: 14,

    fontWeight: "700",

    color: Colors.primary,
  },

  listContent: {
    paddingBottom: 120,
  },

  emptyContainer: {
    alignItems: "center",

    paddingTop: 70,

    paddingHorizontal: 30,
  },

  emptyTitle: {
    fontSize: 20,

    fontWeight: "700",

    color: Colors.text,
  },

  emptySubtitle: {
    marginTop: 8,

    fontSize: 14,

    textAlign: "center",

    color: Colors.textSecondary,
  },

  loading: {
    flex: 1,

    justifyContent: "center",

    alignItems: "center",
  },

  loadingText: {
    fontSize: 15,

    color: Colors.textSecondary,
  },
});