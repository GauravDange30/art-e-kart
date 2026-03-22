import type { PortableTextBlock } from "@portabletext/types";

export type SanitySlug = { current: string };

export type SanityImage = {
  _type?: "image";
  asset?: { _ref: string; _type?: "reference" };
  alt?: string;
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
};

export type CategoryRef = {
  _id: string;
  title: string;
  slug: SanitySlug;
};

export type ProductCard = {
  _id: string;
  name: string;
  slug: SanitySlug;
  shortDescription: string;
  price: number;
  compareAtPrice?: number;
  images?: SanityImage[];
  categories?: CategoryRef[];
  tags?: string[];
  unlimitedStock: boolean;
  stockQuantity: number;
};

export type ProductDetail = ProductCard & {
  longDescription?: PortableTextBlock[];
  sku?: string;
};

export type CategoryDoc = {
  _id: string;
  title: string;
  slug: SanitySlug;
  description?: string;
  image?: SanityImage;
};

export type SiteSettings = {
  shopName?: string;
  contactEmail?: string;
  shippingNote?: string;
  logo?: SanityImage;
  defaultOgImage?: SanityImage;
} | null;
