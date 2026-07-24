import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

interface DueDatePickerProps {
  value?: string;
  onChange: (date?: string) => void;
}

export default function DueDatePicker({
  value,
  onChange,
}: DueDatePickerProps) {
  const [showPicker, setShowPicker] = useState(false);

  const selectedDate = value ? new Date(value) : new Date();

  const handleChange = (
    event: DateTimePickerEvent,
    date?: Date
  ) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (date) {
      onChange(date.toISOString());
    }
  };

  const formattedDate = value
    ? new Date(value).toLocaleDateString()
    : "Select Due Date";

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.button}
        onPress={() => setShowPicker(true)}
      >
        <Text
          style={[
            styles.text,
            !value && styles.placeholder,
          ]}
        >
          📅 {formattedDate}
        </Text>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleChange}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    marginBottom: 16,
  },

  button: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#FFFFFF",
  },

  text: {
    fontSize: 16,
    color: "#111827",
  },

  placeholder: {
    color: "#9CA3AF",
  },
});