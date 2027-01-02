import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";

import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Setlist } from "@/types/setlist";
import { buttonColors, colors, styles } from "@/styles/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";

export default function ProfileScreen() {


  const [errorMessage, setErrorMessage] = useState<string>();
  const [user, setUser] = useState<User | null>(null);
  const [setlists, setSetlists] = useState<Pick<Setlist, "id" | "title">[]>([]);
  const [username, setUsername] = useState<string | null>(null);



  const router = useRouter();



  async function handleSignOut() {
    const { error } = await supabase.auth.signOut({ scope: "local" });
    setUser(null);
    setSetlists([]);

    if (error) {
      setErrorMessage(error.message);
    }
  }



  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadUser() {
        const { data, error } = await supabase.auth.getUser();

        if (!active) return;

        setUser(data.user);

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setErrorMessage(undefined);
        if (!data.user) return;

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", data.user.id)
          .single();

        if (!active) return;

        if (profileError) {
          setUsername(null);
          setErrorMessage(profileError.message);
          return;
        }

        setUsername(profileData.username);



        const { data: userSetlists, error: setlistsError } = await supabase
          .from("setLists")
          .select("id, title")
          .eq("owner_id", data.user.id);

        if (!active) return;

        if (setlistsError) {
          setErrorMessage(setlistsError.message);
          return;
        }

        setSetlists(userSetlists);
      }

      void loadUser();

      return () => {
        active = false;
      };
    }, []),
  );



  return (
    <View style={styles.authScreen}>
      <View style={styles.authCard}>
        <View style={styles.profileBadge}>
          <Ionicons name="person" size={30} color={colors.green} />
        </View>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
        <Text style={styles.profileTitle}>Profile</Text>

        <Text style={styles.inputLabel}>Username</Text>
        <Text style={styles.accountText}>
          {user
            ? `${username}`
            : "User information unavailable."}
        </Text>
        <View style={styles.secondaryButton}>
          <Button
            title="Sign out"
            color={buttonColors.secondary}
            onPress={handleSignOut}
          />
        </View>
        <Text style={styles.errorText}>{errorMessage}</Text>
      </View>
    </View>
  );

}
