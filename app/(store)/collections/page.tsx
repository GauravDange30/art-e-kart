import Image from "next/image";
import Link from "next/link";
import { sanityConfigured } from "@/lib/sanity/client";
import { getCategories } from "@/lib/sanity/fetch";
import { urlFor } from "@/lib/sanity/image";

export const revalidate = 60;

export default async function CollectionsPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl text-primary sm:text-4xl">Collections</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Browse by mood and material—ceramics, textiles, and more.
      </p>

      {!sanityConfigured ? (
        <p className="mt-8 text-sm text-muted-foreground">Configure Sanity to load categories.</p>
      ) : categories.length === 0 ? (
        <div className="card-boutique mt-10 p-10 text-center">
          <p className="font-heading text-xl text-primary">Collections coming soon</p>
          <p className="mt-2 text-muted-foreground">
            We&apos;re organizing the shop—check back shortly or say hello.
          </p>
          <Link href="/#contact" className="mt-4 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Contact us
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {categories.map((c) => {
            const img = c.image;
            const imgUrl = img?.asset ? urlFor(img).width(800).height(520).fit("crop").url() : null;
            return (
              <li key={c._id}>
                <Link
                  href={`/collections/${c.slug.current}`}
                  className="card-boutique group block overflow-hidden"
                >
                  <div className="relative aspect-[16/10] bg-muted">
                    {imgUrl ? (
                      <Image
                        src={imgUrl}
                        alt={c.title}
                        fill
                        className="object-cover transition duration-300 group-hover:scale-[1.02]"
                        sizes="(max-width: 640px) 100vw, 50vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-heading text-5xl text-border">✦</div>
                    )}
                  </div>
                  <div className="p-5">
                    <h2 className="font-heading text-xl text-primary group-hover:underline">{c.title}</h2>
                    {c.description ? (
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
