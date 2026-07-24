import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  TextInputProps,
} from "react-native";

import { Eye, EyeOff } from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export default function AppTextInput({
  label,
  error,
  secureTextEntry,
  ...props
}: AppTextInputProps) {
  const [secure, setSecure] = useState(
    secureTextEntry ?? false
  );

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}

      <View
        style={[
          styles.inputContainer,
          error && styles.errorBorder,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholderTextColor={Colors.textSecondary}
          secureTextEntry={secure}
          {...props}
        />

        {secureTextEntry && (
          <Pressable
            onPress={() => setSecure(!secure)}
          >
            {secure ? (
              <EyeOff
                size={22}
                color={Colors.textSecondary}
              />
            ) : (
              <Eye
                size={22}
                color={Colors.textSecondary}
              />
            )}
          </Pressable>
        )}
      </View>

      {error && (
        <Text style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },

  label: {
    marginBottom: Spacing.sm,
    fontWeight: "600",
    color: Colors.text,
    fontSize: Typography.caption,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    height: 56,
  },

  input: {
    flex: 1,
    color: Colors.text,
    fontSize: Typography.body,
  },

  errorBorder: {
    borderColor: Colors.error,
  },

  error: {
    marginTop: Spacing.sm,
    color: Colors.error,
    fontSize: Typography.small,
  },
});