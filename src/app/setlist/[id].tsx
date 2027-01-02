import { FlatList, Text, View, TextInput, Pressable } from "react-native";
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { Song } from "@/types/song";
import { supabase } from "@/lib/supabase";
import { Modal } from "react-native";
import { Button } from "react-native";
import { buttonColors, colors, styles } from "@/styles/theme";
import { SetlistDetails } from "@/types/setlist";
import { Ionicons } from "@react-native-vector-icons/ionicons";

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
  const [setlistDetails, setSetlistDetails] = useState<SetlistDetails | null>(
    null,
  );
  const [setlistDetailsError, setSetlistDetailsError] = useState<
    string | undefined
  >(undefined);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);
  const [inviteUsername, setInviteUsername] = useState<string>("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [inviteError, setInviteError] = useState<string | undefined>(undefined);

  const isOwner =
    setlistDetails !== null &&
    currentUserId !== null &&
    setlistDetails.owner_id === currentUserId;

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

      async function loadSetlistDetails() {
        const { data, error } = await supabase
          .from("setLists")
          .select("id, title, owner_id")
          .eq("id", local.id)
          .single();

        if (!active) return;

        if (error) {
          setSetlistDetailsError(error.message);
          setSetlistDetails(null);
          return;
        }

        setSetlistDetailsError(undefined);
        setSetlistDetails(data);
      }

      async function loadCurrentUser() {
        const { data, error } = await supabase.auth.getUser();
        if (!active) return;

        if (error || !data.user) {
          setCurrentUserId(null);
          return;
        }
        setCurrentUserId(data.user.id);
      }

      void loadSongs();
      void loadSetlistDetails();
      loadCurrentUser();
      return () => {
        active = false;
      };
    }, [local.id]),
  );

  async function handleAddSong() {
    const cleanNewSongTitle = newSongTitle.trim();
    const cleanNewArtistName = newArtistName.trim();

    if (cleanNewSongTitle.length === 0 || cleanNewArtistName.length === 0) {
      setErrorMessage("Enter a song title and artist.");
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

  async function handleSendInvite() {
    setInviteError(undefined);
    const cleanUsername = inviteUsername.trim().toLowerCase();
    if (cleanUsername.length === 0) {
      setInviteError("Enter a username.");
      return;
    }
    if (!setlistDetails || !currentUserId) {
      return;
    }
    if (isOwner === false) {
      return;
    }
    const { data: foundProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id, username")
      .eq("username", cleanUsername)
      .maybeSingle();

    if (profileError) {
      setInviteError(profileError.message);
      return;
    }
    if (foundProfile === null) {
      setInviteError("No user found with that username.");
      return;
    }
    if (foundProfile.id === currentUserId) {
      setInviteError("You can't invite yourself.");
      return;
    }

    const { error: insertError } = await supabase
      .from("setlist_invitations")
      .insert({
        setlist_id: setlistDetails.id,
        inviter_id: currentUserId,
        invitee_id: foundProfile.id,
        role: inviteRole,
        status: "pending",
      });

    if (insertError) {
      setInviteError(insertError.message);
      return;
    }

    setIsInviteModalVisible(false);
  }

  function openSongModal() {
    setErrorMessage(undefined);
    setIsModalVisible(true);
  }

  function openInviteModal() {
    setInviteUsername("");
    setIsInviteModalVisible(true);
    setInviteError(undefined);
    setInviteRole("editor");
  }
  return (
    <View style={styles.screen}>
      <View style={styles.pageHeader}></View>
      <View style={styles.toolbar}>
        <View style={[styles.primaryButton, styles.toolbarButton]}>
          <Button
            onPress={() => openSongModal()}
            title="Add a song"
            color={buttonColors.primary}
          />
        </View>
        {isOwner && (
          <View style={[styles.secondaryButton, styles.toolbarButton]}>
            <Button
              title="Invite someone"
              color={buttonColors.secondary}
              onPress={() => openInviteModal()}
            />
          </View>
        )}
      </View>
      <Text style={[styles.errorText, styles.screenError]}>
        {deleteErrorMessage}
      </Text>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={songs}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowContent}>
              <Text style={styles.songTitle}>
                {item.artistName} {"-"} {item.songTitle}
              </Text>
            </View>
            <View style={styles.rowActions}>
              {activeSongId === item.id ? (
                <>
                  <Pressable
                    style={styles.deleteButton}
                    onLongPress={() => handleDeleteSong(item.id)}
                    delayLongPress={1000}
                    disabled={deletingSongId !== null}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>

                  <Pressable
                    style={styles.cancelButton}
                    onPress={() => setActiveSongId(null)}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  style={styles.menuButton}
                  onPress={() => setActiveSongId(item.id)}
                >
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={20}
                    color={colors.muted}
                  />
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
            <View style={styles.modalBadge}>
              <Ionicons name="musical-notes" size={21} color={colors.green} />
            </View>
            <Text style={styles.modalTitle}>Add a song</Text>
            <Text style={styles.modalDescription}>
              The title and artist are all you need.
            </Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Song title</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.green}
                placeholder="Song Name"
                value={newSongTitle}
                onChangeText={(songName) => setNewSongTitle(songName)}
              ></TextInput>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Artist</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.green}
                placeholder="Artist Name"
                value={newArtistName}
                onChangeText={(artistName) => setNewArtistName(artistName)}
              ></TextInput>
            </View>
            <View style={styles.modalActions}>
              <View style={styles.secondaryButton}>
                <Button
                  title="Cancel"
                  color={buttonColors.secondary}
                  onPress={() => setIsModalVisible(false)}
                />
              </View>
              <View style={styles.primaryButton}>
                <Button
                  title="Add song"
                  color={buttonColors.primary}
                  onPress={handleAddSong}
                />
              </View>
            </View>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        </View>
      </Modal>
      <Modal
        visible={isInviteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsInviteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalBadge}>
              <Ionicons name="people" size={21} color={colors.green} />
            </View>
            <Text style={styles.modalDescription}>
              Invite someone to this setlist.
            </Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput
                style={styles.input}
                placeholderTextColor={colors.placeholder}
                selectionColor={colors.green}
                placeholder="username"
                value={inviteUsername}
                onChangeText={(inviteUsername) =>
                  setInviteUsername(inviteUsername)
                }
              ></TextInput>
            </View>
            <Text style={styles.inputLabel}>Choose access</Text>
            <View style={styles.roleGroup}>
              <Pressable
                style={[
                  styles.roleOption,
                  inviteRole === "editor" && styles.roleOptionSelected,
                ]}
                onPress={() => setInviteRole("editor")}
              >
                <Ionicons name="create" size={20} color={colors.green} />
                <Text style={styles.roleOptionTitle}>Editor</Text>
                <Text style={styles.roleOptionDescription}>
                  Add and remove songs
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.roleOption,
                  inviteRole === "viewer" && styles.roleOptionSelected,
                ]}
                onPress={() => setInviteRole("viewer")}
              >
                <Ionicons name="eye" size={20} color={colors.green} />
                <Text style={styles.roleOptionTitle}>Viewer</Text>
                <Text style={styles.roleOptionDescription}>
                  View the setlist
                </Text>
              </Pressable>
            </View>
        

            <View style={styles.modalActions}>
              <View style={styles.secondaryButton}>
                <Button
                  title="Cancel"
                  color={buttonColors.secondary}
                  onPress={() => setIsInviteModalVisible(false)}
                />
              </View>
              <View style={styles.primaryButton}>
                <Button
                  title="Send invitation"
                  color={buttonColors.primary}
                  onPress={handleSendInvite}
                />
              </View>
            </View>
            <Text style={styles.errorText}>{inviteError}</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}
