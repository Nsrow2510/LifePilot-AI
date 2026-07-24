import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import {
  OnboardingCard,
  PaginationDots,
  PrimaryButton,
  Screen,
} from "@/components";

import { onboardingData } from "@/constants/onboarding";
import { setOnboardingCompleted } from "@/utils/storage";

import {
  Colors,
  Spacing,
} from "@/theme";

const { width } = Dimensions.get("window");

export default function OnboardingScreen() {
  const flatListRef = useRef<FlatList>(null);

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const index = Math.round(
      event.nativeEvent.contentOffset.x / width
    );

    setCurrentIndex(index);
  };

  const nextSlide = async () => {
  if (currentIndex < onboardingData.length - 1) {
    flatListRef.current?.scrollToIndex({
      index: currentIndex + 1,
      animated: true,
    });
  } else {
    await setOnboardingCompleted();
    router.replace("/(tabs)/home");
  }
};

  const skip = async () => {
  await setOnboardingCompleted();
  router.replace("/(tabs)/home");
};

  return (
    <Screen>
      <View style={styles.container}>
      <View style={styles.topBar}>
        {currentIndex > 0 ? (
          <Pressable onPress={() => {
            flatListRef.current?.scrollToIndex({
              index: currentIndex - 1,
              animated: true,
            });
          }}>
            <Text style={styles.back}>
              Back
            </Text>
          </Pressable>
        ) : (
          <View />
        )}

        <Pressable onPress={skip}>
            <Text style={styles.skip}>
              Skip
            </Text>
          </Pressable>
        </View>

        <FlatList
  ref={flatListRef}
  data={onboardingData}
  horizontal
  pagingEnabled
  showsHorizontalScrollIndicator={false}
  keyExtractor={(item) => item.id}
  onScroll={handleScroll}
  decelerationRate="fast"
  bounces={false}
  scrollEventThrottle={16}
  getItemLayout={(_, index) => ({
    length: width,
    offset: width * index,
    index,
  })}
  renderItem={({ item }) => (
    <OnboardingCard item={item} />
  )}
/>

        <PaginationDots
          index={currentIndex}
          total={onboardingData.length}
        />

        <PrimaryButton
          title={
            currentIndex === onboardingData.length - 1
              ? "Continue"
              : "Next"
          }
          onPress={nextSlide}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingVertical: Spacing.xl,
  },

  skipButton: {
    alignItems: "flex-end",
    paddingHorizontal: Spacing.xl,
  },

  topBar: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingHorizontal: Spacing.xl,
},

back: {
  color: Colors.primary,
  fontSize: 16,
  fontWeight: "600",
},

skip: {
  color: Colors.textSecondary,
  fontSize: 16,
  fontWeight: "600",
},
});