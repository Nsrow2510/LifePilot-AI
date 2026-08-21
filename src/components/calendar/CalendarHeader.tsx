import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native";

import { Colors, Spacing } from "@/theme";

interface Props {
  month: Date;
  onPrevious(): void;
  onNext(): void;
  onToday(): void;
}

export default function CalendarHeader({
  month,
  onPrevious,
  onNext,
  onToday,
}: Props) {
  const title = month.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  return (
    <View style={styles.container}>
      <Pressable onPress={onPrevious}>
        <ChevronLeft
          size={24}
          color={Colors.text}
        />
      </Pressable>

      <Pressable onPress={onToday}>
        <Text style={styles.title}>
          {title}
        </Text>
      </Pressable>

      <Pressable onPress={onNext}>
        <ChevronRight
          size={24}
          color={Colors.text}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    paddingHorizontal: Spacing.lg,
  },

  title: {
    fontSize: 22,

    fontWeight: "700",

    color: Colors.text,
  },
});