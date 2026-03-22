import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment received",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ payment_id?: string }> };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { payment_id: paymentId } = await searchParams;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">Thank you</p>
      <h1 className="mt-3 font-heading text-3xl text-primary">Payment successful</h1>
      <p className="mt-4 text-muted-foreground">
        Your payment was verified. We&apos;ll follow up by email if needed. You can keep this reference for your records.
      </p>
      {paymentId ? (
        <p className="mt-6 rounded-sm border border-border bg-card px-4 py-3 font-mono text-sm text-foreground">
          {paymentId}
        </p>
      ) : null}
      <Link
        href="/collections"
        className="mt-10 inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)]"
      >
        Continue shopping
      </Link>
    </div>
  );
}
