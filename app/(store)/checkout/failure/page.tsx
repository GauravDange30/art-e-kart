import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment issue",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ reason?: string }> };

export default async function CheckoutFailurePage({ searchParams }: Props) {
  const { reason } = await searchParams;

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
      <h1 className="font-heading text-3xl text-primary">Payment not completed</h1>
      <p className="mt-4 text-muted-foreground">
        {reason === "verify"
          ? "We could not verify the payment signature. If your account was debited, contact us with the Razorpay payment ID."
          : "The payment did not go through. You can return to your bag and try again."}
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/checkout"
          className="inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)]"
        >
          Try checkout again
        </Link>
        <Link
          href="/cart"
          className="inline-flex min-h-11 items-center justify-center rounded-sm border border-border bg-card px-8 text-sm font-medium text-primary"
        >
          Review bag
        </Link>
      </div>
    </div>
  );
}
