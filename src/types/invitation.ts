export type SetlistInvitation = {
    id: number;
    created_at: string;
    setlist_id: number;
    inviter_id: string;
    invitee_id: string;
    role: "editor" | "viewer";
    status: "pending" | "accepted" | "declined" | "cancelled";
}