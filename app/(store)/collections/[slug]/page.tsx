import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { getCategoryBySlug, getProductsByCategorySlug, getSiteSettings } from "@/lib/sanity/fetch";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()]);
  if (!category) return { title: "Collection" };
  const shop = settings?.shopName ?? "Shop";
  return {
    title: category.title,
    description: category.description ?? `${category.title} — ${shop}`,
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const products = await getProductsByCategorySlug(slug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <nav className="text-sm text-muted-foreground">
        <Link href="/collections" className="hover:text-primary">
          Collections
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{category.title}</span>
      </nav>
      <h1 className="mt-4 font-heading text-3xl text-primary sm:text-4xl">{category.title}</h1>
      {category.description ? <p className="mt-3 max-w-2xl text-muted-foreground">{category.description}</p> : null}

      {products.length === 0 ? (
        <div className="card-boutique mt-10 p-10 text-center">
          <p className="text-muted-foreground">Nothing listed here yet—we&apos;re adding pieces soon.</p>
          <Link href="/#contact" className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Contact us
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p._id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
