import React from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  ChevronDown,
  Mail,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import { EmailAccount } from "@/types/emailAccount";

interface Props {
  account: EmailAccount | null;
  onPress: () => void;
}

export default function EmailAccountSelector({
  account,
  onPress,
}: Props) {
  const provider =
    account?.provider ===
    "gmail"
      ? "Gmail"
      : account?.provider ===
        "outlook"
      ? "Outlook"
      : account?.provider ===
        "yahoo"
      ? "Yahoo Mail"
      : "Email";

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        pressed &&
          styles.pressed,
      ]}
    >
      <View
        style={
          styles.iconContainer
        }
      >
        <Mail
          size={21}
          color={
            Colors.primary
          }
        />
      </View>

      <View
        style={
          styles.info
        }
      >
        <Text
          style={
            styles.provider
          }
        >
          {provider}
        </Text>

        <Text
          numberOfLines={1}
          style={
            styles.email
          }
        >
          {account?.email ??
            "Select an account"}
        </Text>
      </View>

      <ChevronDown
        size={20}
        strokeWidth={2}
        color={
          Colors.textSecondary
        }
      />
    </Pressable>
  );
}

const styles =
  StyleSheet.create({
    container: {
      flexDirection:
        "row",

      alignItems:
        "center",

      minHeight: 64,

      paddingHorizontal:
        Spacing.md,

      paddingVertical:
        Spacing.sm,

      marginTop:
        Spacing.sm,

      marginBottom:
        Spacing.sm,

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,

      borderRadius:
        Radius.xl,
    },

    pressed: {
      opacity: 0.7,
    },

    iconContainer: {
      width: 42,

      height: 42,

      borderRadius: 21,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.background,

      marginRight:
        Spacing.md,
    },

    info: {
      flex: 1,
    },

    provider: {
      fontSize:
        Typography.body,

      fontWeight:
        "700",

      color:
        Colors.text,
    },

    email: {
      marginTop: 2,

      fontSize:
        Typography.small,

      color:
        Colors.textSecondary,
    },
  });