import Image from "next/image";
import Link from "next/link";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { urlFor } from "@/lib/sanity/image";
import { formatInr } from "@/lib/money";

export function ProductCard({ product }: { product: ProductCardType }) {
  const href = `/products/${product.slug.current}`;
  const img = product.images?.[0];
  const imgUrl = img?.asset ? urlFor(img).width(640).height(800).fit("crop").url() : null;

  return (
    <article className="card-boutique group flex flex-col overflow-hidden rounded-sm bg-card">
      <Link href={href} className="relative aspect-[4/5] w-full overflow-hidden bg-muted">
        {imgUrl ? (
          <Image
            src={imgUrl}
            alt={img?.alt ?? product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-heading text-4xl text-border">✦</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={href}>
          <h2 className="font-heading text-lg leading-snug text-foreground transition group-hover:text-primary">
            {product.name}
          </h2>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-2">
          <span className="font-medium text-foreground">{formatInr(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className="text-sm text-muted-foreground line-through">{formatInr(product.compareAtPrice)}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
