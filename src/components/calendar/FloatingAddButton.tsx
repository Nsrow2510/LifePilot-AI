import React from "react";
import {
  Pressable,
  StyleSheet,
} from "react-native";

import { Plus } from "lucide-react-native";

import {
  Colors,
  Shadows,
} from "@/theme";

interface Props {
  onPress(): void;
}

export default function FloatingAddButton({
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.button}
    >
      <Plus
        size={28}
        color="#fff"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",

    right: 24,

    bottom: 32,

    width: 62,

    height: 62,

    borderRadius: 31,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: Colors.primary,

    ...Shadows.medium,
  },
});