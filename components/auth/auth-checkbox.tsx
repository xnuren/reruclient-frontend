"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";

type AuthCheckboxProps = {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
};

/**
 * Square checkbox (md.md §6 sharp corners): borderless deep-grey fill
 * matching the text inputs, blue focus ring on the box.
 */
export function AuthCheckbox({
  id,
  checked,
  onCheckedChange,
  children,
}: AuthCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3 text-base text-black/60 dark:text-white/60"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="mt-1 grid h-4 w-4 shrink-0 place-items-center bg-field text-black peer-focus-visible:ring-2 peer-focus-visible:ring-brand dark:text-white"
      >
        {checked ? <Check strokeWidth={1.5} className="h-3 w-3" /> : null}
      </span>
      <span>{children}</span>
    </label>
  );
}
