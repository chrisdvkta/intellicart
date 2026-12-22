import { PageShell } from "@/components/ui/page-intro";

export default function OrdersLoading() {
  return (
    <PageShell className="pb-24">
      <div role="status" className="animate-pulse">
        <span className="sr-only">Loading your orders</span>
        <div className="border-b border-mist pb-8">
          <div className="h-14 w-72 rounded-2xl bg-haze sm:h-16 sm:w-[28rem]" />
          <div className="mt-5 h-5 w-40 rounded-full bg-haze" />
        </div>
        <div className="mt-10 space-y-6">
          {[0, 1].map((card) => (
            <div key={card} className="rounded-panel border border-mist bg-paper p-6 sm:p-8">
              <div className="flex justify-between gap-6">
                <div className="h-7 w-36 rounded-full bg-haze" />
                <div className="h-7 w-28 rounded-full bg-haze" />
              </div>
              <div className="mt-8 h-4 rounded-full bg-haze" />
              <div className="mt-8 space-y-3">
                <div className="h-14 w-2/3 rounded-xl bg-haze" />
                <div className="h-14 w-1/2 rounded-xl bg-haze" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
