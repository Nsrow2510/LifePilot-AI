import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Menu, Bell } from "lucide-react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  DrawerActions,
  useNavigation,
} from "@react-navigation/native";

import {
  Colors,
  Spacing,
} from "@/theme";

interface AppHeaderProps {
  greeting?: string;
  name?: string;
  date?: string;

  title?: string;
  subtitle?: string;

  showGreeting?: boolean;
  showNotification?: boolean;
  compact?: boolean;
}

export default function AppHeader({
  greeting,
  name,
  date,
  title,
  subtitle,
  showGreeting = false,
  showNotification = true,
  compact = false,
}: AppHeaderProps) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      edges={[]}
      style={[
        styles.safeArea,
        {
          paddingTop: compact
            ? Math.max(insets.top - 18, 2)
            : Math.max(insets.top - 6, 8),
        },
      ]}
    >
      <View
        style={[
          styles.topRow,
          compact && styles.topRowCompact,
        ]}
      >
        <Pressable
          onPress={() =>
            navigation.dispatch(DrawerActions.openDrawer())
          }
        >
          <Menu
            size={28}
            color={Colors.text}
          />
        </Pressable>

        {showNotification ? (
          <Pressable style={styles.notification}>
            <Bell
              size={22}
              color={Colors.text}
            />
          </Pressable>
        ) : (
          <View style={{ width: 42 }} />
        )}
      </View>

      {showGreeting ? (
        <>
          <Text style={styles.greeting}>
            {greeting}
          </Text>

          <Text style={styles.name}>
            {name}
          </Text>

          <Text style={styles.date}>
            {date}
          </Text>
        </>
      ) : (
        <View
  style={[
    styles.titleContainer,
    compact && styles.screenTitleCompact,
  ]}
>
  <Text style={styles.screenTitle}>
    {title}
  </Text>

  {subtitle ? (
    <Text style={styles.subtitle}>
      {subtitle}
    </Text>
  ) : null}
</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
  backgroundColor: Colors.background,
  paddingHorizontal: Spacing.lg,
  paddingBottom: 4,
},

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  topRowCompact: {
  marginTop: -20,
  marginBottom: 6,
},

  greeting: {
    marginTop: 16,
    fontSize: 18,
    color: Colors.textSecondary,
  },

  name: {
    marginTop: 4,
    fontSize: 32,
    fontWeight: "800",
    color: Colors.text,
  },

  date: {
    marginTop: 6,
    fontSize: 15,
    color: Colors.textSecondary,
  },

  screenTitle: {
    marginTop: 16,
    fontSize: 30,
    fontWeight: "700",
    color: Colors.text,
  },

  screenTitleCompact: {
    marginTop: 6,
  },

  notification: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  titleContainer: {
  marginTop: 16,
},

subtitle: {
  marginTop: 4,
  fontSize: 15,
  color: Colors.textSecondary,
},
});