import React, { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
} from "react-native";

import {
  CalendarDays,
  FileText,
  ListTodo,
  Sparkles,
} from "lucide-react-native";

import { router } from "expo-router";

import {
  QuickActionCard,
  DailyBriefingCard,
  OverviewCard,
} from "@/components";

import { useTasks } from "@/hooks/useTasks";
import { useAuth } from "@/hooks/useAuth";
import { Colors } from "@/theme";

export default function HomeScreen() {
  const { tasks } = useTasks();
  const { user } = useAuth();

  const completedTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.completed
      ).length,
    [tasks]
  );

  const pendingTasks =
    tasks.length - completedTasks;

  const highPriorityTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.priority === "high" &&
          !task.completed
      ).length,
    [tasks]
  );

  const firstName =
    user?.user_metadata?.full_name?.split(
      " "
    )[0] ?? "Guest";

  const today = new Date();

  const formattedDate =
    today.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.date}>
            {formattedDate.toUpperCase()}
          </Text>

          <Text style={styles.greeting}>
            Good morning,
          </Text>

          <Text style={styles.name}>
            {firstName}
          </Text>

          <Text style={styles.subtitle}>
            Your day at a glance
          </Text>

          <Pressable
            style={styles.avatar}
            onPress={() =>
              router.push("/profile")
            }
          >
            <Text style={styles.avatarText}>
              {firstName
                .charAt(0)
                .toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* AI DAILY BRIEF */}
        <DailyBriefingCard
          pendingTasks={pendingTasks}
        />

        {/* OVERVIEW */}
        <OverviewCard
          totalTasks={pendingTasks}
          pendingTasks={0}
          completedTasks={completedTasks}
          highPriorityTasks={
            highPriorityTasks
          }
        />

        {/* NEXT UP */}
        <View style={styles.nextSection}>
          <View style={styles.nextHeader}>
            <Text style={styles.nextTitle}>
              Next up
            </Text>

            <Pressable
              onPress={() =>
                router.push("/calendar")
              }
            >
              <Text
                style={styles.calendarLink}
              >
                See calendar
              </Text>
            </Pressable>
          </View>

          <View style={styles.nextCard}>
            <View style={styles.nextBar} />

            <View style={styles.nextContent}>
              <Text style={styles.nextLabel}>
                No upcoming events
              </Text>

              <Text style={styles.nextMessage}>
                Your schedule is clear
              </Text>
            </View>

            <Text style={styles.nextArrow}>
              ›
            </Text>
          </View>
        </View>

        {/* QUICK ACTIONS */}
        <Text style={styles.quickTitle}>
          Quick actions
        </Text>

        <View style={styles.quickActions}>
          <QuickActionCard
            title="Task"
            icon={
              <ListTodo
                color={Colors.primary}
                size={22}
              />
            }
            onPress={() =>
              router.push("/tasks")
            }
          />

          <QuickActionCard
            title="Event"
            icon={
              <CalendarDays
                color={Colors.primary}
                size={22}
              />
            }
            onPress={() =>
              router.push("/calendar")
            }
          />

          <QuickActionCard
            title="Document"
            icon={
              <FileText
                color={Colors.primary}
                size={22}
              />
            }
            onPress={() =>
              router.push("/documents")
            }
          />

          <QuickActionCard
            title="Ask AI"
            icon={
              <Sparkles
                color={Colors.primary}
                size={22}
              />
            }
            onPress={() => {}}
          />
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 120,
  },

  /* HEADER */

header: {
  position: "relative",
  paddingTop: 2,
  paddingBottom: 14,
},

date: {
  fontSize: 12,
  lineHeight: 15,
  fontWeight: "800",
  letterSpacing: 0.8,
  color: Colors.primary,
  marginBottom: 8,
},

greeting: {
  fontSize: 28,
  lineHeight: 31,
  fontWeight: "800",
  letterSpacing: -0.8,
  color: Colors.text,
},

name: {
  fontSize: 28,
  lineHeight: 31,
  fontWeight: "800",
  letterSpacing: -0.8,
  color: Colors.text,
},

subtitle: {
  marginTop: 8,
  fontSize: 16,
  lineHeight: 20,
  color: Colors.textSecondary,
},

avatar: {
  position: "absolute",

  right: 0,
  top: 0,

  width: 50,
  height: 50,

  borderRadius: 16,

  backgroundColor: Colors.primary,

  justifyContent: "center",
  alignItems: "center",
},

avatarText: {
  color: Colors.white,
  fontSize: 23,
  fontWeight: "700",
},

  /* NEXT UP */

  nextSection: {
    marginTop: 24,
  },

  nextHeader: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent:
      "space-between",

    marginBottom: 14,
  },

  nextTitle: {
    fontSize: 24,

    fontWeight: "800",

    color: Colors.text,

    letterSpacing: -0.5,
  },

  calendarLink: {
    fontSize: 17,

    fontWeight: "700",

    color: Colors.primary,
  },

  nextCard: {
    minHeight: 92,

    backgroundColor:
      Colors.surface,

    borderRadius: 20,

    borderWidth: 1,

    borderColor: Colors.border,

    flexDirection: "row",

    overflow: "hidden",
  },

  nextBar: {
    width: 5,

    backgroundColor: "#6860E8",

    marginVertical: 14,

    marginLeft: 13,

    borderRadius: 5,
  },

  nextContent: {
    flex: 1,

    justifyContent: "center",

    paddingHorizontal: 14,
  },

  nextLabel: {
    fontSize: 15,

    fontWeight: "700",

    color: Colors.primary,
  },

  nextMessage: {
    marginTop: 4,

    fontSize: 19,

    fontWeight: "800",

    color: Colors.text,
  },

  nextArrow: {
    alignSelf: "center",

    marginRight: 16,

    fontSize: 30,

    color: Colors.textSecondary,
  },

  /* QUICK ACTIONS */

  quickTitle: {
    marginTop: 26,

    marginBottom: 14,

    fontSize: 23,

    fontWeight: "800",

    color: Colors.text,
  },

  quickActions: {
    flexDirection: "row",

    justifyContent:
      "space-between",
  },

  bottomSpace: {
    height: 20,
  },
});