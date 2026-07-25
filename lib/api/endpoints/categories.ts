import { rawApi, unwrap } from "../client";
import type { components } from "../schema";
import type { CategoryOut } from "../types";

export type CategoryCreate = components["schemas"]["CategoryCreate"];

export async function listCategories(): Promise<CategoryOut[]> {
  return unwrap(await rawApi.GET("/split/categories"));
}

export async function createCategory(body: CategoryCreate): Promise<CategoryOut> {
  return unwrap(await rawApi.POST("/split/categories", { body }));
}
