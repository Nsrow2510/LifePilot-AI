import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SUGGESTIONS } from "@/constants/ai";
import SuggestionChip from "./SuggestionChip";

import {
  Colors,
  Typography,
} from "@/theme";

interface Props {
  onSuggestionPress: (
    prompt: string
  ) => void;
}

export default function Suggestions({
  onSuggestionPress,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        ✨ Try Asking
      </Text>

      <View style={styles.wrapper}>
        {SUGGESTIONS.slice(0, 6).map(
          (suggestion) => (
            <SuggestionChip
              key={suggestion}
              text={suggestion}
              onPress={() =>
                onSuggestionPress(suggestion)
              }
            />
          )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 6,
    marginHorizontal: 20,
    marginBottom: 24,
  },

  heading: {
    fontSize: Typography.h3,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 10,
  },

  wrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});