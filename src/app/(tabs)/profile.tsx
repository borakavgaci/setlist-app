import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";

import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Setlist } from "@/types/setlist";

export default function ProfileScreen() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [user, setUser] = useState<User | null>(null);
  const [setlists, setSetlists] = useState<Pick<Setlist, "id" | "title">[]>([]);

  const router = useRouter();

  async function handleSignIn() {
    if (email.trim().length === 0 || password.length === 0) {
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });
    if (error) {
      setErrorMessage(error.message);
      return;
    } else {
      router.navigate("/");
    }
  }

  async function handleSignOut() {
    const {error} = await supabase.auth.signOut({scope: "local"});
    setUser(null);
    setSetlists([]);
    setEmail("");
    setPassword("");

    if(error) {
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

  if (!user) {
    return (
      <View>
        <Text>Profile</Text>
        <TextInput placeholder="Email" onChangeText={setEmail}></TextInput>
        <TextInput
          placeholder="Password"
          onChangeText={setPassword}
          secureTextEntry={true}
        ></TextInput>
        <Button title="Giriş Yap" onPress={handleSignIn} />
        <Text>{errorMessage}</Text>
      </View>
    );
  } else {
    return (
      <View>
        <Text>Profile</Text>

        <Text>
          {user
            ? `Giriş yapan kullanıcı: ${user.email}`
            : "Kullanıcı bilgisi yok"}
        </Text>
        <Button title="Sign Out" onPress={handleSignOut}/>
      </View>
    );
  }
}
