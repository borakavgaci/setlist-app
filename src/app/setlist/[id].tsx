import {
  FlatList,
  Text,
  View,
  StyleSheet,
  TextInput,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { Song } from "@/types/song";
import { supabase } from "@/lib/supabase";
import { Modal } from "react-native";
import { Button } from "react-native";

export default function setlist() {
  const local = useLocalSearchParams();

  const [songs, setSongs] = useState<Song[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [newSongTitle, setNewSongTitle] = useState<string>("");
  const [newArtistName, setNewArtistName] = useState<string>("");
  const [activeSongId, setActiveSongId] = useState<number | null>(null);
  const [deletingSongId, setDeletingSongId] = useState<number | null>(null);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<
    string | undefined
  >(undefined);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadSongs() {
        const { data, error } = await supabase
          .from("songs")
          .select("id, songTitle, artistName, setlist_id")
          .eq("setlist_id", local.id);

        if (!active) return;

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setErrorMessage(undefined);
        setSongs(data);
      }

      void loadSongs();

      return () => {
        active = false;
      };
    }, [local.id]),
  );

  async function handleAddSong() {
    const cleanNewSongTitle = newSongTitle.trim();
    const cleanNewArtistName = newArtistName.trim();

    if (cleanNewSongTitle.length === 0 || cleanNewArtistName.length === 0) {
      setErrorMessage("Song Name or Artist Name Empty");
      return;
    }

    const { data: insertedSongs, error: insertedSongsError } = await supabase
      .from("songs")
      .insert({
        songTitle: cleanNewSongTitle,
        artistName: cleanNewArtistName,
        setlist_id: local.id,
      })
      .select("id, songTitle, artistName, setlist_id")
      .single();

    if (insertedSongsError) {
      setErrorMessage(insertedSongsError.message);
      return;
    }
    setSongs((previousSongs) => [...previousSongs, insertedSongs]);
    setIsModalVisible(false);
  }

  async function handleDeleteSong(songId: number) {
    if (deletingSongId != null) {
      return;
    }
    setDeleteErrorMessage("");
    setDeletingSongId(songId);

    try {
      const { data: deletedSong, error: deleteError } = await supabase
        .from("songs")
        .delete()
        .eq("id", songId)
        .eq("setlist_id", local.id)
        .select("id")
        .single();

      if (deleteError) {
        setDeleteErrorMessage(deleteError.message);
        return;
      }
      setSongs((previousSongs) => {
        const remainingSongs = previousSongs.filter((song) => {
          return song.id !== deletedSong.id;
        });

        return remainingSongs;
      });

      setActiveSongId(null);
    } finally {
      setDeletingSongId(null);
    }
  }

  function openSongModal() {
    setErrorMessage(undefined);
    setIsModalVisible(true);
  }
  return (
    <View style={styles.screen}>
      <Text>{local.id}</Text>
      <Button onPress={() => openSongModal()} title="Add Song" />
      <Text>{deleteErrorMessage}</Text>
      <FlatList
        data={songs}
        renderItem={({ item }) => (
          <View>
            <View>
              <Text>
                {item.artistName} {"-"} {item.songTitle}
              </Text>
            </View>
            <View>
              {activeSongId === item.id ? (
                <>
                  <Pressable
                    onLongPress={() => handleDeleteSong(item.id)}
                    delayLongPress={1000}
                    disabled={deletingSongId !== null}
                  >
                    <Text>Sil</Text>
                  </Pressable>

                  <Pressable onPress={() => setActiveSongId(null)}>
                    <Text>Vazgeç</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable onPress={() => setActiveSongId(item.id)}>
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
        onRequestClose={() => setIsModalVisible(false)}
        visible={isModalVisible}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text>Add New Song</Text>
            <TextInput
              placeholder="Song Name"
              value={newSongTitle}
              onChangeText={(songName) => setNewSongTitle(songName)}
            ></TextInput>
            <TextInput
              placeholder="Artist Name"
              value={newArtistName}
              onChangeText={(artistName) => setNewArtistName(artistName)}
            ></TextInput>
            <Button title="Close" onPress={() => setIsModalVisible(false)} />
            <Button title="Add Song" onPress={handleAddSong} />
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
