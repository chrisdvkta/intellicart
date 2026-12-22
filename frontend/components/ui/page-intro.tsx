import type { ReactNode } from "react";

/** Page title block: an expanded display headline with an optional line of context. */
export function PageIntro({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 border-b border-mist pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h1 className="type-display text-[clamp(2.4rem,6vw,4.5rem)]">{title}</h1>
        {children && <p className="mt-4 text-lg text-slate">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

/** Standard page width and vertical rhythm. */
export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14 ${className}`}>{children}</div>;
}
