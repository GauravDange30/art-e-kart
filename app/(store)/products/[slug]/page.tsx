import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductPortableText } from "@/components/portable-text";
import { formatInr } from "@/lib/money";
import { urlFor } from "@/lib/sanity/image";
import { getProductBySlug, getSiteSettings } from "@/lib/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) return { title: "Product" };

  const desc = product.shortDescription;
  const ogImage = product.images?.[0];
  const defaultOg = settings?.defaultOgImage;
  const ogUrl =
    ogImage?.asset
      ? urlFor(ogImage).width(1200).height(630).fit("crop").url()
      : defaultOg?.asset
        ? urlFor(defaultOg).width(1200).height(630).fit("crop").url()
        : undefined;

  return {
    title: product.name,
    description: desc,
    openGraph: {
      title: product.name,
      description: desc,
      images: ogUrl ? [{ url: ogUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: desc,
      images: ogUrl ? [ogUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const images = product.images?.filter((i) => i.asset) ?? [];
  const main = images[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <nav className="text-sm text-muted-foreground">
        <Link href="/collections" className="hover:text-primary">
          Collections
        </Link>
        {product.categories?.[0] ? (
          <>
            <span className="mx-2">/</span>
            <Link href={`/collections/${product.categories[0].slug.current}`} className="hover:text-primary">
              {product.categories[0].title}
            </Link>
          </>
        ) : null}
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="space-y-3">
          <div className="card-boutique relative aspect-[4/5] overflow-hidden bg-muted">
            {main?.asset ? (
              <Image
                src={urlFor(main).width(900).height(1120).fit("crop").url()}
                alt={main.alt ?? product.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-heading text-7xl text-border">✦</div>
            )}
          </div>
          {images.length > 1 ? (
            <ul className="flex flex-wrap gap-2">
              {images.slice(1, 5).map((im, idx) => (
                <li key={idx} className="relative h-20 w-20 overflow-hidden rounded-sm border border-border">
                  <Image
                    src={urlFor(im).width(160).height(160).fit("crop").url()}
                    alt={im.alt ?? `${product.name} ${idx + 2}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h1 className="font-heading text-3xl text-primary sm:text-4xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-medium text-foreground">{formatInr(product.price)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="text-lg text-muted-foreground line-through">{formatInr(product.compareAtPrice)}</span>
            ) : null}
          </div>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{product.shortDescription}</p>

          {product.tags && product.tags.length > 0 ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-border bg-muted/80 px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  {t}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8 max-w-md">
            <AddToCartButton product={product} />
          </div>

          {product.sku ? (
            <p className="mt-4 text-xs text-muted-foreground">SKU {product.sku}</p>
          ) : null}

          {product.longDescription && product.longDescription.length > 0 ? (
            <div className="mt-12 border-t border-border pt-10">
              <h2 className="font-heading text-xl text-primary">Details</h2>
              <div className="mt-4">
                <ProductPortableText value={product.longDescription} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
