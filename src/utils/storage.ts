import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_KEY = "onboardingCompleted";

export const setOnboardingCompleted = async () => {
  await AsyncStorage.setItem(ONBOARDING_KEY, "true");
};

export const hasCompletedOnboarding = async () => {
  const value = await AsyncStorage.getItem(ONBOARDING_KEY);
  return value === "true";
};

export const clearOnboarding = async () => {
  await AsyncStorage.removeItem(ONBOARDING_KEY);
};

export const DEV_ALWAYS_SHOW_ONBOARDING = false;