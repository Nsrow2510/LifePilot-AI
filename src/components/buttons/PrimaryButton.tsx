import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import {
  Colors,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/theme";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
}

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  secondary = false,
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.secondaryButton,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            secondary
              ? Colors.primary
              : Colors.white
          }
        />
      ) : (
        <Text
          style={[
            styles.text,
            secondary &&
              styles.secondaryText,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,

    paddingVertical: Spacing.lg,

    borderRadius: Radius.lg,

    alignItems: "center",
    justifyContent: "center",

    ...Shadows.small,
  },

  disabled: {
    opacity: 0.6,
  },

  text: {
    color: Colors.white,
    fontSize: Typography.body,
    fontWeight: "600",
  },

  secondaryButton: {
    backgroundColor: Colors.secondary,
  },

  secondaryText: {
    color: Colors.primary,
  },
});