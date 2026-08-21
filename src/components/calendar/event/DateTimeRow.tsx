import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import {
  Calendar,
  Clock,
  X,
  Check,
} from "lucide-react-native";

import {
  Colors,
  Spacing,
  Radius,
  Shadows,
} from "@/theme";

interface Props {
  label: string;
  value: Date;
  onChange(date: Date): void;
}

type PickerMode = "date" | "time" | null;

export default function DateTimeRow({
  label,
  value,
  onChange,
}: Props) {
  const [pickerMode, setPickerMode] =
    useState<PickerMode>(null);

  // Temporary value while picker is open
  const [tempValue, setTempValue] =
    useState<Date>(value);

  function openDatePicker() {
    setTempValue(new Date(value));
    setPickerMode("date");
  }

  function openTimePicker() {
    setTempValue(new Date(value));
    setPickerMode("time");
  }

  function handlePickerChange(
    _: any,
    selected?: Date
  ) {
    if (!selected) return;

    const updated = new Date(tempValue);

    if (pickerMode === "date") {
      updated.setFullYear(
        selected.getFullYear(),
        selected.getMonth(),
        selected.getDate()
      );
    }

    if (pickerMode === "time") {
      updated.setHours(
        selected.getHours(),
        selected.getMinutes(),
        0,
        0
      );
    }

    setTempValue(updated);
  }

  function handleCancel() {
    // Discard temporary value
    setTempValue(new Date(value));
    setPickerMode(null);
  }

  function handleConfirm() {
    // Save temporary value
    onChange(new Date(tempValue));
    setPickerMode(null);
  }

  function formatDate(date: Date) {
    return (
      date.getFullYear() +
      "-" +
      String(date.getMonth() + 1).padStart(
        2,
        "0"
      ) +
      "-" +
      String(date.getDate()).padStart(
        2,
        "0"
      )
    );
  }

  function formatTime(date: Date) {
    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.row}>
        {/* DATE BUTTON */}
        <Pressable
          style={styles.button}
          onPress={openDatePicker}
        >
          <Calendar
            size={19}
            color={Colors.primary}
          />

          <Text style={styles.text}>
            {formatDate(value)}
          </Text>
        </Pressable>

        {/* TIME BUTTON */}
        <Pressable
          style={styles.button}
          onPress={openTimePicker}
        >
          <Clock
            size={19}
            color={Colors.primary}
          />

          <Text style={styles.text}>
            {formatTime(value)}
          </Text>
        </Pressable>
      </View>

      {/* PICKER MODAL */}
      <Modal
        visible={pickerMode !== null}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            {/* HEADER */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {pickerMode === "date"
                    ? "Select Date"
                    : "Select Time"}
                </Text>

                <Text
                  style={
                    styles.modalSubtitle
                  }
                >
                  {pickerMode === "date"
                    ? formatDate(tempValue)
                    : formatTime(tempValue)}
                </Text>
              </View>

              <Pressable
                onPress={handleCancel}
                style={styles.closeButton}
              >
                <X
                  size={20}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* PICKER */}
            <View style={styles.pickerContainer}>
              {pickerMode && (
                <DateTimePicker
                  value={tempValue}
                  mode={pickerMode}
                  display="spinner"
                  themeVariant="light"
                  accentColor={Colors.primary}
                  onChange={
                    handlePickerChange
                  }
                  style={styles.picker}
                />
              )}
            </View>

            {/* ACTIONS */}
            <View style={styles.actions}>
              <Pressable
                style={[
                  styles.actionButton,
                  styles.cancelButton,
                ]}
                onPress={handleCancel}
              >
                <Text
                  style={
                    styles.cancelText
                  }
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.actionButton,
                  styles.confirmButton,
                ]}
                onPress={handleConfirm}
              >
                <Check
                  size={18}
                  color={Colors.white}
                />

                <Text
                  style={
                    styles.confirmText
                  }
                >
                  Confirm
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },

  label: {
    marginBottom: 8,
    fontWeight: "600",
    color: Colors.text,
    fontSize: 16,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: Colors.surface,

    borderRadius: 16,

    borderWidth: 1,
    borderColor: Colors.border,

    paddingVertical: 16,
  },

  text: {
    marginLeft: 8,
    color: Colors.text,
    fontWeight: "500",
    fontSize: 15,
  },

  /* ---------------- MODAL ---------------- */

  overlay: {
    flex: 1,

    backgroundColor:
      "rgba(15, 23, 42, 0.35)",

    justifyContent: "center",
    alignItems: "center",

    paddingHorizontal: 24,
  },

  modal: {
    width: "100%",

    backgroundColor:
      Colors.background,

    borderRadius: 24,

    paddingTop: 20,
    paddingHorizontal: 18,
    paddingBottom: 18,

    ...Shadows.small,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    paddingHorizontal: 4,
    marginBottom: 8,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },

  modalSubtitle: {
    marginTop: 3,
    fontSize: 14,
    color: Colors.textSecondary,
  },

  closeButton: {
    width: 36,
    height: 36,

    borderRadius: 18,

    alignItems: "center",
    justifyContent: "center",

    backgroundColor: Colors.surface,

    borderWidth: 1,
    borderColor: Colors.border,
  },

  pickerContainer: {
    alignItems: "center",
    justifyContent: "center",

    height: 190,

    overflow: "hidden",
  },

  picker: {
    width: "100%",
    height: 190,
  },

  /* ---------------- ACTIONS ---------------- */

  actions: {
    flexDirection: "row",
    gap: 10,

    marginTop: 8,
  },

  actionButton: {
    flex: 1,

    minHeight: 50,

    borderRadius: 14,

    alignItems: "center",
    justifyContent: "center",

    flexDirection: "row",
    gap: 7,
  },

  cancelButton: {
    backgroundColor: Colors.surface,

    borderWidth: 1,
    borderColor: Colors.border,
  },

  confirmButton: {
    backgroundColor: Colors.primary,
  },

  cancelText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "600",
  },

  confirmText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
});