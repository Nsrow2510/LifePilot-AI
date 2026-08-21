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
  const deleteConversation = useAIStore(
    (state) => state.deleteConversation
  );

  const swipeableRef = useRef<Swipeable>(null);

  const [isSwipeOpen, setIsSwipeOpen] =
    useState(false);

  const preview =
    [...conversation.messages]
      .reverse()
      .find(
        (message) => message.role === "user"
      )?.content ?? "No messages yet";

  const time = getRelativeTime(
    conversation.updatedAt
  );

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
              onPress: async () => {
                swipeableRef.current?.close();
                setIsSwipeOpen(false);

                await deleteConversation(
                  conversation.id
                );
              },
            },
          ]
        )
      }
    >
      <Trash2
        size={20}
        color="#FFFFFF"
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
      onSwipeableWillOpen={() =>
        setIsSwipeOpen(true)
      }
      onSwipeableClose={() =>
        setIsSwipeOpen(false)
      }
    >
      <Pressable
        onPress={() => {
          if (!isSwipeOpen) {
            onPress();
          }
        }}
        style={({ pressed }) => [
          styles.card,
          pressed &&
            !isSwipeOpen &&
            styles.pressed,
        ]}
      >
        <View style={styles.iconContainer}>
          <MessageSquare
            size={19}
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
            size={18}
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

    minHeight: 76,

    backgroundColor: Colors.surface,

    marginBottom: 10,

    paddingHorizontal: 14,
    paddingVertical: 11,

    borderRadius: 16,

    borderWidth: 1,
    borderColor: Colors.border,

    shadowColor: "#000",
    shadowOpacity: 0.035,
    shadowRadius: 7,
    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 2,
  },

  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.985 }],
  },

  iconContainer: {
    width: 42,
    height: 42,

    borderRadius: 21,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: Colors.primary + "12",

    marginRight: 12,
  },

  content: {
    flex: 1,
    justifyContent: "center",
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    flex: 1,
    fontSize: Typography.body,
    fontWeight: "600",
    color: Colors.text,
    marginRight: 8,
  },

  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },

  subtitle: {
    marginTop: 3,
    color: Colors.textSecondary,
    fontSize: Typography.caption,
  },

  deleteButton: {
    width: 92,

    marginBottom: 10,

    borderRadius: 16,

    backgroundColor: "#EF4444",

    justifyContent: "center",
    alignItems: "center",
  },

  deleteText: {
    marginTop: 4,
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },
});