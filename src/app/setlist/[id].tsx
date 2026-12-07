import { FlatList, Text, View } from "react-native";
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { Song } from "@/types/song";
import { supabase } from "@/lib/supabase";

export default function setlist() {
    const local = useLocalSearchParams();
    
    const [songs, setSongs] = useState<Song[]>([]);
    const [errorMessage, setErrorMessage] = useState<string>();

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
  }, [local.id])
);

    return (
        <View>
            <Text>{local.id}</Text>
            <FlatList data={songs} renderItem={({item}) => <Text>{item.artistName} {"-"} {item.songTitle}</Text>}></FlatList>
        </View>
    )
}