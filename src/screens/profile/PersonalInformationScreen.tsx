import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";

import { User, Camera } from "lucide-react-native";

import {
  Screen,
  AppHeader,
  AppTextInput,
  PrimaryButton,
} from "@/components";

import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

import {
  Colors,
  Spacing,
  Typography,
} from "@/theme";

export default function PersonalInformationScreen() {
  const { user } = useAuth();

  const {
    profile,
    loading,
    updateProfile,
  } = useProfile();

  const [name, setName] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.full_name ?? "");
    }
  }, [profile]);

  async function handleSave() {
    try {
      await updateProfile(name);

      Alert.alert(
        "Success",
        "Profile updated successfully!"
      );
    } catch (error: any) {
      console.log("Save Error:", error);

      Alert.alert(
        "Error",
        "Failed to update profile."
      );
    }
  }

  if (loading) {
    return (
      <Screen>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text>Loading...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <AppHeader
          title="Personal Information"
          compact
        />

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <User
              size={55}
              color={Colors.primary}
            />
          </View>

          <Pressable style={styles.changePhoto}>
            <Camera
              size={16}
              color={Colors.primary}
            />
            <Text style={styles.changePhotoText}>
              Change Photo
            </Text>
          </Pressable>
        </View>

        {/* Name */}
        <Text style={styles.label}>
          Full Name
        </Text>

        <AppTextInput
          value={name}
          onChangeText={setName}
          placeholder="Enter your full name"
        />

        {/* Email */}
        <Text style={styles.label}>
          Email
        </Text>

        <AppTextInput
          value={user?.email ?? ""}
          editable={false}
        />

        <View style={styles.buttonContainer}>
          <PrimaryButton
            title="Save Changes"
            onPress={handleSave}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingBottom: 40,
  },

  avatarContainer: {
    alignItems: "center",
    marginVertical: 30,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.border,
  },

  changePhoto: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },

  changePhotoText: {
    marginLeft: 6,
    color: Colors.primary,
    fontWeight: "600",
  },

  label: {
    marginTop: Spacing.lg,
    marginBottom: 8,
    color: Colors.text,
    fontWeight: "600",
    fontSize: Typography.body,
  },

  buttonContainer: {
    marginTop: 40,
  },
});