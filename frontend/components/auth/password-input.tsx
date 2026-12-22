"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/field";

/** Password field with a show/hide toggle, so people can check what they typed. */
export default function PasswordInput(props: Omit<ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-20" />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-pressed={visible}
        aria-controls={props.id}
        className="absolute inset-y-1 right-1 rounded-full px-4 text-sm font-semibold text-slate transition-colors hover:bg-haze hover:text-graphite"
      >
        {visible ? "Hide" : "Show"}
        <span className="sr-only"> password</span>
      </button>
    </div>
  );
}
