import { View, Text } from "react-native";
import { useState } from "react";
import { SetlistInvitation } from "@/types/invitation";
import { useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { supabase } from "@/lib/supabase";
import { FlatList } from "react-native";
import { ActivityIndicator } from "react-native";
import { Button } from "react-native";
import { buttonColors, colors, styles } from "@/styles/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";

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
  const [decliningInvitationId, setDecliningInvitationId] = useState<
    number | null
  >(null);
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
      const { data, error } = await supabase.rpc("decline_setlist_invitation", {
        p_invitation_id: invitationId,
      });
      if (error) {
        setDeclineError(error.message);
        return;
      }
      setInvitations((previousInvitations) =>
        previousInvitations.filter(
          (invitation) => invitation.id !== invitationId,
        ),
      );
    } finally {
      setDecliningInvitationId(null);
    }
  }

  if (isLoadingInvitations === true) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={colors.green} />
        <Text style={styles.authHint}>Loading invitations…</Text>
      </View>
    );
  }
  if (invitationsError) {
    return (
      <View style={styles.loadingScreen}>
        <Ionicons name="mail" size={32} color={colors.green} />
        <Text style={styles.emptyTitle}>Your inbox needs a moment</Text>
        <Text style={[styles.emptyDescription, styles.errorText]}>
          {invitationsError}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      <Text style={[styles.errorText, styles.screenError]}>{acceptError}</Text>
      <Text style={[styles.errorText, styles.screenError]}>{declineError}</Text>

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={invitations}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.invitationCard}>
            <View style={styles.invitationTop}>
              <View style={styles.invitationIcon}>
                <Ionicons name="people" size={21} color={colors.accent} />
              </View>
              <Text style={styles.invitationMessage}>
                <Text style={styles.inlineStrong}>{item.inviter_username}</Text>
                {" invited you to "}
                <Text style={styles.inlineStrong}>{item.setlist_title}</Text>.
              </Text>
            </View>
            <View style={styles.accessBadge}>
              <Text style={styles.accessText}>Access: {item.role}</Text>
            </View>
            <View style={styles.invitationActions}>
              <View style={[styles.primaryButton, styles.actionButton]}>
                <Button
                  title="Accept"
                  color={buttonColors.primary}
                  onPress={() => handleAcceptInvite(item.id)}
                  disabled={
                    acceptingInvitationId !== null ||
                    decliningInvitationId !== null
                  }
                />
              </View>
              <View style={[styles.secondaryButton, styles.actionButton]}>
                <Button
                  title="Decline"
                  color={buttonColors.secondary}
                  onPress={() => handleDeclineInvite(item.id)}
                  disabled={
                    acceptingInvitationId !== null ||
                    decliningInvitationId !== null
                  }
                />
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="mail" size={27} color={colors.green} />
            </View>
            <Text style={styles.emptyTitle}>No pending invitations</Text>
            <Text style={styles.emptyDescription}>
              Invitations to a setlist will appear here.
            </Text>
          </View>
        }
      ></FlatList>
    </View>
  );
}
