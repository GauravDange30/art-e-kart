"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";

export function CartLink() {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      className="relative inline-flex items-center rounded-sm px-2 py-2 text-muted-foreground transition hover:text-primary sm:px-3"
    >
      <span className="hidden sm:inline">Bag</span>
      <span className="sm:hidden">Cart</span>
      {count > 0 ? (
        <span className="ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
