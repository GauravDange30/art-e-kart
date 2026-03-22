import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { urlFor } from "@/lib/sanity/image";
import { CartLink } from "@/components/cart/cart-link";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const shopName = settings?.shopName ?? "Art-E-Kart";
  const logo = settings?.logo;

  return (
    <header className="sticky top-0 z-50 border-b border-primary/10 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          {logo?.asset ? (
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-sm border border-border bg-card">
              <Image
                src={urlFor(logo).width(72).height(72).url()}
                alt={`${shopName} logo`}
                width={36}
                height={36}
                className="object-cover"
              />
            </span>
          ) : null}
          <span className="font-heading text-xl tracking-tight text-primary truncate">{shopName}</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-4 text-sm font-medium text-foreground">
          <Link
            href="/collections"
            className="rounded-sm px-2 py-2 text-muted-foreground transition hover:text-primary sm:px-3"
          >
            Collections
          </Link>
          <Link
            href="/#contact"
            className="rounded-sm px-2 py-2 text-muted-foreground transition hover:text-primary sm:px-3"
          >
            Contact
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
