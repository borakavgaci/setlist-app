import { View, Text, TextInput, Button, FlatList } from "react-native";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter, useFocusEffect } from "expo-router";
import { buttonColors, colors, styles } from "@/styles/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";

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
    } else if (!data.session) {
      setInfoMessage("Check your email to finish creating your account.");
    }
  }

  if (isSignUpMode === true) {
    return (
      <View style={styles.authScreen}>
        <View style={styles.authCard}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="musical-notes" size={20} color={colors.onPrimary} />
            </View>
            <Text style={styles.wordmark}>REPERTOIRE</Text>
          </View>
          <View style={styles.authIntro}>
            <Text style={styles.profileTitle}>Create your account</Text>
           
          </View>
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
              title="Create account"
              color={buttonColors.primary}
              onPress={handleSignUp}
            />
          </View>
          <Text style={styles.infoText}>{infoMessage}</Text>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <View style={styles.secondaryButton}>
            <Button
              title="Have an account? Sign in"
              color={buttonColors.secondary}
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
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="musical-notes" size={20} color={colors.onPrimary} />
            </View>
            <Text style={styles.wordmark}>REPERTOIRE</Text>
          </View>
         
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
            <Button title="Sign in" color={buttonColors.primary} onPress={handleSignIn} />
          </View>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <View style={styles.secondaryButton}>
            <Button
              title="Create an account"
              color={buttonColors.secondary}
              onPress={() => setIsSignUpMode(true)}
            />
          </View>
        </View>
      </View>
    );
  }
}
