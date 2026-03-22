"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { formatInr } from "@/lib/money";

export function CartPageClient() {
  const { lines, subtotal, setQuantity, removeLine } = useCart();

  if (lines.length === 0) {
    return (
      <div className="card-boutique p-10 text-center">
        <p className="font-heading text-xl text-primary">Your bag is empty</p>
        <p className="mt-2 text-sm text-muted-foreground">Add something lovely from the shop floor.</p>
        <Link
          href="/collections"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)]"
        >
          Browse collections
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="space-y-4">
        {lines.map((line) => (
          <li key={line.productId} className="card-boutique flex gap-4 p-4">
            <Link
              href={`/products/${line.slug}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-muted"
            >
              {line.imageUrl ? (
                <Image src={line.imageUrl} alt={line.name} fill className="object-cover" sizes="96px" />
              ) : (
                <span className="flex h-full items-center justify-center font-heading text-2xl text-border">✦</span>
              )}
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${line.slug}`} className="font-heading text-lg text-primary hover:underline">
                {line.name}
              </Link>
              <p className="text-sm text-muted-foreground">{formatInr(line.price)} each</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="sr-only" htmlFor={`qty-${line.productId}`}>
                  Quantity for {line.name}
                </label>
                <input
                  id={`qty-${line.productId}`}
                  type="number"
                  min={1}
                  max={99}
                  value={line.quantity}
                  onChange={(e) => setQuantity(line.productId, Number(e.target.value) || 1)}
                  className="input-underline-sm w-20"
                />
                <button
                  type="button"
                  onClick={() => removeLine(line.productId)}
                  className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="text-right font-medium text-foreground">{formatInr(line.price * line.quantity)}</div>
          </li>
        ))}
      </ul>
      <div className="card-boutique flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Subtotal (INR)</p>
          <p className="font-heading text-2xl text-primary">{formatInr(subtotal)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Taxes and shipping calculated at payment if applicable.</p>
        </div>
        <Link
          href="/checkout"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border-2 border-primary bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)] transition hover:-translate-y-0.5"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
