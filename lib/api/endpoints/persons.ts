import { rawApi, unwrap } from "../client";
import type { components } from "../schema";
import type { PersonOut, PersonSummaryOut, AccountOut, TransactionDetailOut } from "../types";

export type PersonCreate = components["schemas"]["PersonCreate"];

export async function listPersons(): Promise<PersonOut[]> {
  const res = await rawApi.GET("/split/persons");
  return unwrap(res) as PersonOut[];
}

export async function createPerson(body: PersonCreate): Promise<PersonOut> {
  const res = await rawApi.POST("/split/persons", { body });
  return unwrap(res) as PersonOut;
}

export async function getPerson(personId: number): Promise<PersonOut> {
  const res = await rawApi.GET("/split/persons/{person_id}", {
    params: { path: { person_id: personId } },
  });
  return unwrap(res) as PersonOut;
}

export async function updatePerson(personId: number, body: PersonCreate): Promise<PersonOut> {
  const res = await rawApi.PUT("/split/persons/{person_id}", {
    params: { path: { person_id: personId } },
    body,
  });
  return unwrap(res) as PersonOut;
}

export async function deletePerson(personId: number): Promise<void> {
  const res = await rawApi.DELETE("/split/persons/{person_id}", {
    params: { path: { person_id: personId } },
  });
  unwrap(res);
}

export async function getPersonSummary(personId: number): Promise<PersonSummaryOut> {
  const res = await rawApi.GET("/split/persons/{person_id}/summary", {
    params: { path: { person_id: personId } },
  });
  return unwrap(res);
}

export async function getPersonAccounts(personId: number): Promise<AccountOut[]> {
  const res = await rawApi.GET("/split/persons/{person_id}/accounts", {
    params: { path: { person_id: personId } },
  });
  return unwrap(res) as AccountOut[];
}

export async function getPersonTransactions(personId: number): Promise<TransactionDetailOut[]> {
  const res = await rawApi.GET("/split/persons/{person_id}/transactions", {
    params: { path: { person_id: personId } },
  });
  return unwrap(res);
}
