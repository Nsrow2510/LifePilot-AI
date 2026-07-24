import React from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

import { OnboardingItem } from "@/constants/onboarding";

interface Props {
  item: OnboardingItem;
}

export default function OnboardingCard({
  item,
}: Props) {
  return (
    <View style={styles.container}>
      <Image
        source={item.image}
        style={styles.image}
        resizeMode="contain"
      />

      <Text style={styles.title}>
        {item.title}
      </Text>

      <Text style={styles.subtitle}>
        {item.subtitle}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: 380,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },

  image: {
    width: 220,
    height: 220,
    marginBottom: 50,
  },

  title: {
    fontSize: Typography.h1,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },

  subtitle: {
    fontSize: Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 28,
  },
});