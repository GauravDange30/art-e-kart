import Link from "next/link";

export default function StoreNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="mt-3 font-heading text-3xl text-primary">This page drifted away</h1>
      <p className="mt-3 text-muted-foreground">The link may be old, or the piece may have left the collection.</p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-primary bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)]"
      >
        Back home
      </Link>
    </div>
  );
}
