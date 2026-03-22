"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[hsl(40_33%_98%)] px-4 text-center text-[hsl(0_0%_10%)]">
        <h1 className="font-serif text-2xl text-[hsl(352_42%_32%)]">Something went wrong</h1>
        <p className="mt-2 max-w-sm text-sm opacity-80">Please refresh the page or try again shortly.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-6 rounded-sm border-2 border-[hsl(352_42%_32%)] bg-[hsl(352_42%_32%)] px-6 py-2 text-sm font-semibold text-[hsl(40_33%_98%)]"
        >
          Retry
        </button>
      </body>
    </html>
  );
}
