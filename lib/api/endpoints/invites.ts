import { rawApi, unwrap } from "../client";
import type { SpaceInviteDetailOut, SpaceUserOut } from "../types";

export async function getMyInvites(): Promise<SpaceInviteDetailOut[]> {
  const res = await rawApi.GET("/split/invites");
  return unwrap(res);
}

export async function acceptInvite(spaceId: number): Promise<SpaceUserOut> {
  const res = await rawApi.POST("/split/invites/{space_id}/accept", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res);
}

export async function declineInvite(spaceId: number): Promise<void> {
  const res = await rawApi.POST("/split/invites/{space_id}/decline", {
    params: { path: { space_id: spaceId } },
  });
  unwrap(res);
}
