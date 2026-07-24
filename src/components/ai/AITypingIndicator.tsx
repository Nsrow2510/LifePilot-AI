import React, {
  useEffect,
  useRef,
} from "react";

import {
  Animated,
  StyleSheet,
  View,
} from "react-native";

import { Bot } from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
} from "@/theme";

export default function AITypingIndicator() {
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 350,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const a1 = animateDot(dot1, 0);
    const a2 = animateDot(dot2, 150);
    const a3 = animateDot(dot3, 300);

    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Bot
          size={18}
          color={Colors.primary}
        />
      </View>

      <View style={styles.bubble}>
        <Animated.View
          style={[
            styles.dot,
            { opacity: dot1 },
          ]}
        />

        <Animated.View
          style={[
            styles.dot,
            { opacity: dot2 },
          ]}
        />

        <Animated.View
          style={[
            styles.dot,
            { opacity: dot3 },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: Spacing.lg,
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,

    backgroundColor: Colors.surface,

    borderWidth: 1,
    borderColor: Colors.border,

    justifyContent: "center",
    alignItems: "center",

    marginRight: Spacing.sm,
  },

  bubble: {
    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,

    backgroundColor: Colors.surface,

    borderRadius: Radius.xl,
    borderTopLeftRadius: 8,

    borderWidth: 1,
    borderColor: Colors.border,
  },

  dot: {
    width: 8,
    height: 8,

    borderRadius: 4,

    backgroundColor: Colors.primary,

    marginHorizontal: 3,
  },
});