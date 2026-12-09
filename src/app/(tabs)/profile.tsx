import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";

import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Setlist } from "@/types/setlist";
import { colors, styles } from "@/styles/theme";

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
        <View style={styles.authScreen}>
          <View style={styles.authCard}>
            <Text style={styles.profileTitle}>Profile</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.green}
              placeholder="Email"
              onChangeText={setEmail}
              value={email}
            ></TextInput>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.green}
              placeholder="Password"
              onChangeText={setPassword}
              value={password}
              secureTextEntry={true}
            ></TextInput>
            <View style={styles.primaryButton}>
              <Button
                title="Sign up"
                color={colors.green}
                onPress={handleSignUp}
              />
            </View>
            <Text style={styles.infoText}>{infoMessage}</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <View style={styles.secondaryButton}>
              <Button
                title="Already Have Account?"
                color={colors.green}
                onPress={() => setIsSignUpMode(false)}
              />
            </View>
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.authScreen}>
          <View style={styles.authCard}>
            <Text style={styles.profileTitle}>Profile</Text>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.green}
              placeholder="Email"
              onChangeText={setEmail}
              value={email}
            ></TextInput>
            <TextInput
              style={styles.input}
              placeholderTextColor={colors.placeholder}
              selectionColor={colors.green}
              placeholder="Password"
              onChangeText={setPassword}
              value={password}
              secureTextEntry={true}
            ></TextInput>
            <View style={styles.primaryButton}>
              <Button title="Login" color={colors.green} onPress={handleSignIn} />
            </View>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <View style={styles.secondaryButton}>
              <Button
                title="Create An Account"
                color={colors.green}
                onPress={() => setIsSignUpMode(true)}
              />
            </View>
          </View>
        </View>
      );
    }
  } else {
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
            <Button title="Sign Out" color={colors.green} onPress={handleSignOut} />
          </View>
        </View>
      </View>
    );
  }
}
