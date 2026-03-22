export default function Loading() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-24">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden />
      <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
    </div>
  );
}
