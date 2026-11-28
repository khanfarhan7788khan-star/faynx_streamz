export type WatchPartyAccessMode = "room_code" | "invite_link";
export type WatchPartyJoinMethod = "room_code" | "invite_link";

export function isValidRoomCapacity(capacity: unknown): capacity is number {
  return Number.isInteger(capacity) && Number(capacity) >= 2 && Number(capacity) <= 99;
}

export function isValidWatchPartyMedia(input: Record<string, unknown>): boolean {
  if (input.mediaType === "movie") {
    return Number.isSafeInteger(input.tmdbId) && Number(input.tmdbId) > 0 && input.season == null && input.episode == null;
  }
  if (input.mediaType === "tv") {
    return Number.isSafeInteger(input.tmdbId) && Number(input.tmdbId) > 0 &&
      Number.isSafeInteger(input.season) && Number(input.season) > 0 &&
      Number.isSafeInteger(input.episode) && Number(input.episode) > 0;
  }
  return false;
}

export function canJoinByMethod(
  accessMode: WatchPartyAccessMode,
  method: WatchPartyJoinMethod,
  invitationTokenValid: boolean,
): boolean {
  if (accessMode === "room_code") return method === "room_code" && !invitationTokenValid;
  return method === "invite_link" && invitationTokenValid;
}

export function canReserveSeat(currentMembers: number, capacity: number, alreadyMember: boolean): boolean {
  return alreadyMember || (isValidRoomCapacity(capacity) && Number.isInteger(currentMembers) && currentMembers >= 0 && currentMembers < capacity);
}

export async function hashInviteToken(token: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
