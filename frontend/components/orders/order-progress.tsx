import { titleCase } from "@/lib/format";
import { ORDER_FLOW, type OrderStatus } from "@/lib/types";

/** Five-step delivery progress; cancelled orders get a terminal state instead. */
export default function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="flex items-center gap-3 rounded-card border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="10" cy="10" r="7.5" />
          <path d="M7 7l6 6M13 7l-6 6" strokeLinecap="round" />
        </svg>
        <span>
          <span className="font-semibold">Cancelled.</span> This order won&apos;t ship, and any stock it held is back on the shelf.
        </span>
      </p>
    );
  }

  const current = ORDER_FLOW.indexOf(status);
  // The track runs between the first and last dot centres (10% to 90% of the width).
  const fill = `${(current / (ORDER_FLOW.length - 1)) * 80}%`;

  return (
    <div className="relative">
      <div aria-hidden className="absolute inset-x-[10%] top-[7px] h-[3px] rounded-full bg-haze" />
      <div
        aria-hidden
        className="absolute left-[10%] top-[7px] h-[3px] rounded-full bg-ultramarine"
        style={{ width: fill }}
      />
      <ol aria-label="Delivery progress" className="relative grid grid-cols-5">
        {ORDER_FLOW.map((step, index) => {
          const done = index < current;
          const isCurrent = index === current;
          return (
            <li
              key={step}
              aria-current={isCurrent ? "step" : undefined}
              className="flex flex-col items-center gap-2.5 text-center"
            >
              <span
                aria-hidden
                className={`grid size-[17px] place-items-center rounded-full ${
                  done
                    ? "bg-ultramarine text-white"
                    : isCurrent
                      ? "bg-ultramarine ring-[5px] ring-ultramarine/15"
                      : "border-2 border-mist bg-paper"
                }`}
              >
                {done && (
                  <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2.5 6.2l2.3 2.3 4.7-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span
                className={`type-compact text-xs sm:text-sm ${
                  isCurrent ? "font-bold text-graphite" : done ? "text-graphite" : "text-slate"
                }`}
              >
                {titleCase(step)}
                <span className="sr-only">{done ? " (done)" : isCurrent ? " (current)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
