import { CartPageClient } from "@/components/cart/cart-page-client";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bag",
  description: "Review your selections before checkout.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl text-primary">Your bag</h1>
      <p className="mt-2 text-muted-foreground">Adjust quantities, then continue to secure checkout with Razorpay.</p>
      <div className="mt-8">
        <CartPageClient />
      </div>
    </div>
  );
}
