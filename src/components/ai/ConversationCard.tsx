import React, { useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

import {
  ChevronRight,
  MessageSquare,
  Trash2,
} from "lucide-react-native";

import {
  AIConversation,
  useAIStore,
} from "@/store/aiStore";

import { getRelativeTime } from "@/utils/date";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

interface Props {
  conversation: AIConversation;
  onPress: () => void;
}

export default function ConversationCard({
  conversation,
  onPress,
}: Props) {
  const { deleteConversation } = useAIStore();

  const swipeableRef = useRef<Swipeable>(null);

  const [isSwipeOpen, setIsSwipeOpen] = useState(false);

  const preview =
    [...conversation.messages]
      .reverse()
      .find((message) => message.role === "user")
      ?.content ?? "No messages yet";

  const time = getRelativeTime(conversation.updatedAt);

  const renderRightActions = () => (
    <Pressable
      style={styles.deleteButton}
      onPress={() =>
        Alert.alert(
          "Delete Conversation",
          "This conversation will be permanently deleted.",
          [
            {
              text: "Cancel",
              style: "cancel",
              onPress: () => {
                swipeableRef.current?.close();
                setIsSwipeOpen(false);
              },
            },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => {
                swipeableRef.current?.close();
                setIsSwipeOpen(false);
                deleteConversation(conversation.id);
              },
            },
          ]
        )
      }
    >
      <Trash2
        size={24}
        color="#fff"
      />

      <Text style={styles.deleteText}>
        Delete
      </Text>
    </Pressable>
  );

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      overshootRight={false}
      onSwipeableWillOpen={() => setIsSwipeOpen(true)}
      onSwipeableClose={() => setIsSwipeOpen(false)}
    >
      <Pressable
        onPress={() => {
          if (!isSwipeOpen) {
            onPress();
          }
        }}
        style={({ pressed }) => [
          styles.card,
          pressed && !isSwipeOpen && styles.pressed,
        ]}
      >
        <View style={styles.iconContainer}>
          <MessageSquare
            size={22}
            color={Colors.primary}
          />
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text
              style={styles.title}
              numberOfLines={1}
            >
              {conversation.title}
            </Text>

            <Text style={styles.time}>
              {time}
            </Text>
          </View>

          <Text
            style={styles.subtitle}
            numberOfLines={1}
          >
            {preview}
          </Text>
        </View>

        {!isSwipeOpen && (
          <ChevronRight
            size={20}
            color={Colors.textSecondary}
          />
        )}
      </Pressable>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor: Colors.surface,

    marginBottom: Spacing.md,

    padding: Spacing.lg,

    borderRadius: 18,

    borderWidth: 1,
    borderColor: Colors.border,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  pressed: {
    transform: [{ scale: 0.98 }],
  },

  iconContainer: {
    width: 48,
    height: 48,

    borderRadius: 24,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: Colors.primary + "15",

    marginRight: Spacing.md,
  },

  content: {
    flex: 1,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    flex: 1,
    fontSize: Typography.body,
    fontWeight: "700",
    color: Colors.text,
    marginRight: Spacing.sm,
  },

  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },

  subtitle: {
    marginTop: 4,
    color: Colors.textSecondary,
    fontSize: Typography.caption,
  },

  deleteButton: {
    width: 110,

    marginBottom: Spacing.md,

    borderRadius: 18,

    backgroundColor: "#EF4444",

    justifyContent: "center",
    alignItems: "center",
  },

  deleteText: {
    marginTop: 6,
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
}); 