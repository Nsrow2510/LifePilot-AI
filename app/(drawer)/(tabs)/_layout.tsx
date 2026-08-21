import React, { useEffect } from "react";

import { Tabs } from "expo-router";

import {
  Bot,
  PanelsTopLeft,
  House,
  ListTodo,
  Mail,
} from "lucide-react-native";

import { Colors } from "@/theme";

import { useTasks } from "@/hooks/useTasks";
import { useAuth } from "@/hooks/useAuth";

export default function TabsLayout() {
  const { user } = useAuth();

  const { load } = useTasks();

  useEffect(() => {
    if (user) {
      load();
    }
  }, [user, load]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor:
          Colors.primary,

        tabBarInactiveTintColor:
          Colors.textSecondary,

        tabBarStyle: {
          height: 72,

          paddingTop: 8,

          paddingBottom: 12,

          borderTopWidth: 1,

          borderTopColor:
            Colors.border,

          backgroundColor:
            Colors.surface,
        },

        tabBarLabelStyle: {
          fontSize: 12,

          fontWeight: "600",
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <House
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* AI */}
      <Tabs.Screen
        name="ai"
        options={{
          title: "AI",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Bot
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* TASKS */}
      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <ListTodo
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* EMAIL */}
      <Tabs.Screen
        name="email"
        options={{
          title: "Email",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Mail
              color={color}
              size={size}
            />
          ),
        }}
      />

      {/* MORE */}
      <Tabs.Screen
        name="more"
        options={{
          title: "More",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <PanelsTopLeft
              color={color}
              size={size}
              strokeWidth={2.2}
            />
          ),
        }}
      />
    </Tabs>
  );
}