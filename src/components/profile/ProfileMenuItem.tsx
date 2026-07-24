import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ChevronRight } from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

interface Props {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  danger?: boolean;
}

export default function ProfileMenuItem({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: Props) {
  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
    >
      <View style={styles.left}>
        {icon}

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              danger && styles.danger,
            ]}
          >
            {title}
          </Text>

          {subtitle && (
            <Text style={styles.subtitle}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      {!danger && (
        <ChevronRight
          size={20}
          color={Colors.textSecondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,

    borderRadius: Radius.lg,

    padding: Spacing.lg,

    marginBottom: Spacing.md,

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    borderWidth: 1,

    borderColor: Colors.border,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  textContainer: {
    marginLeft: 14,
  },

  title: {
    fontSize: Typography.body,
    fontWeight: "600",
    color: Colors.text,
  },

  subtitle: {
    marginTop: 2,
    fontSize: Typography.small,
    color: Colors.textSecondary,
  },

  danger: {
    color: Colors.error,
  },
});