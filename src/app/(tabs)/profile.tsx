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
  const [isSignUpMode, setIsSignUpMode] = useState<boolean>(false);
  const [infoMessage, setInfoMessage] = useState<string>();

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
    const { error } = await supabase.auth.signOut({ scope: "local" });
    setUser(null);
    setSetlists([]);
    setEmail("");
    setPassword("");

    if (error) {
      setErrorMessage(error.message);
    }
  }

  async function handleSignUp() {
    setErrorMessage("");
    setInfoMessage("");

    if (email.trim().length === 0 || password.length === 0) {
      return;
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password,
    });
    if (error) {
      setErrorMessage(error.message);
      return;
    } else if(data.session) {
        setUser(data.session.user);
      router.navigate("/");
    }
    else {
        setInfoMessage("Check Your Email to Complete Sign Up");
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
    if (isSignUpMode === true) {
      return (
        <View>
          <Text>Profile</Text>
          <TextInput
            placeholder="Email"
            onChangeText={setEmail}
            value={email}
          ></TextInput>
          <TextInput
            placeholder="Password"
            onChangeText={setPassword}
            value={password}
            secureTextEntry={true}
          ></TextInput>
          <Button title="Sign up" onPress={handleSignUp} />
          <Text>{infoMessage}</Text>
          <Text>{errorMessage}</Text>
          <Button title="Already Have Account?" onPress={() => setIsSignUpMode(false)}/>
        </View>
      );
    } else {
      return (
        <View>
          <Text>Profile</Text>
          <TextInput
            placeholder="Email"
            onChangeText={setEmail}
            value={email}
          ></TextInput>
          <TextInput
            placeholder="Password"
            onChangeText={setPassword}
            value={password}
            secureTextEntry={true}
          ></TextInput>
          <Button title="Login" onPress={handleSignIn} />
          <Text>{errorMessage}</Text>
          <Button
            title="Create An Account"
            onPress={() => setIsSignUpMode(true)}
          />
        </View>
      );
    }
  } else {
    return (
      <View>
        <Text>Profile</Text>

        <Text>
          {user
            ? `Giriş yapan kullanıcı: ${user.email}`
            : "Kullanıcı bilgisi yok"}
        </Text>
        <Button title="Sign Out" onPress={handleSignOut} />
      </View>
    );
  }
}
