import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { sanityConfigured } from "@/lib/sanity/client";
import { urlFor } from "@/lib/sanity/image";
import { getCategories, getProducts, getSiteSettings } from "@/lib/sanity/fetch";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings?.shopName ?? "Art-E-Kart";
  const description = `${title} — curated artisan pieces, ceramics, and small-batch homewares.`;
  const og = settings?.defaultOgImage;
  const ogUrl = og?.asset ? urlFor(og).width(1200).height(630).fit("crop").url() : undefined;
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, images: ogUrl ? [{ url: ogUrl }] : undefined },
    twitter: { card: "summary_large_image", title, description, images: ogUrl ? [ogUrl] : undefined },
  };
}

export default async function HomePage() {
  const [settings, products, categories] = await Promise.all([
    getSiteSettings(),
    getProducts(),
    getCategories(),
  ]);

  const shopName = settings?.shopName ?? "Art-E-Kart";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {!sanityConfigured ? (
        <div
          role="alert"
          className="card-boutique mb-10 border-amber-200 bg-amber-50/90 p-4 text-sm text-amber-950"
        >
          <p className="font-medium">Sanity is not configured.</p>
          <p className="mt-1 text-amber-900/90">
            Add <code className="rounded bg-white/80 px-1">NEXT_PUBLIC_SANITY_PROJECT_ID</code> and dataset env
            vars (see <code className="rounded bg-white/80 px-1">.env.example</code>), then run the seed script.
          </p>
        </div>
      ) : null}

      <section className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Artisan &amp; limited runs</p>
        <h1 className="mt-4 font-heading text-4xl leading-tight text-primary sm:text-5xl">{shopName}</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Objects made to linger—ceramics, textiles, and small-batch pieces chosen for texture and patina.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/collections"
            className="inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)] transition hover:-translate-y-0.5"
          >
            Browse collections
          </Link>
          {categories[0] ? (
            <Link
              href={`/collections/${categories[0].slug.current}`}
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-border bg-card px-6 text-sm font-medium text-primary transition hover:border-primary/40"
            >
              Shop {categories[0].title}
            </Link>
          ) : null}
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-heading text-2xl text-primary">Featured pieces</h2>
          <Link href="/collections" className="text-sm font-medium text-muted-foreground hover:text-primary">
            All collections →
          </Link>
        </div>
        {products.length === 0 ? (
          <div className="card-boutique mt-8 p-10 text-center">
            <p className="font-heading text-xl text-primary">The shelves are quiet</p>
            <p className="mt-2 text-muted-foreground">
              We&apos;re adding new pieces—check back soon, or reach out if you&apos;re looking for something special.
            </p>
            <Link
              href="/#contact"
              className="mt-6 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Contact us
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <li key={p._id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
