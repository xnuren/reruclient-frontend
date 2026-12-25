"use client";

import { formatInt, formatMoney } from "@/components/dashboard/dashboard-data";
import Image from "next/image";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import { Fragment, useEffect, useState, type FormEvent } from "react";

// Basic text is Inter; small labels are Archivo Narrow uppercase.
const textClass = "font-[family-name:var(--font-inter)]";
const labelClass =
  "font-[family-name:var(--font-archivo-narrow)] text-[11px] tracking-[0.16em] uppercase text-foreground";
// Larger label, full-strength foreground (black in light, white in dark).
const labelStrongClass =
  "font-[family-name:var(--font-archivo-narrow)] text-sm leading-5 tracking-[0.16em] uppercase text-foreground";
// Flat blocks, no borders: --card is #F4F4F5 in light; blocks are #0D0F14 in dark.
const cardClass = "bg-card dark:bg-[#0D0F14]";
// Same dotted rule as the dashboard grid lines (dashboard-page DOTTED_H).
const DOTTED_H = {
  backgroundImage:
    "repeating-linear-gradient(to right, var(--dot-line) 0px, var(--dot-line) 2px, transparent 2px, transparent 8px)",
} as const;

const PLAN_TYPE = "Pay as You Go";

const USAGE_LIMITS = [
  { label: "Email Validation", used: 7420, limit: 10000 },
  { label: "Spam Tests", used: 17, limit: 25 },
  { label: "Mailbox Warmup", used: 2, limit: 3 },
] as const;

const INVOICES = [
  { id: "INV-1042", date: "Dec 1, 2026", amount: 842.1, status: "Paid" },
  { id: "INV-1031", date: "Nov 1, 2026", amount: 790.44, status: "Paid" },
  { id: "INV-1020", date: "Oct 1, 2026", amount: 585.25, status: "Paid" },
] as const;

const SUPPORTED_METHODS = [
  { label: "Visa", src: "/dashboard/payments/visa.svg", width: 43, height: 14 },
  { label: "Mastercard", src: "/dashboard/payments/mastercard.svg", width: 23, height: 14 },
  { label: "Amex", src: "/dashboard/payments/americanexpress.svg", width: 14, height: 14 },
  { label: "Discover", src: "/dashboard/payments/discover.svg", width: 42, height: 14 },
  { label: "Crypto", src: "/dashboard/payments/crypto.svg", width: 14, height: 14 },
  { label: "Paypal", src: "/dashboard/payments/paypal.svg", width: 14, height: 14 },
] as const;

const SAVED_METHODS = [
  { label: "Visa", detail: "•••• 4242", src: "/dashboard/payments/visa.svg", width: 62, height: 20 },
  {
    label: "PayPal",
    detail: "dash-redesign2@example.com",
    src: "/dashboard/payments/paypal.svg",
    width: 24,
    height: 24,
  },
] as const;

export function BillingSection() {
  const [credits, setCredits] = useState(0);
  const [topUp, setTopUp] = useState("25");
  const [toppingUp, setToppingUp] = useState(false);
  const [autoBilling, setAutoBilling] = useState(false);
  const [autoFillBelow, setAutoFillBelow] = useState("10");
  const [autoFillAmount, setAutoFillAmount] = useState("25");
  const [autoBillingOpen, setAutoBillingOpen] = useState(false);
  const [draftEnabled, setDraftEnabled] = useState(false);
  const [draftBelow, setDraftBelow] = useState("10");
  const [draftAmount, setDraftAmount] = useState("25");
  const [autoFillMethod, setAutoFillMethod] = useState<string>("Visa");
  const [draftMethod, setDraftMethod] = useState<string>("Visa");

  const topUpAmount = Number(topUp);
  const canTopUp = Number.isFinite(topUpAmount) && topUpAmount > 0 && !toppingUp;
  const autoFillMethodDetail =
    SAVED_METHODS.find((method) => method.label === autoFillMethod)?.detail ?? autoFillMethod;

  const handleTopUp = (event: FormEvent) => {
    event.preventDefault();
    if (!canTopUp) return;
    setToppingUp(true);
    window.setTimeout(() => {
      setCredits((current) => current + topUpAmount);
      setToppingUp(false);
    }, 800);
  };

  const openAutoBilling = () => {
    setDraftEnabled(autoBilling);
    setDraftBelow(autoFillBelow);
    setDraftAmount(autoFillAmount);
    setDraftMethod(autoFillMethod);
    setAutoBillingOpen(true);
  };

  const saveAutoBilling = () => {
    setAutoBilling(draftEnabled);
    setAutoFillBelow(draftBelow);
    setAutoFillAmount(draftAmount);
    setAutoFillMethod(draftMethod);
    setAutoBillingOpen(false);
  };

  useEffect(() => {
    if (!autoBillingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAutoBillingOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [autoBillingOpen]);

  return (
    <div className="space-y-4">
      <h2
        className={`min-w-0 max-w-full break-words ${textClass} text-5xl font-medium tracking-tight text-foreground`}
      >
        Billing
      </h2>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {/* Left half: plan, then available credits / top up. */}
        <div className="flex min-w-0 flex-col gap-3">
          <section className={`${cardClass} p-5 sm:p-6`}>
            <p className={labelStrongClass}>Plan Type</p>
            <p
              className={`mt-3 ${textClass} text-3xl font-medium tracking-tight text-foreground sm:text-4xl`}
            >
              {PLAN_TYPE}
            </p>
          </section>

          <section className={`${cardClass} flex-1 p-5 sm:p-6`}>
            <p className={labelStrongClass}>Available Credits</p>
            <p
              className={`mt-3 ${textClass} text-4xl leading-none font-medium tracking-tight text-foreground sm:text-5xl`}
            >
              {formatMoney(credits)}
            </p>
            <form onSubmit={handleTopUp} className="mt-6 flex flex-wrap items-center gap-3">
              <label className="relative block w-28 shrink-0" htmlFor="top-up-amount">
                <span className="sr-only">Top up amount</span>
                <span
                  aria-hidden
                  className={`pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 ${textClass} text-base text-foreground/55`}
                >
                  USD
                </span>
                <input
                  id="top-up-amount"
                  inputMode="decimal"
                  value={topUp}
                  onChange={(event) => setTopUp(event.target.value)}
                  className={`h-9 w-28 bg-foreground/[0.14] py-1.5 pr-3 pl-12 ${textClass} text-base text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none`}
                />
              </label>
              <button
                type="submit"
                disabled={!canTopUp}
                className={`inline-flex h-9 items-center justify-center gap-2 bg-foreground/[0.14] px-5 py-1.5 ${textClass} text-sm font-medium text-foreground/70 transition-colors hover:bg-foreground/[0.22] hover:text-foreground focus-visible:bg-foreground/[0.22] focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none active:bg-foreground/[0.26] disabled:bg-foreground/[0.14] disabled:text-foreground/40`}
              >
                {toppingUp ? (
                  <>
                    <span
                      aria-hidden
                      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground"
                    />
                    Topping up…
                  </>
                ) : (
                  "Top Up Credits"
                )}
              </button>
              <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="sr-only">Supported payment methods</span>
                {SUPPORTED_METHODS.map((method) => (
                  <Image
                    key={method.label}
                    src={method.src}
                    alt={method.label}
                    width={method.width}
                    height={method.height}
                    unoptimized
                    className="shrink-0 bg-transparent"
                  />
                ))}
              </div>
            </form>
            <div className="mt-6">
              <p className={labelStrongClass}>Added Payment Methods</p>
              <ul className="mt-3 space-y-3">
                {SAVED_METHODS.map((method, index) => (
                  <Fragment key={method.label}>
                    <li className="flex min-w-0 items-center gap-3">
                      <p className={`min-w-0 flex-1 truncate ${textClass} text-sm text-foreground`}>
                        <span className="font-medium">{method.label}</span>{" "}
                        <span className="text-foreground/55">{method.detail}</span>
                      </p>
                      <Image
                        src={method.src}
                        alt={method.label}
                        width={method.width}
                        height={method.height}
                        unoptimized
                        className="shrink-0 bg-transparent"
                      />
                    </li>
                    {index < SAVED_METHODS.length - 1 ? (
                      <li aria-hidden className="h-px" style={DOTTED_H} />
                    ) : null}
                  </Fragment>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={openAutoBilling}
                className={`flex items-center gap-3 ${textClass} text-left text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none`}
              >
                <span
                  aria-hidden
                  className="flex h-5 w-5 shrink-0 items-center justify-center bg-foreground/[0.14] text-foreground"
                >
                  {autoBilling ? (
                    <svg
                      aria-hidden
                      viewBox="0 0 20 20"
                      className="h-3.5 w-3.5 animate-[auto-billing-check-in_0.2s_ease-out_both]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 10.5l4 4L16 6" />
                    </svg>
                  ) : null}
                </span>
                Enable Auto Billing
              </button>
              {autoBilling ? (
                <p className={`mt-2 pl-8 ${textClass} text-sm text-foreground/55`}>
                  Refills ${autoFillAmount} when balance is below ${autoFillBelow} using {autoFillMethod} {autoFillMethodDetail}
                </p>
              ) : null}
            </div>
          </section>
        </div>

        {/* Right half: usage limit in a single box, then previous invoices. */}
        <div className="flex min-w-0 flex-col gap-3">
          <section
            aria-label="Usage Limit"
            className={`${cardClass} flex flex-col p-5 sm:p-6 lg:min-h-52`}
          >
            <p className={`${textClass} text-base font-medium text-foreground`}>Usage Limit</p>
            <div className="mt-5 grid flex-1 grid-cols-3 gap-4 sm:gap-5">
              {USAGE_LIMITS.map((item) => {
                const percent = Math.round((item.used / item.limit) * 100);
                return (
                  <div key={item.label} className="flex min-w-0 gap-3">
                    <div
                      aria-hidden
                      className="relative w-1 shrink-0 self-stretch bg-brand/20"
                    >
                      <div
                        className="absolute bottom-0 left-0 w-full bg-brand"
                        style={{ height: `${percent}%` }}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className={`${labelStrongClass} min-h-10`}>{item.label}</p>
                      <p className={`mt-3 ${textClass} leading-none text-foreground`}>
                        <span className="text-2xl font-medium tracking-tight sm:text-3xl">
                          {formatInt(item.used)}
                        </span>{" "}
                        <span className="text-sm text-foreground/45">
                          / {formatInt(item.limit)}
                        </span>
                      </p>
                      <p
                        className={`mt-auto pt-5 ${textClass} text-xs whitespace-nowrap text-foreground/55 sm:text-base`}
                      >
                        {formatInt(item.limit - item.used)} remaining
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className={`${cardClass} flex-1 p-5 sm:p-6`}>
            <h3 className={`${textClass} text-2xl font-medium tracking-tight text-foreground`}>
              Previous Invoices
            </h3>
            <ul className="mt-5 space-y-4">
              {INVOICES.map((invoice) => (
                <li key={invoice.id}>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className={`truncate ${textClass} text-sm font-medium text-foreground`}>
                        {invoice.id}
                      </p>
                      <p className={`${labelClass} mt-0.5`}>{invoice.date}</p>
                    </div>
                    <span className={`${textClass} text-sm font-medium text-foreground`}>
                      {formatMoney(invoice.amount)}
                    </span>
                    <span className={`${labelClass} w-16 text-right`}>
                      {invoice.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {autoBillingOpen ? (
        <div
          className="fixed inset-0 z-50 flex animate-[auto-billing-overlay-in_0.25s_ease-out] items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setAutoBillingOpen(false);
          }}
        >
          <LiquidGlass
            role="dialog"
            aria-modal="true"
            aria-label="Auto Billing"
            radius={24}
            scale={120}
            aberration={20}
            bevelDepth={60}
            frost={6}
            tint={0.34}
            style={{ backgroundColor: "rgba(0, 0, 0, 0.34)" }}
            className="w-full max-w-3xl animate-[auto-billing-in_0.32s_ease-out_both] text-white"
            contentClassName={`p-6 sm:p-8 ${textClass}`}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-2xl font-medium tracking-tight">Auto Billing</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setAutoBillingOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center text-white transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 20 20"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                >
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>
            <p className="mt-2 max-w-xl text-left text-sm leading-relaxed text-white/80">
              When your balance falls below the minimum, we will automatically
              charge your saved payment method to refill your credits.
            </p>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="space-y-5">

              <div>
                <label htmlFor="auto-fill-below" className="text-sm font-medium">
                  Minimum balance
                </label>
                <p className="mt-1 text-xs text-white/70">
                  Auto-fill when your balance goes below this amount.
                </p>
                <div className="relative mt-2">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-white/70"
                  >
                    USD
                  </span>
                  <input
                    id="auto-fill-below"
                    inputMode="decimal"
                    value={draftBelow}
                    onChange={(event) => setDraftBelow(event.target.value)}
                    className="h-11 w-full bg-white/15 py-1.5 pr-3 pl-12 text-base text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="auto-fill-amount" className="text-sm font-medium">
                  Refill amount
                </label>
                <p className="mt-1 text-xs text-white/70">
                  Credits added each time auto-fill runs.
                </p>
                <div className="relative mt-2">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-white/70"
                  >
                    USD
                  </span>
                  <input
                    id="auto-fill-amount"
                    inputMode="decimal"
                    value={draftAmount}
                    onChange={(event) => setDraftAmount(event.target.value)}
                    className="h-11 w-full bg-white/15 py-1.5 pr-3 pl-12 text-base text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                  />
                </div>
              </div>
              </div>
              <div className="space-y-5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftEnabled}
                  onClick={() => setDraftEnabled((current) => !current)}
                  className="flex w-full items-center justify-between gap-4 text-left focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <span className="text-base font-medium">Enable Auto Billing</span>
                  <span
                    aria-hidden
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
                      draftEnabled ? "bg-white" : "bg-white/40"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                        draftEnabled ? "translate-x-5 bg-[#0052FF]" : "bg-white"
                      }`}
                    />
                  </span>
                </button>
                <div>
                  <p className="text-sm font-medium">Payment method</p>
                  <p className="mt-1 text-xs text-white/70">
                    Charged when auto-fill runs.
                  </p>
                  <div
                    className="mt-3 space-y-2"
                    role="radiogroup"
                    aria-label="Payment method"
                  >
                    {SAVED_METHODS.map((method) => {
                      const selected = method.label === draftMethod;
                      return (
                        <button
                          key={method.label}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setDraftMethod(method.label)}
                          className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none ${
                            selected
                              ? "bg-white text-[#0052FF]"
                              : "bg-white/15 text-white hover:bg-white/25"
                          }`}
                        >
                          <span className="min-w-0 truncate text-sm">
                            <span className="font-medium">{method.label}</span>{" "}
                            <span
                              className={
                                selected ? "text-[#0052FF]/70" : "text-white/70"
                              }
                            >
                              {method.detail}
                            </span>
                          </span>
                          <span
                            aria-hidden
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                              selected ? "border-[#0052FF]" : "border-white/70"
                            }`}
                          >
                            {selected ? (
                              <span className="h-2 w-2 rounded-full bg-[#0052FF]" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setAutoBillingOpen(false)}
                className="inline-flex h-11 items-center justify-center bg-white/15 px-5 text-sm font-medium transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveAutoBilling}
                className="inline-flex h-11 items-center justify-center bg-white px-5 text-sm font-medium text-[#0052FF] transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                Save
              </button>
            </div>
          </LiquidGlass>
        </div>
      ) : null}
    </div>
  );
}
