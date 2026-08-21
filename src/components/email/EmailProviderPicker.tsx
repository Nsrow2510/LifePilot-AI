import React from "react";

import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Mail,
  ChevronRight,
  X,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

export type EmailProviderOption =
  | "gmail"
  | "outlook"
  | "yahoo"
  | "imap";

interface EmailProviderPickerProps {
  visible: boolean;

  onSelect: (
    provider: EmailProviderOption
  ) => void;

  onClose: () => void;
}

interface ProviderItemProps {
  name: string;

  description: string;

  provider: EmailProviderOption;

  onPress: () => void;

  available: boolean;
}

export default function EmailProviderPicker({
  visible,
  onSelect,
  onClose,
}: EmailProviderPickerProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={
          styles.overlay
        }
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View
          style={
            styles.sheet
          }
        >
          {/* Header */}

          <View
            style={
              styles.header
            }
          >
            <View>
              <Text
                style={
                  styles.title
                }
              >
                Add Email Account
              </Text>

              <Text
                style={
                  styles.subtitle
                }
              >
                Choose your email provider
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              style={
                styles.closeButton
              }
            >
              <X
                size={20}
                color={
                  Colors.text
                }
              />
            </Pressable>
          </View>

          {/* Providers */}

          <View
            style={
              styles.providerList
            }
          >
            <ProviderItem
              name="Gmail"
              description="Connect your Google account"
              provider="gmail"
              available
              onPress={() =>
                onSelect("gmail")
              }
            />

            <ProviderItem
              name="Outlook"
              description="Microsoft Outlook and Microsoft 365"
              provider="outlook"
              available={false}
              onPress={() =>
                onSelect("outlook")
              }
            />

            <ProviderItem
              name="Yahoo Mail"
              description="Connect your Yahoo mailbox"
              provider="yahoo"
              available={false}
              onPress={() =>
                onSelect("yahoo")
              }
            />

            <ProviderItem
              name="Other Email"
              description="IMAP / custom email provider"
              provider="imap"
              available={false}
              onPress={() =>
                onSelect("imap")
              }
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

/*
 * ====================================================
 * PROVIDER ITEM
 * ====================================================
 */

function ProviderItem({
  name,
  description,
  provider,
  onPress,
  available,
}: ProviderItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.providerItem,
        !available &&
          styles.providerItemDisabled,
      ]}
    >
      {/* Icon */}

      <View
        style={
          styles.providerIcon
        }
      >
        <Mail
          size={22}
          color={
            available
              ? Colors.primary
              : Colors.textSecondary
          }
        />
      </View>

      {/* Text */}

      <View
        style={
          styles.providerText
        }
      >
        <View
          style={
            styles.nameRow
          }
        >
          <Text
            style={[
              styles.providerName,
              !available &&
                styles.disabledText,
            ]}
          >
            {name}
          </Text>

          {!available && (
            <View
              style={
                styles.comingSoonBadge
              }
            >
              <Text
                style={
                  styles.comingSoonText
                }
              >
                Coming soon
              </Text>
            </View>
          )}
        </View>

        <Text
          style={[
            styles.providerDescription,
            !available &&
              styles.disabledText,
          ]}
        >
          {description}
        </Text>
      </View>

      {/* Arrow */}

      <ChevronRight
        size={20}
        color={
          available
            ? Colors.textSecondary
            : Colors.border
        }
      />
    </Pressable>
  );
}

/*
 * ====================================================
 * STYLES
 * ====================================================
 */

const styles = StyleSheet.create({
  overlay: {
    flex: 1,

    justifyContent: "flex-end",

    backgroundColor:
      "rgba(0,0,0,0.35)",
  },

  sheet: {
    backgroundColor:
      Colors.background,

    borderTopLeftRadius:
      Radius.xl,

    borderTopRightRadius:
      Radius.xl,

    paddingHorizontal:
      Spacing.lg,

    paddingTop:
      Spacing.lg,

    paddingBottom:
      Spacing.xl,
  },

  header: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginBottom:
      Spacing.lg,
  },

  title: {
    fontSize:
      Typography.h2,

    fontWeight: "700",

    color: Colors.text,
  },

  subtitle: {
    marginTop: 4,

    fontSize:
      Typography.small,

    color:
      Colors.textSecondary,
  },

  closeButton: {
    width: 38,

    height: 38,

    borderRadius: 19,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor:
      Colors.surface,

    borderWidth: 1,

    borderColor:
      Colors.border,
  },

  providerList: {
    gap: 10,
  },

  providerItem: {
    flexDirection: "row",

    alignItems: "center",

    minHeight: 76,

    paddingHorizontal:
      Spacing.md,

    paddingVertical:
      Spacing.md,

    borderRadius:
      Radius.lg,

    backgroundColor:
      Colors.surface,

    borderWidth: 1,

    borderColor:
      Colors.border,
  },

  providerItemDisabled: {
    opacity: 0.65,
  },

  providerIcon: {
    width: 46,

    height: 46,

    borderRadius: 23,

    alignItems: "center",

    justifyContent: "center",

    backgroundColor:
      Colors.background,

    borderWidth: 1,

    borderColor:
      Colors.border,

    marginRight:
      Spacing.md,
  },

  providerText: {
    flex: 1,
  },

  nameRow: {
    flexDirection: "row",

    alignItems: "center",

    gap: 8,
  },

  providerName: {
    fontSize:
      Typography.body,

    fontWeight: "700",

    color: Colors.text,
  },

  providerDescription: {
    marginTop: 3,

    fontSize:
      Typography.small,

    color:
      Colors.textSecondary,
  },

  disabledText: {
    color:
      Colors.textSecondary,
  },

  comingSoonBadge: {
    paddingHorizontal: 7,

    paddingVertical: 3,

    borderRadius: 6,

    backgroundColor:
      Colors.background,

    borderWidth: 1,

    borderColor:
      Colors.border,
  },

  comingSoonText: {
    fontSize: 9,

    fontWeight: "700",

    color:
      Colors.textSecondary,
  },
});