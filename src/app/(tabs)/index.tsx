import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  Button,
  Pressable,
} from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { Setlist } from "@/types/setlist";
import { Song } from "@/types/song";

import { supabase } from "@/lib/supabase";

export default function Index() {
  type SetlistRow = {
    id: number;
    title: string;
  };

  const [setlists, setSetlists] = useState<SetlistRow[]>([]);
  const [setlistTitle, setSetlistTitle] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>();

  const router = useRouter();

  async function loadSetlists() {
    const { data, error } = await supabase.from("setLists").select();
    if (error) {
      const errorMessage = error.message;
      console.error(errorMessage);
      return;
    } else {
      setSetlists(data);
    }
  }

  useFocusEffect(
    useCallback(() => {
      // Do something when the screen is focused
      loadSetlists();
    }, []),
  );

  async function handleCreateSetlist() {
    const cleanSetlistTitle = setlistTitle.trim();
    if (cleanSetlistTitle.length === 0) {
      setErrorMessage("Setlist Title Empty");
      return;
    } else {
      const { data, error } = await supabase.auth.getUser();
      if (!data.user) {
        setErrorMessage("Need Auth to Create Setlist");
        return;
      }
      const { error: insertError } = await supabase
        .from("setLists")
        .insert({ title: cleanSetlistTitle, owner_id: data.user.id });

      if (error) {
        const errorMessage = error.message;
        setErrorMessage(errorMessage);
        return;
      }
      if (insertError) {
        const errorMessage = insertError.message;
        setErrorMessage(errorMessage);
        return;
      }

      setErrorMessage("");
      setSetlistTitle("");
      loadSetlists();
    }
  }
  return (
    <View>
      <TextInput
        onChangeText={setSetlistTitle}
        value={setlistTitle}
        placeholder="Setlist Title"
      ></TextInput>
      <Text>{errorMessage}</Text>
      <Button title="Create New Setlist" onPress={handleCreateSetlist}></Button>
      <FlatList
        data={setlists}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/setlist/[id]",
                params: {
                  id: item.id,
                },
              })
            }
          >
            <Text>{item.title}</Text>
          </Pressable>
        )}
      ></FlatList>
    </View>
  );
}
