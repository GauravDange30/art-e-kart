"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-heading text-2xl text-primary">Something went wrong</h1>
      <p className="mt-3 text-muted-foreground">
        A brief hiccup—please try again. If checkout failed, check your bag before paying again.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-sm border border-border bg-card px-6 text-sm font-medium text-primary"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
