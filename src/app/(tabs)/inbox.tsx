import { View, Text } from "react-native";
import { useState } from "react";
import { SetlistInvitation } from "@/types/invitation";
import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { supabase } from "@/lib/supabase";
import {FlatList} from "react-native";
import { ActivityIndicator } from "react-native";

export default function InboxScreen() {
  const [invitations, setInvitations] = useState<SetlistInvitation[]>([]);
  const [invitationsError, setInvitationsError] = useState<string | undefined>(
    undefined,
  );
  const [isLoadingInvitations, setIsLoadingInvitations] =
    useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadInvitations() {
        setIsLoadingInvitations(true);
        setInvitationsError(undefined);
        try {
          const { data: userData, error: userError } =
            await supabase.auth.getUser();

          if (!active) return;
          if (userError) {
            setInvitationsError(userError.message);
            return;
          }
          if (!userData.user) {
            return;
          }

          const { data, error } = await supabase
            .from("setlist_invitations")
            .select(
              "id, created_at, setlist_id, inviter_id, invitee_id, role, status",
            )
            .eq("invitee_id", userData.user.id)
            .eq("status", "pending");

          if (!active) return;

          if (error) {
            setInvitationsError(error.message);
            return;
          }

          setInvitations(data);
        } finally {
          if (active) {
            setIsLoadingInvitations(false);
          }
        }
      }

      loadInvitations();
      return () => {
        active = false;
      };
    }, []),
  );

  if (isLoadingInvitations === true) {
    return <ActivityIndicator/>;
  }
  if (invitationsError) {
    return <Text>{invitationsError}</Text>;
  }
  return (
    <View>
      <FlatList
        data={invitations}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View>
            <Text>Setlist ID: {item.setlist_id}</Text>
            <Text>Yetki: {item.role}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>Bekleyen Davet Yok</Text>}
      ></FlatList>
    </View>
  );
}
