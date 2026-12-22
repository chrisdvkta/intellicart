import type { ComponentProps, ReactNode } from "react";

export const controlClasses =
  "w-full rounded-2xl border border-mist bg-paper px-4 text-graphite placeholder:text-slate/70 transition-colors outline-none hover:border-slate/50 focus:border-ultramarine focus:ring-4 focus:ring-ultramarine/12 disabled:bg-haze";

type FieldProps = { label: string; htmlFor: string; hint?: ReactNode; children: ReactNode; className?: string };

/** A label, its control, and an optional hint underneath. */
export function Field({ label, htmlFor, hint, children, className = "" }: FieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-graphite">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-slate">{hint}</p>}
    </div>
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${controlClasses} h-12 ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${controlClasses} min-h-28 py-3 ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${controlClasses} h-12 appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10 [background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%2323252d' stroke-width='1.6'/%3E%3C/svg%3E")] ${className}`} {...props} />;
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
      <input type="checkbox" className="size-5 rounded-md accent-ultramarine" {...props} />
      {label}
    </label>
  );
}
