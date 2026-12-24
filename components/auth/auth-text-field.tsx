"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

type AuthTextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className"
> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Optional element rendered on the right of the label row
   *  (e.g. "Forgot your password?" above the password field). */
  labelAction?: ReactNode;
};

/**
 * Square auth input (md.md §6/§15): borderless shared field fill
 * (`bg-field`: light grey in light / deep grey in dark, same token as
 * the checkbox and social buttons), blue focus ring, labels always
 * programmatically associated, errors via aria-describedby. Labels use
 * Archivo Narrow uppercase with tight label-to-input spacing (4px).
 * Password fields get a show/hide toggle
 * with an aria-label.
 */
export function AuthTextField({
  id,
  label,
  error,
  hint,
  labelAction,
  type = "text",
  ...props
}: AuthTextFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className="font-label text-[12px] font-medium uppercase tracking-[0.14em] text-black/60 dark:text-white/60"
        >
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
          className="h-11 w-full border border-transparent bg-field px-3 text-base text-black placeholder:text-black/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:text-white dark:placeholder:text-white/40"
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute top-1/2 right-1 grid h-9 w-9 -translate-y-1/2 place-items-center text-black/60 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:text-white/60 dark:hover:text-white"
          >
            {visible ? (
              <EyeOff strokeWidth={1.25} className="h-4 w-4" />
            ) : (
              <Eye strokeWidth={1.25} className="h-4 w-4" />
            )}
          </button>
        ) : null}
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          className="text-xs text-black/85 dark:text-white/85"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-black/45 dark:text-white/45">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
