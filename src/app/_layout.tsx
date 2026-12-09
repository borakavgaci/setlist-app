import { Stack } from "expo-router";
import { navigationStyles, styles } from "@/styles/theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        ...navigationStyles,
        contentStyle: styles.navigationContent,
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      ></Stack.Screen>
      <Stack.Screen
        name="setlist/[id]"
        options={{ headerTransparent: false }}
      />
    </Stack>
  );
}
