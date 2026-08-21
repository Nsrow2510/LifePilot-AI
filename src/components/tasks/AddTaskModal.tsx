import React, { useEffect, useState } from "react";

import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppTextInput } from "@/components/inputs";
import { PrimaryButton } from "@/components/buttons";

import PrioritySelector from "./PrioritySelector";
import CategorySelector from "./CategorySelector";
import DueDatePicker from "./DueDatePicker";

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

interface AddTaskModalProps {
  visible: boolean;

  title?: string;
  description?: string;

  priority?: TaskPriority;
  category?: TaskCategory;
  dueDate?: string;

  reminder?: number | null;

  heading?: string;
  buttonTitle?: string;

  onClose: () => void;

  onSave: (
    title: string,
    description: string,
    priority: TaskPriority,
    category?: TaskCategory,
    dueDate?: string,
    reminder?: number | null
  ) => Promise<void>;
}

const REMINDER_OPTIONS = [
  {
    label: "None",
    value: null,
  },
  {
    label: "5 minutes before",
    value: 5,
  },
  {
    label: "15 minutes before",
    value: 15,
  },
  {
    label: "30 minutes before",
    value: 30,
  },
  {
    label: "1 hour before",
    value: 60,
  },
];

export default function AddTaskModal({
  visible,

  title: initialTitle = "",
  description: initialDescription = "",

  priority: initialPriority = "medium",
  category: initialCategory,
  dueDate: initialDueDate,

  reminder: initialReminder = null,

  heading = "Add Task",
  buttonTitle = "Create Task",

  onClose,
  onSave,
}: AddTaskModalProps) {
  const [title, setTitle] =
    useState(initialTitle);

  const [description, setDescription] =
    useState(initialDescription);

  const [priority, setPriority] =
    useState<TaskPriority>(
      initialPriority
    );

  const [category, setCategory] =
    useState<
      TaskCategory | undefined
    >(initialCategory);

  const [dueDate, setDueDate] =
    useState<string | undefined>(
      initialDueDate
    );

  const [reminder, setReminder] =
    useState<number | null>(
      initialReminder
    );

  useEffect(() => {
    if (!visible) return;

    setTitle(initialTitle);

    setDescription(
      initialDescription
    );

    setPriority(initialPriority);

    setCategory(initialCategory);

    setDueDate(initialDueDate);

    setReminder(initialReminder);
  }, [
    visible,
    initialTitle,
    initialDescription,
    initialPriority,
    initialCategory,
    initialDueDate,
    initialReminder,
  ]);

  const handleSave = async () => {
    if (!title.trim()) return;

    /*
     * A reminder only makes sense
     * when a due date exists.
     */
    const finalReminder =
      dueDate ? reminder : null;

    await onSave(
      title.trim(),
      description.trim(),
      priority,
      category,
      dueDate,
      finalReminder
    );

    setTitle("");
    setDescription("");

    setPriority("medium");

    setCategory(undefined);

    setDueDate(undefined);

    setReminder(null);

    onClose();
  };

  const selectedReminder =
    REMINDER_OPTIONS.find(
      (option) =>
        option.value === reminder
    );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : "height"
        }
        keyboardVerticalOffset={
          Platform.OS === "ios"
            ? 20
            : 0
        }
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={
            styles.scrollContent
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={
            false
          }
        >
          <View style={styles.container}>
            <Text style={styles.heading}>
              {heading}
            </Text>

            <AppTextInput
              label="Title"
              placeholder="Task title"
              value={title}
              onChangeText={setTitle}
            />

            <AppTextInput
              label="Description"
              placeholder="Optional"
              value={description}
              onChangeText={
                setDescription
              }
            />

            <Text style={styles.label}>
              Priority
            </Text>

            <PrioritySelector
              value={priority}
              onChange={setPriority}
            />

            <Text style={styles.label}>
              Category
            </Text>

            <CategorySelector
              value={category}
              onChange={setCategory}
            />

            <Text style={styles.label}>
              Due Date
            </Text>

            <DueDatePicker
              value={dueDate}
              onChange={setDueDate}
            />

            <Text style={styles.label}>
              Reminder
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={
                false
              }
              contentContainerStyle={
                styles.reminderContainer
              }
            >
              {REMINDER_OPTIONS.map(
                (option) => {
                  const selected =
                    option.value ===
                    reminder;

                  return (
                    <Pressable
                      key={
                        option.label
                      }
                      disabled={!dueDate}
                      onPress={() =>
                        setReminder(
                          option.value
                        )
                      }
                      style={[
                        styles.reminderButton,

                        selected &&
                          styles.reminderButtonSelected,

                        !dueDate &&
                          styles.reminderButtonDisabled,
                      ]}
                    >
                      <Text
                        style={[
                          styles.reminderText,

                          selected &&
                            styles.reminderTextSelected,

                          !dueDate &&
                            styles.reminderTextDisabled,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                }
              )}
            </ScrollView>

            {!dueDate && (
              <Text
                style={
                  styles.reminderHint
                }
              >
                Select a due date to enable
                reminders.
              </Text>
            )}

            {dueDate &&
              selectedReminder && (
                <Text
                  style={
                    styles.selectedReminder
                  }
                >
                  🔔{" "}
                  {selectedReminder.label}
                </Text>
              )}

            <View
              style={
                styles.buttonContainer
              }
            >
              <PrimaryButton
                title={buttonTitle}
                onPress={handleSave}
              />

              <Pressable
                style={
                  styles.cancelButton
                }
                onPress={onClose}
              >
                <Text
                  style={styles.cancel}
                >
                  Cancel
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor:
      "rgba(0,0,0,0.35)",
  },

  scrollView: {
    maxHeight: "90%",
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
  },

  container: {
    backgroundColor: Colors.surface,

    borderTopLeftRadius:
      Radius.xl,

    borderTopRightRadius:
      Radius.xl,

    paddingHorizontal:
      Spacing.xl,

    paddingTop: Spacing.xl,

    paddingBottom: 40,

    borderWidth: 1,

    borderColor: Colors.border,
  },

  heading: {
    fontSize: Typography.h2,

    fontWeight: "700",

    color: Colors.text,

    marginBottom: Spacing.xl,
  },

  label: {
    fontSize: Typography.body,

    fontWeight: "600",

    color: Colors.text,

    marginTop: Spacing.md,

    marginBottom: Spacing.sm,
  },

  reminderContainer: {
    paddingVertical: 4,
    gap: 8,
  },

  reminderButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,

    borderRadius: Radius.full,

    backgroundColor: Colors.background,

    borderWidth: 1,

    borderColor: Colors.border,
  },

  reminderButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  reminderButtonDisabled: {
    opacity: 0.45,
  },

  reminderText: {
    color: Colors.text,

    fontSize: Typography.small,

    fontWeight: "600",
  },

  reminderTextSelected: {
    color: Colors.white,
  },

  reminderTextDisabled: {
    color: Colors.textSecondary,
  },

  reminderHint: {
    marginTop: 8,

    color: Colors.textSecondary,

    fontSize: Typography.small,
  },

  selectedReminder: {
    marginTop: 8,

    color: Colors.primary,

    fontSize: Typography.small,

    fontWeight: "600",
  },

  buttonContainer: {
    marginTop: Spacing.xl,

    marginBottom: Spacing.md,
  },

  cancelButton: {
    marginTop: Spacing.md,

    paddingVertical: Spacing.sm,
  },

  cancel: {
    textAlign: "center",

    color: Colors.error,

    fontSize: Typography.body,

    fontWeight: "600",
  },
});