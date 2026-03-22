/**
 * Idempotent demo seed for Sanity. Requires:
 *   NEXT_PUBLIC_SANITY_PROJECT_ID
 *   NEXT_PUBLIC_SANITY_DATASET (optional, default production)
 *   SANITY_API_WRITE_TOKEN (Editor or Admin)
 *
 * Run: npm run seed:demo
 *
 * Loads `.env` then `.env.local` (same idea as Next.js). `.env.example` is never read.
 */
import { config as loadEnv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@sanity/client";

const root = process.cwd();
const envPath = resolve(root, ".env");
const envLocalPath = resolve(root, ".env.local");
if (existsSync(envPath)) loadEnv({ path: envPath });
if (existsSync(envLocalPath)) loadEnv({ path: envLocalPath, override: true });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN.\n" +
      "Put them in .env.local (not only .env.example). If the file exists, check for typos, quotes, or spaces around =.",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-01-01",
  token,
  useCdn: false,
});

const longDescription = [
  {
    _type: "block",
    _key: "b1",
    style: "normal",
    children: [
      {
        _type: "span",
        _key: "s1",
        text: "Thrown on the wheel and fired in small batches. Each piece carries subtle variation—evidence of the hand.",
        marks: [],
      },
    ],
    markDefs: [],
  },
];

async function main() {
  const tx = client.transaction();

  tx.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    shopName: "Art-E-Kart",
    contactEmail: "khushboo.dange19@gmail.com",
    shippingNote: "We dispatch within 3–5 business days across India. You will receive tracking by email once shipped.",
  });

  tx.createOrReplace({
    _id: "category-ceramics",
    _type: "category",
    title: "Ceramics",
    slug: { _type: "slug", current: "ceramics" },
    description: "Stoneware, porcelain, and earth-toned vessels for daily rituals.",
  });

  tx.createOrReplace({
    _id: "category-textiles",
    _type: "category",
    title: "Textiles",
    slug: { _type: "slug", current: "textiles" },
    description: "Natural fibers, slow-made yardage, and soft goods for home.",
  });

  tx.createOrReplace({
    _id: "product-moon-jar",
    _type: "product",
    name: "Moon Jar Vessel",
    slug: { _type: "slug", current: "moon-jar-vessel" },
    shortDescription: "Matte stoneware jar with a quiet silhouette—ideal for stems or standing alone.",
    longDescription,
    price: 2890,
    compareAtPrice: 3200,
    sku: "CER-MOON-01",
    unlimitedStock: false,
    stockQuantity: 12,
    images: [],
    categories: [{ _type: "reference", _ref: "category-ceramics" }],
    tags: ["stoneware", "vessel", "limited"],
    status: "active",
    sortOrder: 10,
  });

  tx.createOrReplace({
    _id: "product-linen-runner",
    _type: "product",
    name: "Brass-Edge Linen Runner",
    slug: { _type: "slug", current: "brass-edge-linen-runner" },
    shortDescription: "Heavy linen with a whisper of metallic trim—dresses a table without shouting.",
    longDescription,
    price: 1650,
    sku: "TXT-RUN-02",
    unlimitedStock: true,
    stockQuantity: 0,
    images: [],
    categories: [{ _type: "reference", _ref: "category-textiles" }],
    tags: ["linen", "table"],
    status: "active",
    sortOrder: 20,
  });

  tx.createOrReplace({
    _id: "product-draft-bowl",
    _type: "product",
    name: "Draft — Breakfast Bowl (hidden)",
    slug: { _type: "slug", current: "draft-breakfast-bowl" },
    shortDescription: "This draft product should not appear on the storefront until set to Active.",
    price: 890,
    unlimitedStock: false,
    stockQuantity: 50,
    images: [],
    categories: [{ _type: "reference", _ref: "category-ceramics" }],
    tags: ["draft-example"],
    status: "draft",
    sortOrder: 99,
  });

  await tx.commit();
  console.log("Seed complete: siteSettings, 2 categories, 2 active products, 1 draft product.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
