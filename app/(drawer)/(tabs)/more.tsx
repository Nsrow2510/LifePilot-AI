import React from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";

import {
  Repeat2,
  FileText,
  Bell,
  User,
  ChevronRight,
  Trash2,
  Sparkles,
} from "lucide-react-native";

import { router } from "expo-router";

import {
  Screen,
} from "@/components";

import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useTasks } from "@/hooks/useTasks";

import {
  Colors,
} from "@/theme";

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const {
    profile,
    clearProfile,
  } = useProfile();

  const { clear } = useTasks();

  const firstName =
    profile?.full_name
      ?.trim()
      ?.split(" ")[0] ||
    user?.email
      ?.split("@")[0] ||
    "User";

  const userInitial =
    firstName
      .charAt(0)
      .toUpperCase();

  async function handleLogout() {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              clear();
              clearProfile();

              await signOut();

              router.replace(
                "/(drawer)/(tabs)/home"
              );
            } catch (error) {
              console.log(
                "Logout Error:",
                error
              );
            }
          },
        },
      ]
    );
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              More
            </Text>

            <Text style={styles.subtitle}>
              Keep your life in one place
            </Text>
          </View>

          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {userInitial}
            </Text>
          </View>
        </View>

        {/* MANAGE */}

        <Text style={styles.sectionTitle}>
          Manage
        </Text>

        <View style={styles.manageCard}>

          <ManageRow
            icon={
              <Repeat2
                size={23}
                color={Colors.primary}
              />
            }
            title="Subscriptions"
            value="2 active"
            onPress={() =>
              router.push(
                "/subscriptions"
              )
            }
          />

          <ManageRow
            icon={
              <FileText
                size={23}
                color={Colors.primary}
              />
            }
            title="Documents"
            value="Files and notes"
            onPress={() =>
              router.push(
                "/documents"
              )
            }
          />

          <ManageRow
            icon={
              <Bell
                size={23}
                color={Colors.primary}
              />
            }
            title="Notifications"
            value="On"
            onPress={() =>
              router.push(
                "/notifications"
              )
            }
          />

          <ManageRow
            icon={
              <User
                size={23}
                color={Colors.primary}
              />
            }
            title="Profile & settings"
            value="Account"
            onPress={() =>
              router.push(
                "/settings"
              )
            }
            last
          />

        </View>

        {/* SUBSCRIPTIONS */}

        <View style={styles.subscriptionHeader}>
          <Text
            style={styles.sectionTitle}
          >
            Subscriptions
          </Text>

          <Pressable
            onPress={() =>
              router.push(
                "/subscriptions"
              )
            }
          >
            <Text style={styles.addText}>
              Add
            </Text>
          </Pressable>
        </View>

        <SubscriptionCard
          name="Figma Professional"
          price="$15.00 / monthly"
          renewal="Renews Tomorrow"
        />

        <SubscriptionCard
          name="Spotify"
          price="$11.99 / monthly"
          renewal="Renews Aug 28"
        />

        {/* PREMIUM */}

        <View style={styles.premiumCard}>
          <View
            style={styles.premiumLabelRow}
          >
            <Sparkles
              size={19}
              color={Colors.white}
            />

            <Text
              style={styles.premiumLabel}
            >
              LIFE PILOT PREMIUM
            </Text>
          </View>

          <Text
            style={styles.premiumTitle}
          >
            Make your day feel lighter.
          </Text>

          <Text
            style={styles.premiumText}
          >
            Unlock deeper briefs, unlimited
            document summaries, and
            proactive insights.
          </Text>
        </View>

        {/* LOGOUT */}

        {user ? (
          <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Trash2
              size={18}
              color={Colors.error}
            />

            <Text
              style={styles.logoutText}
            >
              Logout
            </Text>
          </Pressable>
        ) : null}

      </ScrollView>
    </Screen>
  );
}

/* =========================================
   MANAGE ROW
========================================= */

function ManageRow({
  icon,
  title,
  value,
  onPress,
  last = false,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.manageRow,
        !last && styles.manageRowBorder,
      ]}
      onPress={onPress}
    >
      <View style={styles.rowIcon}>
        {icon}
      </View>

      <Text style={styles.rowTitle}>
        {title}
      </Text>

      <Text style={styles.rowValue}>
        {value}
      </Text>

      <ChevronRight
        size={22}
        color={Colors.textSecondary}
      />
    </Pressable>
  );
}

/* =========================================
   SUBSCRIPTION CARD
========================================= */

function SubscriptionCard({
  name,
  price,
  renewal,
}: {
  name: string;
  price: string;
  renewal: string;
}) {
  return (
    <View style={styles.subscriptionCard}>
      <View style={styles.subscriptionIcon}>
        <Repeat2
          size={21}
          color="#16A67A"
        />
      </View>

      <View
        style={styles.subscriptionInfo}
      >
        <Text
          style={styles.subscriptionName}
          numberOfLines={1}
        >
          {name}
        </Text>

        <Text
          style={styles.subscriptionDetails}
          numberOfLines={1}
        >
          {price} · {renewal}
        </Text>
      </View>

      <Pressable>
        <Trash2
          size={21}
          color={Colors.textSecondary}
        />
      </Pressable>
    </View>
  );
}

/* =========================================
   STYLES
========================================= */

const styles = StyleSheet.create({
  container: {
    paddingBottom: 120,
  },

  header: {
    flexDirection: "row",

    justifyContent:
      "space-between",

    alignItems: "flex-start",

    marginBottom: 28,
  },

  title: {
    fontSize: 34,

    lineHeight: 38,

    fontWeight: "800",

    color: Colors.text,

    letterSpacing: -0.8,
  },

  subtitle: {
    marginTop: 4,

    fontSize: 17,

    color: Colors.textSecondary,
  },

  avatar: {
    width: 54,

    height: 54,

    borderRadius: 17,

    backgroundColor:
      Colors.primary,

    justifyContent: "center",

    alignItems: "center",
  },

  avatarText: {
    color: Colors.white,

    fontSize: 24,

    fontWeight: "800",
  },

  sectionTitle: {
    fontSize: 23,

    fontWeight: "800",

    color: Colors.text,

    letterSpacing: -0.4,
  },

  manageCard: {
    marginTop: 14,

    backgroundColor:
      Colors.surface,

    borderRadius: 22,

    borderWidth: 1,

    borderColor: Colors.border,

    overflow: "hidden",
  },

  manageRow: {
    minHeight: 64,

    flexDirection: "row",

    alignItems: "center",

    paddingHorizontal: 18,
  },

  manageRowBorder: {
    borderBottomWidth: 1,

    borderBottomColor:
      Colors.border,
  },

  rowIcon: {
    width: 34,

    alignItems: "flex-start",
  },

  rowTitle: {
    flex: 1,

    fontSize: 17,

    fontWeight: "700",

    color: Colors.text,
  },

  rowValue: {
    marginRight: 12,

    fontSize: 15,

    color: Colors.textSecondary,
  },

  subscriptionHeader: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginTop: 28,

    marginBottom: 12,
  },

  addText: {
    fontSize: 17,

    fontWeight: "800",

    color: Colors.primary,
  },

  subscriptionCard: {
    minHeight: 88,

    flexDirection: "row",

    alignItems: "center",

    backgroundColor:
      Colors.surface,

    borderRadius: 20,

    borderWidth: 1,

    borderColor: Colors.border,

    paddingHorizontal: 16,

    marginBottom: 12,
  },

  subscriptionIcon: {
    width: 48,

    height: 48,

    borderRadius: 15,

    backgroundColor: "#E8F8F2",

    justifyContent: "center",

    alignItems: "center",

    marginRight: 14,
  },

  subscriptionInfo: {
    flex: 1,
  },

  subscriptionName: {
    fontSize: 16,

    fontWeight: "800",

    color: Colors.text,
  },

  subscriptionDetails: {
    marginTop: 5,

    fontSize: 14,

    color: Colors.textSecondary,
  },

  premiumCard: {
    marginTop: 8,

    padding: 24,

    borderRadius: 22,

    backgroundColor:
      Colors.primary,
  },

  premiumLabelRow: {
    flexDirection: "row",

    alignItems: "center",
  },

  premiumLabel: {
    marginLeft: 8,

    fontSize: 13,

    fontWeight: "800",

    letterSpacing: 1,

    color: Colors.white,
  },

  premiumTitle: {
    marginTop: 22,

    fontSize: 25,

    lineHeight: 30,

    fontWeight: "800",

    color: Colors.white,
  },

  premiumText: {
    marginTop: 8,

    fontSize: 15,

    lineHeight: 22,

    color: Colors.white,
  },

  logoutButton: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    marginTop: 22,

    paddingVertical: 14,
  },

  logoutText: {
    marginLeft: 8,

    fontSize: 15,

    fontWeight: "700",

    color: Colors.error,
  },
});