import { PageShell } from "@/components/ui/page-intro";

export default function CartLoading() {
  return (
    <PageShell className="pb-24">
      <div role="status" className="animate-pulse">
        <span className="sr-only">Loading your cart</span>
        <div className="border-b border-mist pb-8">
          <div className="h-14 w-64 rounded-2xl bg-haze sm:h-16 sm:w-96" />
          <div className="mt-5 h-5 w-48 rounded-full bg-haze" />
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-14">
          <div className="divide-y divide-mist border-y border-mist">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex gap-6 py-6">
                <div className="size-22 shrink-0 rounded-card bg-haze sm:size-32" />
                <div className="flex-1 space-y-3 pt-1">
                  <div className="h-6 w-2/3 rounded-full bg-haze" />
                  <div className="h-4 w-24 rounded-full bg-haze" />
                  <div className="h-11 w-32 rounded-full bg-haze" />
                </div>
              </div>
            ))}
          </div>
          <div className="h-[34rem] rounded-panel border border-mist bg-paper" />
        </div>
      </div>
    </PageShell>
  );
}
