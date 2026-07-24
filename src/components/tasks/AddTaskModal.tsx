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

  heading?: string;
  buttonTitle?: string;

  onClose: () => void;

  onSave: (
    title: string,
    description: string,
    priority: TaskPriority,
    category?: TaskCategory,
    dueDate?: string
  ) => Promise<void>;
}

export default function AddTaskModal({
  visible,

  title: initialTitle = "",
  description: initialDescription = "",

  priority: initialPriority = "medium",
  category: initialCategory,
  dueDate: initialDueDate,

  heading = "Add Task",
  buttonTitle = "Create Task",

  onClose,
  onSave,
}: AddTaskModalProps) {
  const [title, setTitle] = useState(initialTitle);

  const [description, setDescription] =
    useState(initialDescription);

  const [priority, setPriority] =
    useState<TaskPriority>(initialPriority);

  const [category, setCategory] =
    useState<TaskCategory | undefined>(
      initialCategory
    );

  const [dueDate, setDueDate] =
    useState<string | undefined>(
      initialDueDate
    );

  useEffect(() => {
    if (visible) {
      setTitle(initialTitle);
      setDescription(initialDescription);

      setPriority(initialPriority);
      setCategory(initialCategory);
      setDueDate(initialDueDate);
    }
  }, [
    visible,
    initialTitle,
    initialDescription,
    initialPriority,
    initialCategory,
    initialDueDate,
  ]);

  const handleSave = async () => {
    if (!title.trim()) return;

    await onSave(
      title.trim(),
      description.trim(),
      priority,
      category,
      dueDate
    );

    setTitle("");
    setDescription("");

    setPriority("medium");
    setCategory(undefined);
    setDueDate(undefined);

    onClose();
  };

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
          Platform.OS === "ios" ? 20 : 0
        }
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={
            styles.scrollContent
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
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
              onChangeText={setDescription}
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

            <View style={styles.buttonContainer}>
              <PrimaryButton
                title={buttonTitle}
                onPress={handleSave}
              />

              <Pressable
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancel}>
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
    backgroundColor: "rgba(0,0,0,0.35)",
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
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,

    paddingHorizontal: Spacing.xl,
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