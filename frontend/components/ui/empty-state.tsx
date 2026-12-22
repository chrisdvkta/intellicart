import type { ReactNode } from "react";

/** A blank screen that says what to do next. */
export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-panel border border-dashed border-mist bg-paper px-6 py-16 text-center">
      <p className="type-heading text-2xl">{title}</p>
      {children && <p className="mt-3 max-w-md text-slate">{children}</p>}
      {action && <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
