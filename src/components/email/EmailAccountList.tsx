import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  CheckCircle2,
  ChevronRight,
  Plus,
} from "lucide-react-native";

import {
  Colors,
  Radius,
  Spacing,
  Typography,
} from "@/theme";

import {
  EmailAccount,
  EmailProvider,
} from "@/types/emailAccount";

interface EmailAccountListProps {
  accounts: EmailAccount[];

  onAddAccount: () => void;

  onSelectAccount: (
    account: EmailAccount
  ) => void;
}

function providerName(
  provider: EmailProvider
) {
  switch (provider) {
    case "gmail":
      return "Gmail";

    case "outlook":
      return "Outlook";

    case "yahoo":
      return "Yahoo Mail";

    case "imap":
      return "Other email";

    default:
      return "Email";
  }
}

export default function EmailAccountList({
  accounts,
  onAddAccount,
  onSelectAccount,
}: EmailAccountListProps) {
  return (
    <View>
      {accounts.map((account) => (
        <Pressable
          key={account.id}
          style={styles.accountCard}
          onPress={() =>
            onSelectAccount(account)
          }
        >
          <View style={styles.accountIcon}>
            <Text style={styles.accountIconText}>
              {account.email
                .charAt(0)
                .toUpperCase()}
            </Text>
          </View>

          <View style={styles.accountInfo}>
            <Text style={styles.provider}>
              {providerName(
                account.provider
              )}
            </Text>

            <Text
              style={styles.email}
              numberOfLines={1}
            >
              {account.email}
            </Text>
          </View>

          {account.isConnected && (
            <CheckCircle2
              size={20}
              color={Colors.success}
            />
          )}

          <ChevronRight
            size={20}
            color={Colors.textSecondary}
          />
        </Pressable>
      ))}

      <Pressable
        style={styles.addButton}
        onPress={onAddAccount}
      >
        <Plus
          size={20}
          color={Colors.primary}
        />

        <Text style={styles.addText}>
          Add account
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  accountCard: {
    flexDirection: "row",
    alignItems: "center",

    backgroundColor:
      Colors.surface,

    borderWidth: 1,
    borderColor:
      Colors.border,

    borderRadius:
      Radius.lg,

    padding: Spacing.md,

    marginBottom: Spacing.sm,
  },

  accountIcon: {
    width: 44,
    height: 44,

    borderRadius: 22,

    alignItems: "center",
    justifyContent: "center",

    backgroundColor:
      Colors.background,

    marginRight: Spacing.md,
  },

  accountIconText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
  },

  accountInfo: {
    flex: 1,
  },

  provider: {
    fontSize:
      Typography.body,

    fontWeight: "700",

    color: Colors.text,
  },

  email: {
    marginTop: 3,

    fontSize:
      Typography.small,

    color:
      Colors.textSecondary,
  },

  addButton: {
    flexDirection: "row",

    alignItems: "center",
    justifyContent: "center",

    paddingVertical: Spacing.md,

    borderRadius:
      Radius.lg,

    borderWidth: 1,

    borderColor:
      Colors.border,
  },

  addText: {
    marginLeft: Spacing.sm,

    fontSize:
      Typography.body,

    fontWeight: "600",

    color: Colors.primary,
  },
});