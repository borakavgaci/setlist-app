import {
  Text,
  View,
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
import { buttonColors, colors, styles } from "@/styles/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";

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
      setErrorMessage("Enter a setlist name.");
      return;
    } else {
      const { data, error } = await supabase.auth.getUser();
      if (!data.user) {
        setErrorMessage("Sign in to create a setlist.");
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
     
      <View style={styles.toolbar}>
        <View style={[styles.primaryButton, styles.toolbarButton]}>
          <Button
            title="New setlist"
            color={buttonColors.primary}
            onPress={() => openSetlistModal()}
          ></Button>
        </View>
      </View>
      <Text style={[styles.errorText, styles.screenError]}>
        {deleteErrorMessage}
      </Text>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={setlists}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowContent}>
              <Pressable
                style={styles.rowLink}
                onPress={() =>
                  router.push({
                    pathname: "/setlist/[id]",
                    params: {
                      id: item.id,
                    },
                  })
                }
              >
                <Text style={styles.rowTitle}>{item.title}</Text>
              </Pressable>
            </View>
            <View style={styles.rowActions}>
              {activeSetlistId === item.id ? (
                <>
                  <Pressable
                    style={styles.deleteButton}
                    onLongPress={() => handleDeleteSetlist(item.id)}
                    delayLongPress={1000}
                    disabled={deletingSetlistId !== null}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>

                  <Pressable
                    style={styles.cancelButton}
                    onPress={() => setActiveSetlistId(null)}
                    disabled={deletingSetlistId !== null}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  style={styles.menuButton}
                  onPress={() => setActiveSetlistId(item.id)}
                >
                  <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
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
            <View style={styles.modalBadge}>
              <Ionicons name="albums" size={21} color={colors.green} />
            </View>
            <Text style={styles.modalTitle}>A new setlist</Text>
            <Text style={styles.modalDescription}>
              Give the next session a name.
            </Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Setlist name</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.green}
                placeholder="Setlist Name"
                value={setlistTitle}
                onChangeText={(setlistName) => setSetlistTitle(setlistName)}
              ></TextInput>
            </View>

            <View style={styles.modalActions}>
              <View style={styles.secondaryButton}>
                <Button
                  title="Cancel"
                  color={buttonColors.secondary}
                  onPress={() => setIsSetlistModalVisible(false)}
                />
              </View>
              <View style={styles.primaryButton}>
                <Button
                  title="Create setlist"
                  color={buttonColors.primary}
                  onPress={handleCreateSetlist}
                />
              </View>
            </View>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
