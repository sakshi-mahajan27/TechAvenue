export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full animate-pulse flex-col justify-between rounded-xl border border-border bg-surface p-3.5 sm:p-4"
    >
      <div>
        <div className="aspect-square w-full rounded-lg bg-muted/70" />

        <div className="mt-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="h-3 w-16 rounded bg-muted/70" />
            <div className="hidden h-3 w-20 rounded bg-muted/60 sm:block" />
          </div>

          <div className="h-4 w-4/5 rounded bg-muted/80" />
          <div className="space-y-1.5 pt-0.5">
            <div className="h-3 w-full rounded bg-muted/60" />
            <div className="h-3 w-2/3 rounded bg-muted/60" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-3">
        <div className="h-3.5 w-28 rounded bg-muted/60" />
        <div className="h-5 w-24 rounded bg-muted/80" />
        <div className="h-8 w-full rounded-md bg-muted/70" />
      </div>
    </div>
  );
}
