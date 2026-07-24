export interface OnboardingItem {
  id: string;
  title: string;
  subtitle: string;
  image: any;
}

export const onboardingData: OnboardingItem[] = [
  {
    id: "1",
    title: "Your AI Chief of Staff",
    subtitle:
      "Manage emails, calendar, tasks and documents from one intelligent workspace.",
    image: require("../../assets/images/logo/logo.png"),
  },
  {
    id: "2",
    title: "Stay Ahead Every Day",
    subtitle:
      "Never miss meetings, bills, subscriptions or important deadlines again.",
    image: require("../../assets/images/logo/logo.png"),
  },
  {
    id: "3",
    title: "Everything In One Place",
    subtitle:
      "Start organizing your life with AI-powered productivity.",
    image: require("../../assets/images/logo/logo.png"),
  },
];