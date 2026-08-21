import React, { useState } from "react";

import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import {
  Calendar,
  Clock,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Typography,
} from "@/theme";

interface DueDatePickerProps {
  value?: string;
  onChange: (value?: string) => void;
}

type PickerMode = "date" | "time" | null;

export default function DueDatePicker({
  value,
  onChange,
}: DueDatePickerProps) {
  const [pickerMode, setPickerMode] =
    useState<PickerMode>(null);

  const [tempDate, setTempDate] =
    useState<Date>(
      value ? new Date(value) : new Date()
    );

  const currentDate = value
    ? new Date(value)
    : new Date();

  /*
   * Open date picker
   */
  function openDatePicker() {
    setTempDate(
      value ? new Date(value) : new Date()
    );

    setPickerMode("date");
  }

  /*
   * Open time picker
   */
  function openTimePicker() {
    if (!value) return;

    setTempDate(new Date(value));

    setPickerMode("time");
  }

  /*
   * Change temporary picker value.
   *
   * We DON'T save it yet.
   * It is only saved after
   * pressing Confirm.
   */
  function handlePickerChange(
    event: any,
    selected?: Date
  ) {
    if (!selected) return;

    const updated = new Date(tempDate);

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

    setTempDate(updated);
  }

  /*
   * Confirm picker
   */
  function handleConfirm() {
    onChange(tempDate.toISOString());

    setPickerMode(null);
  }

  /*
   * Cancel picker
   */
  function handleCancel() {
    setPickerMode(null);
  }

  /*
   * Remove due date
   */
  function clearDate() {
    onChange(undefined);
  }

  return (
    <View style={styles.container}>
      {/* DATE + TIME BUTTONS */}
      <View style={styles.row}>
        {/* DATE */}
        <Pressable
          style={styles.button}
          onPress={openDatePicker}
        >
          <Calendar
            size={20}
            color={Colors.primary}
          />

          <Text style={styles.text}>
            {value
              ? currentDate
                  .toISOString()
                  .split("T")[0]
              : "Select date"}
          </Text>
        </Pressable>

        {/* TIME */}
        <Pressable
          style={[
            styles.button,
            !value &&
              styles.disabledButton,
          ]}
          disabled={!value}
          onPress={openTimePicker}
        >
          <Clock
            size={20}
            color={
              value
                ? Colors.primary
                : Colors.textSecondary
            }
          />

          <Text
            style={[
              styles.text,
              !value &&
                styles.disabledText,
            ]}
          >
            {value
              ? currentDate.toLocaleTimeString(
                  [],
                  {
                    hour: "numeric",
                    minute: "2-digit",
                  }
                )
              : "Select time"}
          </Text>
        </Pressable>
      </View>

      {/* REMOVE DATE */}
      {value && (
        <Pressable
          onPress={clearDate}
          style={styles.clearButton}
        >
          <Text style={styles.clearText}>
            Remove due date
          </Text>
        </Pressable>
      )}

      {/* CUSTOM WHITE PICKER MODAL */}
      <Modal
        visible={pickerMode !== null}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* HEADER */}
            <View style={styles.modalHeader}>
              <Text
                style={styles.modalTitle}
              >
                {pickerMode === "date"
                  ? "Select Due Date"
                  : "Select Due Time"}
              </Text>
            </View>

            {/* PICKER */}
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={tempDate}
                mode={
                  pickerMode === "date"
                    ? "date"
                    : "time"
                }
                display={
                  Platform.OS === "ios"
                    ? "spinner"
                    : "default"
                }
                themeVariant="light"
                textColor="#111827"
                accentColor={
                  Colors.primary
                }
                onChange={
                  handlePickerChange
                }
              />
            </View>

            {/* BUTTONS */}
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.cancelButton}
                onPress={handleCancel}
              >
                <Text
                  style={
                    styles.cancelButtonText
                  }
                >
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={styles.confirmButton}
                onPress={handleConfirm}
              >
                <Text
                  style={
                    styles.confirmButtonText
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
    width: "100%",
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  button: {
    flex: 1,

    minHeight: 58,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    backgroundColor: Colors.surface,

    borderWidth: 1,

    borderColor: Colors.border,

    borderRadius: Radius.lg,

    paddingHorizontal: 12,
  },

  disabledButton: {
    opacity: 0.5,
  },

  text: {
    marginLeft: 8,

    color: Colors.text,

    fontSize: Typography.body,

    fontWeight: "500",
  },

  disabledText: {
    color: Colors.textSecondary,
  },

  clearButton: {
    alignSelf: "flex-start",

    marginTop: 8,

    paddingVertical: 4,
  },

  clearText: {
    color: Colors.error,

    fontSize: Typography.small,

    fontWeight: "600",
  },

  /* ---------------- MODAL ---------------- */

  modalOverlay: {
    flex: 1,

    backgroundColor:
      "rgba(0, 0, 0, 0.35)",

    justifyContent: "center",

    alignItems: "center",

    paddingHorizontal: 20,
  },

  modalContainer: {
    width: "100%",

    maxWidth: 420,

    backgroundColor: "#FFFFFF",

    borderRadius: 24,

    overflow: "hidden",

    elevation: 10,

    shadowColor: "#000",

    shadowOpacity: 0.2,

    shadowRadius: 20,

    shadowOffset: {
      width: 0,
      height: 8,
    },
  },

  modalHeader: {
    paddingTop: 22,

    paddingBottom: 8,

    alignItems: "center",
  },

  modalTitle: {
    fontSize: 20,

    fontWeight: "700",

    color: "#111827",
  },

  pickerContainer: {
    backgroundColor: "#FFFFFF",

    alignItems: "center",

    justifyContent: "center",

    minHeight: 190,
  },

  modalButtons: {
    flexDirection: "row",

    borderTopWidth: 1,

    borderTopColor: "#E5E7EB",
  },

  cancelButton: {
    flex: 1,

    paddingVertical: 18,

    alignItems: "center",

    backgroundColor: "#FFFFFF",
  },

  confirmButton: {
    flex: 1,

    paddingVertical: 18,

    alignItems: "center",

    backgroundColor: "#FFFFFF",

    borderLeftWidth: 1,

    borderLeftColor: "#E5E7EB",
  },

  cancelButtonText: {
    fontSize: 17,

    fontWeight: "600",

    color: "#6B7280",
  },

  confirmButtonText: {
    fontSize: 17,

    fontWeight: "700",

    color: Colors.primary,
  },
});