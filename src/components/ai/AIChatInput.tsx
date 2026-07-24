import React, { useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import {
  Mic,
  SendHorizontal,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
} from "@/theme";

interface AIChatInputProps {
  placeholder?: string;
  onSend?: (message: string) => void;
}

export default function AIChatInput({
  placeholder = "Ask LifePilot AI anything...",
  onSend,
}: AIChatInputProps) {
  const [message, setMessage] = useState("");

  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 250);

    return () => clearTimeout(timer);
  }, []);

  const handleSend = () => {
    const text = message.trim();

    if (!text) return;

    onSend?.(text);
    setMessage("");

    // Keep keyboard open after sending
    inputRef.current?.focus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          ref={inputRef}
          value={message}
          onChangeText={setMessage}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          multiline
          style={styles.input}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={handleSend}
        />

        <View style={styles.actions}>
          <Pressable
            style={styles.iconButton}
            disabled
          >
            <Mic
              size={22}
              color={Colors.textSecondary}
            />
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.sendButton,
              !message.trim() && styles.sendDisabled,
              pressed &&
                message.trim() &&
                styles.sendPressed,
            ]}
            disabled={!message.trim()}
            onPress={handleSend}
          >
            <SendHorizontal
              size={20}
              color="#FFFFFF"
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: Spacing.xl,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",

    backgroundColor: Colors.surface,

    borderRadius: Radius.xl,

    borderWidth: 1,
    borderColor: Colors.border,

    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    paddingVertical: Spacing.sm,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  input: {
    flex: 1,

    maxHeight: 120,

    fontSize: 16,

    color: Colors.text,

    paddingTop: 10,
    paddingBottom: 10,

    paddingRight: Spacing.md,
  },

  actions: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconButton: {
    width: 42,
    height: 42,

    borderRadius: 21,

    justifyContent: "center",
    alignItems: "center",

    marginRight: Spacing.sm,
  },

  sendButton: {
    width: 46,
    height: 46,

    borderRadius: 23,

    backgroundColor: Colors.primary,

    justifyContent: "center",
    alignItems: "center",
  },

  sendDisabled: {
    backgroundColor: Colors.border,
  },

  sendPressed: {
    transform: [
      {
        scale: 0.95,
      },
    ],
  },
});