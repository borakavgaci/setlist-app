import { Stack } from "expo-router";
import { navigationStyles, styles } from "@/styles/theme";
import { useState, useEffect } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { View,ActivityIndicator } from "react-native";

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const authListener = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      if (event === "INITIAL_SESSION") {
        setIsLoading(false);
      }
    });

    const data = authListener.data

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);
if(isLoading === true) {
  return(
    <View>
      <ActivityIndicator size="large"></ActivityIndicator>
    </View>
  )
}
else {
return (
    <Stack
      screenOptions={{
        ...navigationStyles,
        contentStyle: styles.navigationContent,
      }}
    >
      <Stack.Protected guard={session != null}>
        <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      ></Stack.Screen>
      <Stack.Screen
        name="setlist/[id]"
        options={{ headerTransparent: false }}
      />
      </Stack.Protected>
      <Stack.Protected guard={session === null}>
        <Stack.Screen name="sign-in">

        </Stack.Screen>
      </Stack.Protected>
    </Stack>
  );
}
  
}
