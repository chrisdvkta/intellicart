import type { ReactNode } from "react";

type Tone = "info" | "warning" | "error" | "success";

const tones: Record<Tone, string> = {
  info: "border-mist bg-paper text-graphite",
  warning: "border-warning/25 bg-[#fff7e8] text-warning",
  error: "border-danger/25 bg-[#fdf0f2] text-danger",
  success: "border-success/25 bg-[#eefaf3] text-success",
};

/** Inline message about the state of the page. Errors get role="alert". */
export function Notice({ tone = "info", title, children, action }: { tone?: Tone; title?: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex flex-col gap-3 rounded-card border px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${tones[tone]}`}
    >
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-sm opacity-90">{children}</div>}
      </div>
      {action}
    </div>
  );
}
