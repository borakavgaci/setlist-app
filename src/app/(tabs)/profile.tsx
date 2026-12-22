import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";

import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Setlist } from "@/types/setlist";
import { colors, styles } from "@/styles/theme";

export default function ProfileScreen() {


  const [errorMessage, setErrorMessage] = useState<string>();
  const [user, setUser] = useState<User | null>(null);
  const [setlists, setSetlists] = useState<Pick<Setlist, "id" | "title">[]>([]);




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
          <Text style={styles.profileTitle}>Profile</Text>

          <Text style={styles.accountText}>
            {user
              ? `Giriş yapan kullanıcı: ${user.email}`
              : "Kullanıcı bilgisi yok"}
          </Text>
          <View style={styles.secondaryButton}>
            <Button
              title="Sign Out"
              color={colors.green}
              onPress={handleSignOut}
            />
          </View>
        </View>
      </View>
    );
  
}
