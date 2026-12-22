import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useFocusEffect } from "expo-router";
import { colors, styles } from "@/styles/theme";

export default function signin() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [isSignUpMode, setIsSignUpMode] = useState<boolean>(false);
  const [infoMessage, setInfoMessage] = useState<string>();
  const [errorMessage, setErrorMessage] = useState<string>();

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
    } 
  }

  async function handleSignUp() {
    setErrorMessage("");
    setInfoMessage("");

    const cleanUsername = username.trim().toLowerCase();

    const usernamePattern = /^[a-z0-9_]{3,24}$/;

    const isUsernameValid = usernamePattern.test(cleanUsername);

    if (!isUsernameValid) {
      setErrorMessage(
        "Username must be 3–24 characters and contain only a–z, 0–9 or _.",
      );
      return;
    }

    if (email.trim().length === 0 || password.length === 0) {
      return;
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: password,
      options: {
        data: {
          username: cleanUsername,
        },
      },
    });
    if (error) {
      setErrorMessage(error.message);
      return;
    } else if(!data.session) {
      setInfoMessage("Check Your Email to Complete Sign Up");
    }
  }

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
            placeholder="Username"
            onChangeText={setUsername}
            value={username}
            autoCapitalize="none"
            autoCorrect={false}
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
}
