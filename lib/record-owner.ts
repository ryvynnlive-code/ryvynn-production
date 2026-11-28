export type OwnerDecision =
  | { ok: true; userId: string }
  | { ok: false; status: 401 | 403; error: string };

/** The session id wins. A client-supplied id may only echo it. */
export function bindOwner(sessionUserId: unknown, claimed: unknown): OwnerDecision {
  if (typeof sessionUserId !== "string" || sessionUserId.length < 8) {
    return { ok: false, status: 401, error: "Sign in is required." };
  }
  if (claimed == null || claimed === "") {
    return { ok: true, userId: sessionUserId };
  }
  if (typeof claimed !== "string" || claimed !== sessionUserId) {
    return { ok: false, status: 403, error: "That record is not yours." };
  }
  return { ok: true, userId: sessionUserId };
}
