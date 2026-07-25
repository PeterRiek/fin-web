import { rawApi, unwrap } from "../client";
import type { components } from "../schema";

export type UserCreate = components["schemas"]["UserCreate"];
export type UserOut = components["schemas"]["UserOut"];
export type Token = components["schemas"]["Token"];

export async function registerUser(body: UserCreate): Promise<UserOut> {
  const res = await rawApi.POST("/auth/register", { body });
  return unwrap(res);
}

export async function login(username: string, password: string): Promise<Token> {
  const res = await rawApi.POST("/auth/login", {
    body: { username, password, scope: "" },
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return unwrap(res);
}
