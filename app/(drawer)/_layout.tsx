import React from "react";
import { Drawer } from "expo-router/drawer";
import {
  House,
  CalendarDays,
  FileText,
  CreditCard,
  Bell,
  ChartColumn,
  Settings,
  CircleHelp,
} from "lucide-react-native";

import { Colors } from "@/theme";
import { CustomDrawerContent } from "@/components";

export default function DrawerLayout() {
  return (
    <Drawer
      drawerContent={(props) => (
        React.createElement(CustomDrawerContent as React.ComponentType<any>, props)
      )}
      screenOptions={{
        headerShown: false,

        swipeEdgeWidth: 80,

        drawerType: "front",

        overlayColor: "rgba(0,0,0,0.25)",

        drawerActiveTintColor: Colors.primary,
        drawerInactiveTintColor: Colors.textSecondary,

        drawerActiveBackgroundColor: "#EEF2FF",

        drawerLabelStyle: {
            fontSize: 16,
            fontWeight: "600",
        },

        drawerStyle: {
            width: 290,
            backgroundColor: Colors.surface,
        },
        }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: "Home",
          drawerIcon: ({ color, size }) => (
            <House color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="calendar"
        options={{
          title: "Calendar",
          drawerIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="documents"
        options={{
          title: "Documents",
          drawerIcon: ({ color, size }) => (
            <FileText color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="subscriptions"
        options={{
          title: "Subscriptions",
          drawerIcon: ({ color, size }) => (
            <CreditCard color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="analytics"
        options={{
          title: "Analytics",
          drawerIcon: ({ color, size }) => (
            <ChartColumn color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="notifications"
        options={{
          title: "Notifications",
          drawerIcon: ({ color, size }) => (
            <Bell color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="settings"
        options={{
          title: "Profile & Settings",
          drawerIcon: ({ color, size }) => (
            <Settings color={color} size={size} />
          ),
        }}
      />

      <Drawer.Screen
        name="help"
        options={{
          title: "Help & Support",
          drawerIcon: ({ color, size }) => (
            <CircleHelp color={color} size={size} />
          ),
        }}
      />
    </Drawer>
  );
}