import React, {
  useRef,
} from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Mail,
  MailOpen,
  Star,
  AlertCircle,
  Trash2,
} from "lucide-react-native";

import {
  Swipeable,
} from "react-native-gesture-handler";

import {
  Colors,
  Radius,
} from "@/theme";

import { Email } from "@/types/email";

interface EmailCardProps {
  email: Email;

  onPress: () => void;

  onStar: () => void;

  onImportant: () => void;

  onRead: () => void;

  onDelete: () => void;
}

export default function EmailCard({
  email,
  onPress,
  onStar,
  onImportant,
  onRead,
  onDelete,
}: EmailCardProps) {
  const swipeableRef =
    useRef<Swipeable>(null);

  /*
   * ====================================================
   * LEFT SWIPE ACTIONS
   *
   * Swiping RIGHT -> LEFT reveals:
   *
   * 1. Read / Unread
   * 2. Delete
   * ====================================================
   */

  const renderRightActions = () => {
    return (
      <View
        style={
          styles.rightActions
        }
      >
        {/* ==========================================
            READ / UNREAD
        ========================================== */}

        <Pressable
          style={
            styles.readAction
          }
          onPress={async () => {
            swipeableRef.current?.close();

            try {
              await onRead();
            } catch (error) {
              console.error(
                "Failed to change email read status:",
                error
              );
            }
          }}
        >
          {email.isRead ? (
            <Mail
              size={24}
              color={Colors.white}
            />
          ) : (
            <MailOpen
              size={24}
              color={Colors.white}
            />
          )}

          <Text
            style={
              styles.actionText
            }
          >
            {email.isRead
              ? "Unread"
              : "Read"}
          </Text>
        </Pressable>

        {/* ==========================================
            DELETE
        ========================================== */}

        <Pressable
          style={
            styles.deleteAction
          }
          onPress={async () => {
            swipeableRef.current?.close();

            try {
              await onDelete();
            } catch (error) {
              console.error(
                "Failed to delete email:",
                error
              );
            }
          }}
        >
          <Trash2
            size={24}
            color={Colors.white}
          />

          <Text
            style={
              styles.actionText
            }
          >
            Delete
          </Text>
        </Pressable>
      </View>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={
        renderRightActions
      }

      /*
       * Disable the opposite
       * swipe direction.
       */
      renderLeftActions={
        undefined
      }

      overshootRight={false}

      overshootLeft={false}

      rightThreshold={40}

      friction={2}

      containerStyle={
        styles.swipeContainer
      }
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,

          !email.isRead &&
            styles.unreadCard,

          pressed &&
            styles.pressed,
        ]}
      >
        {/* ==========================================
            UNREAD DOT
        ========================================== */}

        <View
          style={[
            styles.unreadDot,

            email.isRead &&
              styles.hiddenDot,
          ]}
        />

        {/* ==========================================
            AVATAR
        ========================================== */}

        <View
          style={
            styles.avatar
          }
        >
          <Text
            style={
              styles.avatarText
            }
          >
            {(
              email.senderName ||
              email.senderEmail ||
              "?"
            )
              .charAt(0)
              .toUpperCase()}
          </Text>
        </View>

        {/* ==========================================
            EMAIL CONTENT
        ========================================== */}

        <View
          style={
            styles.content
          }
        >
          {/* TOP ROW */}

          <View
            style={
              styles.topRow
            }
          >
            <Text
              style={[
                styles.sender,

                !email.isRead &&
                  styles.unreadText,
              ]}
              numberOfLines={1}
            >
              {email.senderName ||
                email.senderEmail}
            </Text>

            <Text
              style={
                styles.date
              }
            >
              {formatDate(
                email.receivedAt
              )}
            </Text>
          </View>

          {/* SUBJECT */}

          <Text
            style={[
              styles.subject,

              !email.isRead &&
                styles.unreadText,
            ]}
            numberOfLines={1}
          >
            {email.subject ||
              "(No subject)"}
          </Text>

          {/* PREVIEW */}

          <Text
            style={
              styles.preview
            }
            numberOfLines={2}
          >
            {email.preview ||
              email.body ||
              ""}
          </Text>

          {/* BOTTOM */}

          <View
            style={
              styles.bottomRow
            }
          >
            <View
              style={
                styles.badges
              }
            >
              {email.isImportant && (
                <AlertCircle
                  size={15}
                  color={
                    Colors.primary
                  }
                />
              )}
            </View>

            <View
              style={
                styles.actions
              }
            >
              {/* STAR */}

              <Pressable
                hitSlop={8}
                onPress={(event) => {
                  event.stopPropagation();

                  onStar();
                }}
              >
                <Star
                  size={18}
                  color={
                    email.isStarred
                      ? Colors.primary
                      : Colors.textSecondary
                  }
                  fill={
                    email.isStarred
                      ? Colors.primary
                      : "transparent"
                  }
                />
              </Pressable>

              {/* IMPORTANT */}

              <Pressable
                hitSlop={8}
                onPress={(event) => {
                  event.stopPropagation();

                  onImportant();
                }}
              >
                <AlertCircle
                  size={18}
                  color={
                    email.isImportant
                      ? Colors.primary
                      : Colors.textSecondary
                  }
                />
              </Pressable>
            </View>
          </View>
        </View>
      </Pressable>
    </Swipeable>
  );
}

/*
 * ====================================================
 * DATE
 * ====================================================
 */

function formatDate(
  value: string
) {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "";
  }

  const now =
    new Date();

  if (
    date.toDateString() ===
    now.toDateString()
  ) {
    return date.toLocaleTimeString(
      undefined,
      {
        hour: "numeric",
        minute: "2-digit",
      }
    );
  }

  return date.toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
    }
  );
}

/*
 * ====================================================
 * STYLES
 * ====================================================
 */

const styles =
  StyleSheet.create({
    swipeContainer: {
      marginBottom: 8,

      borderRadius:
        Radius.lg,

      overflow: "hidden",
    },

    /*
     * ================================================
     * SWIPE ACTIONS
     * ================================================
     */

    rightActions: {
      flexDirection: "row",

      alignItems: "stretch",

      justifyContent:
        "flex-end",

      backgroundColor:
        "#DC2626",

      borderRadius:
        Radius.lg,
    },

    readAction: {
      width: 82,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        "#16A34A",

      gap: 5,
    },

    deleteAction: {
      width: 82,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        "#DC2626",

      gap: 5,
    },

    actionText: {
      color:
        Colors.white,

      fontSize: 12,

      fontWeight:
        "700",
    },

    /*
     * ================================================
     * CARD
     * ================================================
     */

    card: {
      minHeight: 108,

      flexDirection:
        "row",

      alignItems:
        "flex-start",

      paddingVertical: 14,

      paddingHorizontal: 14,

      backgroundColor:
        Colors.surface,

      borderWidth: 1,

      borderColor:
        Colors.border,

      borderRadius:
        Radius.lg,
    },

    unreadCard: {
      backgroundColor:
        Colors.surface,
    },

    pressed: {
      opacity: 0.7,
    },

    unreadDot: {
      width: 7,

      height: 7,

      borderRadius: 4,

      backgroundColor:
        Colors.primary,

      marginTop: 8,

      marginRight: 7,
    },

    hiddenDot: {
      opacity: 0,
    },

    /*
     * ================================================
     * AVATAR
     * ================================================
     */

    avatar: {
      width: 42,

      height: 42,

      borderRadius: 21,

      alignItems:
        "center",

      justifyContent:
        "center",

      backgroundColor:
        Colors.primary,

      marginRight: 12,
    },

    avatarText: {
      fontSize: 16,

      fontWeight:
        "700",

      color:
        Colors.white,
    },

    /*
     * ================================================
     * CONTENT
     * ================================================
     */

    content: {
      flex: 1,

      minWidth: 0,
    },

    topRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",
    },

    sender: {
      flex: 1,

      fontSize: 14,

      fontWeight:
        "600",

      color:
        Colors.text,

      marginRight: 8,
    },

    unreadText: {
      fontWeight:
        "800",
    },

    date: {
      fontSize: 11,

      color:
        Colors.textSecondary,
    },

    subject: {
      marginTop: 4,

      fontSize: 14,

      fontWeight:
        "600",

      color:
        Colors.text,
    },

    preview: {
      marginTop: 4,

      fontSize: 12,

      lineHeight: 17,

      color:
        Colors.textSecondary,
    },

    /*
     * ================================================
     * BOTTOM
     * ================================================
     */

    bottomRow: {
      flexDirection:
        "row",

      alignItems:
        "center",

      justifyContent:
        "space-between",

      marginTop: 8,
    },

    badges: {
      flexDirection:
        "row",

      alignItems:
        "center",
    },

    actions: {
      flexDirection:
        "row",

      alignItems:
        "center",

      gap: 14,
    },
  });