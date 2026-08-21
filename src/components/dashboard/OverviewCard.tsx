import React from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Check,
  CalendarDays,
  Mail,
  Repeat2,
} from "lucide-react-native";

import { Colors } from "@/theme";

interface OverviewCardProps {
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  highPriorityTasks: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  iconBackground: string;
  iconColor: string;
}

function StatCard({
  icon,
  value,
  label,
  iconBackground,
  iconColor,
}: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: iconBackground,
          },
        ]}
      >
        {React.cloneElement(
          icon as React.ReactElement,
          {
            color: iconColor,
          }
        )}
      </View>

      <View>
        <Text style={styles.value}>
          {value}
        </Text>

        <Text style={styles.label}>
          {label}
        </Text>
      </View>
    </View>
  );
}

export default function OverviewCard({
  totalTasks,
}: OverviewCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>
        Your day at a glance
      </Text>

      <View style={styles.grid}>
        <StatCard
          value={totalTasks}
          label="Tasks today"
          icon={
            <Check
              size={21}
              strokeWidth={3}
            />
          }
          iconColor={Colors.primary}
          iconBackground="#EEEEFF"
        />

        <StatCard
          value={0}
          label="Upcoming"
          icon={
            <CalendarDays
              size={21}
              strokeWidth={2}
            />
          }
          iconColor="#3182CE"
          iconBackground="#EAF4FF"
        />

        <StatCard
          value={0}
          label="Unread email"
          icon={
            <Mail
              size={21}
              strokeWidth={2}
            />
          }
          iconColor="#D96B35"
          iconBackground="#FFF0E9"
        />

        <StatCard
          value={0}
          label="Subscriptions"
          icon={
            <Repeat2
              size={21}
              strokeWidth={2}
            />
          }
          iconColor="#16A67A"
          iconBackground="#E8F8F2"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
  },

  sectionTitle: {

  fontSize: 21,

  lineHeight: 26,

  fontWeight: "800",

  color: Colors.text,

  marginBottom: 12,

  letterSpacing: -0.3,

},

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },

  statCard: {
    width: "48.3%",
    height: 142,

    backgroundColor: Colors.surface,

    borderRadius: 20,

    borderWidth: 1,
    borderColor: "#E1E5EE",

    padding: 16,

    justifyContent: "space-between",
  },

  iconBox: {
    width: 46,
    height: 46,

    borderRadius: 15,

    justifyContent: "center",
    alignItems: "center",
  },

  value: {

  fontSize: 30,

  lineHeight: 34,

  fontWeight: "800",

  color: Colors.text,

},

  label: {

  fontSize: 14,

  lineHeight: 18,

  color: Colors.textSecondary,

  marginTop: 1,

},
});