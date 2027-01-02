import { View, Text } from "react-native";
import { useState } from "react";
import { SetlistInvitation } from "@/types/invitation";
import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { supabase } from "@/lib/supabase";
import { FlatList } from "react-native";
import { ActivityIndicator } from "react-native";
import { Button } from "react-native";

export default function InboxScreen() {
  const [invitations, setInvitations] = useState<SetlistInvitation[]>([]);
  const [invitationsError, setInvitationsError] = useState<string | undefined>(
    undefined,
  );
  const [isLoadingInvitations, setIsLoadingInvitations] =
    useState<boolean>(false);

  const [acceptingInvitationId, setAcceptingInvitationId] = useState<
    number | null
  >(null);
  const [acceptError, setAcceptError] = useState<string | undefined>(undefined);
  const [decliningInvitationId, setDecliningInvitationId] = useState<number | null>(null);
  const [declineError, setDeclineError] = useState<string | undefined>();

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadInvitations() {
        setIsLoadingInvitations(true);
        setInvitationsError(undefined);
        try {
          const { data, error } = await supabase.rpc(
            "get_received_setlist_invitations",
          );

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

  async function handleAcceptInvite(invitationId: number) {
    setAcceptError(undefined);
    setAcceptingInvitationId(invitationId);

    try {
      const { error } = await supabase.rpc("accept_setlist_invitation", {
        p_invitation_id: invitationId,
      });

      if (error) {
        setAcceptError(error.message);
        return;
      }
      setInvitations((previousInvitations) =>
        previousInvitations.filter(
          (invitation) => invitation.id !== invitationId,
        ),
      );
    } finally {
      setAcceptingInvitationId(null);
    }
  }

  async function handleDeclineInvite(invitationId: number) {
    setDeclineError(undefined);
    setDecliningInvitationId(invitationId);

    try {
        const {data, error} = await supabase.rpc("decline_setlist_invitation", {p_invitation_id: invitationId});
        if(error) {
            setDeclineError(error.message);
            return;
        }
        setInvitations((previousInvitations) =>
        previousInvitations.filter(
          (invitation) => invitation.id !== invitationId,
        ),
      );
        
    }

    finally {
        setDecliningInvitationId(null);
    }
    
  }

  if (isLoadingInvitations === true) {
    return <ActivityIndicator />;
  }
  if (invitationsError) {
    return <Text>{invitationsError}</Text>;
  }
  return (
    <View>
      <Text>{acceptError}</Text>
      <Text>{declineError}</Text>

      <FlatList
        data={invitations}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View>
            <Text>
              {item.inviter_username} invited you to {item.setlist_title}{" "}
              setlist as {item.role}
            </Text>

            <Button
              title="Kabul et"
              onPress={() => handleAcceptInvite(item.id)}
              disabled={acceptingInvitationId !== null || decliningInvitationId !== null}
            />
            <Button
              title="Reddet"
              onPress={() => handleDeclineInvite(item.id)}
              disabled={acceptingInvitationId !== null || decliningInvitationId !== null}
            />
          </View>
        )}
        ListEmptyComponent={<Text>Bekleyen Davet Yok</Text>}
      ></FlatList>
    </View>
  );
}
