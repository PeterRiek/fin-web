import { rawApi, unwrap } from "../client";
import type { components } from "../schema";
import type {
  SpaceOut,
  SpaceSummaryOut,
  SpaceOverviewOut,
  PersonBalanceOut,
  SettlementOut,
  TransactionDetailOut,
  UserOut,
  PersonOut,
  PersonSpaceOut,
  SpaceInviteOut,
} from "../types";

export type SpaceCreate = components["schemas"]["SpaceCreate"];

export async function listSpaces(): Promise<SpaceSummaryOut[]> {
  return unwrap(await rawApi.GET("/split/spaces"));
}

export async function createSpace(body: SpaceCreate): Promise<SpaceOut> {
  const res = await rawApi.POST("/split/spaces", { body });
  return unwrap(res) as SpaceOut;
}

export async function getSpace(spaceId: number): Promise<SpaceOut> {
  const res = await rawApi.GET("/split/spaces/{space_id}", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res) as SpaceOut;
}

export async function updateSpace(spaceId: number, body: SpaceCreate): Promise<SpaceOut> {
  const res = await rawApi.PUT("/split/spaces/{space_id}", {
    params: { path: { space_id: spaceId } },
    body,
  });
  return unwrap(res) as SpaceOut;
}

export async function deleteSpace(spaceId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/spaces/{space_id}", {
    params: { path: { space_id: spaceId } },
  });
  unwrap(res);
}

export async function getSpaceOverview(spaceId: number): Promise<SpaceOverviewOut> {
  const res = await rawApi.GET("/split/spaces/{space_id}/overview", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res);
}

export async function getSpaceBalances(spaceId: number): Promise<PersonBalanceOut[]> {
  const res = await rawApi.GET("/split/spaces/{space_id}/balances", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res);
}

export async function getSpacePersonSettlement(
  spaceId: number,
  personId: number
): Promise<SettlementOut> {
  const res = await rawApi.GET("/split/spaces/{space_id}/persons/{person_id}/settlement", {
    params: { path: { space_id: spaceId, person_id: personId } },
  });
  return unwrap(res);
}

export async function getSpaceTransactions(spaceId: number): Promise<TransactionDetailOut[]> {
  const res = await rawApi.GET("/split/spaces/{space_id}/transactions", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res);
}

export async function getSpaceUsers(spaceId: number): Promise<UserOut[]> {
  const res = await rawApi.GET("/split/spaces/{space_id}/users", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res) as UserOut[];
}

export async function removeSpaceUser(spaceId: number, userId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/spaces/{space_id}/users/{user_id}", {
    params: { path: { space_id: spaceId, user_id: userId } },
  });
  unwrap(res);
}

export async function getSpacePersons(spaceId: number): Promise<PersonOut[]> {
  const res = await rawApi.GET("/split/spaces/{space_id}/persons", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res) as PersonOut[];
}

export async function addSpacePerson(spaceId: number, personId: number): Promise<PersonSpaceOut> {
  const res = await rawApi.POST("/split/spaces/{space_id}/persons", {
    params: { path: { space_id: spaceId }, query: { person_id: personId } },
  });
  return unwrap(res) as PersonSpaceOut;
}

export async function removeSpacePerson(spaceId: number, personId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/spaces/{space_id}/persons/{person_id}", {
    params: { path: { space_id: spaceId, person_id: personId } },
  });
  unwrap(res);
}

export async function getSpaceInvites(spaceId: number): Promise<SpaceInviteOut[]> {
  const res = await rawApi.GET("/split/spaces/{space_id}/invites", {
    params: { path: { space_id: spaceId } },
  });
  return unwrap(res);
}

export async function inviteSpaceUser(spaceId: number, userId: number): Promise<SpaceInviteOut> {
  const res = await rawApi.POST("/split/spaces/{space_id}/invites", {
    params: { path: { space_id: spaceId } },
    body: { user_id: userId },
  });
  return unwrap(res);
}

export async function revokeSpaceInvite(spaceId: number, userId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/spaces/{space_id}/invites/{user_id}", {
    params: { path: { space_id: spaceId, user_id: userId } },
  });
  unwrap(res);
}
