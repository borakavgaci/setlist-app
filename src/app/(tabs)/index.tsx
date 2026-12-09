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
import { Modal } from "react-native";

import { supabase } from "@/lib/supabase";

export default function Index() {
  type SetlistRow = {
    id: number;
    title: string;
  };

  const [setlists, setSetlists] = useState<SetlistRow[]>([]);
  const [setlistTitle, setSetlistTitle] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isSetlistModalVisible, setIsSetlistModalVisible] =
    useState<boolean>(false);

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
      setIsSetlistModalVisible(false);
    }
  }

  function openSetlistModal() {
    setErrorMessage(undefined);
    setIsSetlistModalVisible(true);
  }
  return (
    <View style={styles.screen}>
      <Button title="Create New Setlist" onPress={() => openSetlistModal()}></Button>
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
      <Modal
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsSetlistModalVisible(false)}
        visible={isSetlistModalVisible}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
    
            <Text>Add New Setlist</Text>
            <TextInput
              placeholder="Setlist Name"
              value={setlistTitle}
              onChangeText={(setlistName) => setSetlistTitle(setlistName)}
            ></TextInput>

            <Button
              title="Close"
              onPress={() => setIsSetlistModalVisible(false)}
            />
            <Button title="Add New Setlist" onPress={handleCreateSetlist} />
            <Text>{errorMessage}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16,
    backgroundColor: "white",
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  modalCard: {
    width: "85%",
    backgroundColor: "white",
    padding: 24,
    borderRadius: 12,
  },
});
