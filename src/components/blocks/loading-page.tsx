import { Skeleton } from "@/components/ui/skeleton";

/** Example content: replace it with your own. */
const content = { status: "Loading your projects" } as const;

/** The shape of the page while it loads, so nothing jumps when the content arrives. Screen readers hear one line. */
export function LoadingPage() {
  return (
    <div className="w-full @container">
      <div aria-busy="true" className="flex min-h-100 overflow-hidden rounded-lg border border-line bg-bg">
        <p role="status" className="sr-only">
          {content.status}
        </p>
        <div className="hidden w-50 shrink-0 flex-col gap-4 border-r border-line bg-surface p-4 @sm:flex">
          <Skeleton className="h-6 w-24" />
          {["w-28", "w-20", "w-32", "w-24"].map((width) => (
            <div key={width} className="flex items-center gap-2.5">
              <Skeleton className="size-4.5" />
              <Skeleton className={`h-3 ${width}`} />
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 @sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-6 w-2/5" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <Skeleton className="h-9 w-24 rounded-md" />
          </div>
          <div className="grid grid-cols-2 gap-3 @sm:grid-cols-3">
            <Skeleton className="h-24 rounded-lg" />
            <Skeleton className="h-24 rounded-lg" />
            <Skeleton className="hidden h-24 rounded-lg @sm:block" />
          </div>
          <div className="flex flex-col gap-4">
            {["w-1/2", "w-2/3", "w-2/5"].map((width) => (
              <div key={width} className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className={`h-3 ${width}`} />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
