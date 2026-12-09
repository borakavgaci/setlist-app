import { Tabs } from "expo-router";
import { colors, navigationStyles, styles } from "@/styles/theme";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        ...navigationStyles,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarActiveBackgroundColor: colors.mint,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen name="index"></Tabs.Screen>

      <Tabs.Screen name="profile"></Tabs.Screen>
    </Tabs>
  );
}
