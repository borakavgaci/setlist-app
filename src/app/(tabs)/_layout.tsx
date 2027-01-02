import { Tabs } from "expo-router";
import { colors, navigationStyles, styles } from "@/styles/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";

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

      <Tabs.Screen
        name="index"
        options={{
          title: "Setlists",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={
          {
            title: "Inbox",
            tabBarShowLabel: false,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="mail" color={color} size={size} />
            ),
          }
        }>

      </Tabs.Screen>
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarShowLabel: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />
          ),
        }}
      />


    </Tabs>
  );
}
