import type { QueryParams } from "next-sanity";
import { client, sanityConfigured } from "./client";
import {
  categoriesQuery,
  categoryBySlugQuery,
  productBySlugQuery,
  productIdsQuery,
  productsByCategorySlugQuery,
  productsQuery,
  siteSettingsQuery,
} from "./queries";
import type { CategoryDoc, ProductCard, ProductDetail, SiteSettings } from "../types";

async function safeFetch<T>(query: string, params?: QueryParams): Promise<T | null> {
  if (!sanityConfigured) return null;
  try {
    if (params) return await client.fetch<T>(query, params);
    return await client.fetch<T>(query);
  } catch (e) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[sanity]", e);
    }
    return null;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const data = await safeFetch<SiteSettings>(siteSettingsQuery);
  return data ?? null;
}

export async function getCategories(): Promise<CategoryDoc[]> {
  const data = await safeFetch<CategoryDoc[]>(categoriesQuery);
  return data ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<CategoryDoc | null> {
  return safeFetch<CategoryDoc>(categoryBySlugQuery, { slug });
}

export async function getProducts(): Promise<ProductCard[]> {
  const data = await safeFetch<ProductCard[]>(productsQuery);
  return data ?? [];
}

export async function getProductsByCategorySlug(slug: string): Promise<ProductCard[]> {
  const data = await safeFetch<ProductCard[]>(productsByCategorySlugQuery, { slug });
  return data ?? [];
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  return safeFetch<ProductDetail>(productBySlugQuery, { slug });
}

export async function getProductsByIds(ids: string[]) {
  if (!sanityConfigured || ids.length === 0) return [];
  const data = await safeFetch<
    {
      _id: string;
      name: string;
      slug: { current: string };
      price: number;
      unlimitedStock: boolean;
      stockQuantity: number;
    }[]
  >(productIdsQuery, { ids });
  return data ?? [];
}
