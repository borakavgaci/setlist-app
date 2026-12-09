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
  const [activeSetlistId, setActiveSetlistId] = useState<number | null>(null);
  const [deletingSetlistId, setDeletingSetlistId] = useState<number | null>(
    null,
  );
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<
    string | undefined
  >(undefined);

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

  async function handleDeleteSetlist(setlistId: number) {
    if (deletingSetlistId != null) {
      return;
    }
    setDeleteErrorMessage("");
    setDeletingSetlistId(setlistId);

    try {
      const { data: deletedSetlist, error: deleteError } = await supabase
        .from("setLists")
        .delete()
        .eq("id", setlistId)
        .select("id")
        .single();

      if (deleteError) {
        setDeleteErrorMessage(deleteError.message);
        return;
      }
      setSetlists((previousSetlists) => {
        const remainingSongs = previousSetlists.filter((setlist) => {
          return setlist.id !== deletedSetlist.id;
        });

        return remainingSongs;
      });

      setActiveSetlistId(null);
    } finally {
      setDeletingSetlistId(null);
    }
  }

  function openSetlistModal() {
    setErrorMessage(undefined);
    setIsSetlistModalVisible(true);
  }
  return (
    <View style={styles.screen}>
      <Button
        title="Create New Setlist"
        onPress={() => openSetlistModal()}
      ></Button>
      <Text>{deleteErrorMessage}</Text>

      <FlatList
        data={setlists}
        renderItem={({ item }) => (
          <View>
            <View>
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
            </View>
            <View>
                  {activeSetlistId === item.id ? (
                <>
                  <Pressable
                    onLongPress={() => handleDeleteSetlist(item.id)}
                    delayLongPress={1000}
                    disabled={deletingSetlistId !== null}
                  >
                    <Text>Sil</Text>
                  </Pressable>

                  <Pressable onPress={() => setActiveSetlistId(null)}  
                    disabled={deletingSetlistId !== null}
                    >
                    <Text>Vazgeç</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable onPress={() => setActiveSetlistId(item.id)}>
                  <Text>⋯</Text>
                </Pressable> 
              )}
            </View>
          </View>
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
