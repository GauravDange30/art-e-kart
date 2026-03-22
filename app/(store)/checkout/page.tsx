import { CheckoutClient } from "@/components/checkout/checkout-client";
import { getSiteSettings } from "@/lib/sanity/fetch";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your order and enter shipping details.",
};

export default async function CheckoutPage() {
  const settings = await getSiteSettings();
  const shopName = settings?.shopName ?? "Art-E-Kart";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-heading text-3xl text-primary">Checkout</h1>
      <p className="mt-2 text-muted-foreground">
        Review your bag, add your contact and shipping details, then continue to pay securely.
      </p>
      <div className="mt-10">
        <CheckoutClient shopName={shopName} shippingNote={settings?.shippingNote ?? undefined} />
      </div>
    </div>
  );
}
