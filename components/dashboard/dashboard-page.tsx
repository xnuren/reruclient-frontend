"use client";

import { AnimatedStat } from "@/components/dashboard/animated-stat";
import { DashboardChart } from "@/components/dashboard/dashboard-chart";
import {
  ChevronIcon,
  ClaudeIcon,
  CodexIcon,
  CursorIcon,
  InboxIcon,
  ReplyIcon,
  SentIcon,
} from "@/components/dashboard/dashboard-icons";
import {
  LATEST_ACTIVITIES,
  MAILBOXES,
  RANGES,
  RECENT_SPAM_RUNS,
  RECENT_VALIDATIONS,
  SPAM_CHARGE_PER_TEST,
  VALIDATION_CHARGE_PER_EMAIL,
  WARMUP_CHARGE_PER_EMAIL,
  chartPoints,
  formatInt,
  formatMoney,
  formatPercent,
  overviewStats,
  spamStats,
  validationStats,
  warmupStats,
  type DashboardView,
  type Mailbox,
  type RangeKey,
} from "@/components/dashboard/dashboard-data";
import { BillingSection } from "@/components/dashboard/billing-section";
import { ProfileIdenticon } from "@/components/dashboard/profile-identicon";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";

type Panel =
  | "billing"
  | "account"
  | "onboard"
  | "usage"
  | "api"
  | "settings"
  | "logs"
  | null;

const VIEW_META: Record<DashboardView, { label: string }> = {
  overview: { label: "Overview" },
  validation: { label: "Email Validation" },
  warmup: { label: "Mailbox Warmup" },
  spam: { label: "Spam Tests" },
};

const SELECTOR_VIEWS: Array<Exclude<DashboardView, "overview">> = [
  "warmup",
  "spam",
  "validation",
];
const SELECTOR_LABELS: Record<Exclude<DashboardView, "overview">, string> = {
  warmup: "Email Warmup",
  spam: "Spam Tests",
  validation: "Email Validations",
};

const DOTTED_V = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, var(--dot-line) 0px, var(--dot-line) 2px, transparent 2px, transparent 8px)",
} as const;
const DOTTED_H = {
  backgroundImage:
    "repeating-linear-gradient(to right, var(--dot-line) 0px, var(--dot-line) 2px, transparent 2px, transparent 8px)",
} as const;

function DottedGridFrame({ split = false }: { split?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20">
      <span className="absolute inset-x-0 top-0 h-px" style={DOTTED_H} />
      <span className="absolute inset-x-0 bottom-0 h-px" style={DOTTED_H} />
      <span className="absolute inset-y-0 left-0 w-px" style={DOTTED_V} />
      <span className="absolute inset-y-0 right-0 w-px" style={DOTTED_V} />
      {split ? (
        <span
          className="absolute inset-y-0 hidden w-px xl:block"
          style={{ ...DOTTED_V, left: "28.5%" }}
        />
      ) : null}
    </div>
  );
}

function DottedBracketBlock({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative min-w-0 ${className}`}>
      <div className="relative z-10 flex h-full min-h-0 min-w-0 flex-col px-5 py-4">
        {children}
      </div>
    </div>
  );
}

function DottedRule({
  bleed = false,
  className = "",
}: {
  bleed?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`${bleed ? "-mx-5" : ""} block h-px ${className}`}
      style={DOTTED_H}
    />
  );
}

const labelClass =
  "font-[family-name:var(--font-archivo-narrow)] text-[11px] tracking-[0.16em] uppercase";
const numberClass =
  "font-[family-name:var(--font-overused-grotesk)] font-normal tracking-tight";
const navBlockClass =
  "font-[family-name:var(--font-archivo-narrow)] text-[13px] tracking-[0.14em] uppercase";

let cachedClientNow = 0;

function subscribeClock(onStoreChange: () => void) {
  const tick = () => {
    cachedClientNow = Date.now();
    onStoreChange();
  };
  const id = window.setInterval(tick, 60_000);
  return () => window.clearInterval(id);
}

function getClientNow() {
  if (cachedClientNow === 0) cachedClientNow = Date.now();
  return cachedClientNow;
}

function getServerNow() {
  return 0;
}

function MetricBlock({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-transparent p-0">
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 font-[family-name:var(--font-archivo-narrow)] text-[13px] tracking-[0.16em] text-foreground uppercase">
          {label}
        </p>
        {sub ? (
          <p className="shrink-0 text-right font-[family-name:var(--font-overused-grotesk)] text-base font-normal tracking-tight text-foreground/70">
            <AnimatedStat value={sub} />
          </p>
        ) : null}
      </div>
      <p className={`mt-2.5 truncate ${numberClass} text-[2.25rem] leading-none`}>
        <AnimatedStat value={value} />
      </p>
    </div>
  );
}

function SlidingSelector({
  value,
  onChange,
  wrapRef,
}: {
  value: DashboardView;
  onChange: (view: Exclude<DashboardView, "overview">) => void;
  wrapRef: RefObject<HTMLDivElement | null>;
}) {
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const measure = () => {
      const btn = value === "overview" ? null : btnRefs.current[value];
      if (!wrap || !btn) {
        setPill({ left: 0, width: 0 });
        return;
      }
      setPill({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    measure();
    if (!wrap) return;
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [value, wrapRef]);

  return (
    <div
      ref={wrapRef}
      className="relative flex max-w-full flex-nowrap gap-[3px] overflow-x-auto bg-transparent p-0"
      role="tablist"
      aria-label="Product"
    >
      <motion.span
        aria-hidden
        className="absolute bottom-0 h-px bg-transparent"
        style={DOTTED_H}
        animate={{ left: pill.left, width: pill.width, opacity: pill.width ? 1 : 0 }}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
      />
      {SELECTOR_VIEWS.map((key) => {
        const active = key === value;
        return (
          <button
            key={key}
            ref={(node) => {
              btnRefs.current[key] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={`${navBlockClass} relative z-10 inline-flex shrink-0 items-center whitespace-nowrap bg-transparent px-2.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              active ? "text-foreground" : "text-foreground/70 hover:text-foreground"
            }`}
          >
            {SELECTOR_LABELS[key]}
          </button>
        );
      })}
    </div>
  );
}

function PanelShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
      <div
        role="dialog"
        aria-labelledby="dash-panel-title"
        className="relative w-full max-w-md bg-background p-6 text-foreground dark:bg-card"
      >
        <DottedGridFrame />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <h2 id="dash-panel-title" className="font-[family-name:var(--font-inter)] text-xl font-normal tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="font-[family-name:var(--font-manrope)] text-sm text-foreground/45 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Close
          </button>
        </div>
        <div className="relative z-10 mt-5">{children}</div>
      </div>
    </div>
  );
}

function SidebarLink({
  label,
  active = false,
  nested = false,
  expanded,
  controls,
  onClick,
}: {
  label: string;
  active?: boolean;
  nested?: boolean;
  expanded?: boolean;
  controls?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      aria-expanded={expanded}
      aria-controls={controls}
      className={`flex w-full items-center justify-between gap-2 bg-transparent py-2 text-left font-[family-name:var(--font-archivo-narrow)] text-[15px] tracking-[0.14em] uppercase transition-colors hover:bg-foreground/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        nested ? "pr-5 pl-8" : "px-5"
      } ${
        active
          ? "font-medium text-foreground"
          : "text-foreground/55 hover:text-foreground"
      }`}
    >
      <span>{label}</span>
      {expanded !== undefined ? (
        <ChevronIcon
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      ) : null}
    </button>
  );
}

export function DashboardPage({
  email,
  isNewUser: _isNewUser,
  onLogout,
  initialView = "overview",
}: {
  email: string;
  isNewUser: boolean;
  onLogout: () => Promise<void>;
  initialView?: DashboardView;
}) {
  const [view, setView] = useState<DashboardView>(initialView);
  const [metricsOpen, setMetricsOpen] = useState(false);
  const [range, setRange] = useState<RangeKey>("30d");
  const [mailboxId, setMailboxId] = useState(MAILBOXES[0]?.id ?? "");
  const [panel, setPanel] = useState<Panel>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const nowMs = useSyncExternalStore(subscribeClock, getClientNow, getServerNow);
  const selectorRef = useRef<HTMLDivElement>(null);
  const [onboardWidth, setOnboardWidth] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const metricsMenuOpen = metricsOpen || view !== "overview";

  const mailbox: Mailbox =
    MAILBOXES.find((m) => m.id === mailboxId) ?? (MAILBOXES[0] as Mailbox);

  const vStats = useMemo(() => validationStats(range), [range]);
  const sStats = useMemo(() => spamStats(range), [range]);
  const wStats = useMemo(() => warmupStats(mailbox, range), [mailbox, range]);
  const oStats = useMemo(() => overviewStats(range), [range]);

  const chartTabs = RANGES.map((r) => ({
    label: r.short,
    active: r.key === range,
    onSelect: () => setRange(r.key),
  }));

  useLayoutEffect(() => {
    const wrap = selectorRef.current;
    if (!wrap) return;
    const measure = () => {
      const tabs = wrap.querySelectorAll<HTMLElement>('[role="tab"]');
      const last = tabs[tabs.length - 1];
      if (!last) return;
      setOnboardWidth(last.offsetLeft + last.offsetWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    await onLogout();
  }

  const pointsCount = 24;

  const board = (() => {
    if (view === "overview") {
      return {
        kicker: "Emails validated",
        value: formatInt(oStats.validated),
        delta: oStats.delta,
        blocks: [
          { label: "Emails validated", value: formatInt(oStats.validated) },
          { label: "Emails sent", value: formatInt(oStats.sent) },
          { label: "Spam tests ran", value: formatInt(oStats.spamRan) },
          { label: "Total charged", value: formatMoney(oStats.charged) },
        ],
        chartTitle: "Validations",
        chartValue: formatInt(oStats.validated),
        chartDelta: `${oStats.delta.toFixed(1)}%`,
        points: chartPoints(
          `overview-${range}`,
          range,
          Math.max(1, oStats.validated / pointsCount),
          "hump",
          undefined,
          nowMs,
        ),
        formatValue: (v: number) => formatInt(v),
      };
    }
    if (view === "validation") {
      return {
        kicker: "Total emails validated",
        value: formatInt(vStats.total),
        delta: vStats.delta,
        blocks: [
          { label: "Valid emails", value: formatInt(vStats.valid), sub: `${formatPercent((vStats.valid / vStats.total) * 100)} of total` },
          { label: "Invalid emails", value: formatInt(vStats.invalid), sub: `${formatPercent((vStats.invalid / vStats.total) * 100)} of total` },
          { label: "Disposable emails", value: formatInt(vStats.disposable), sub: `${formatPercent((vStats.disposable / vStats.total) * 100)} of total` },
          { label: "Total charged", value: formatMoney(vStats.charged), sub: `$${VALIDATION_CHARGE_PER_EMAIL.toFixed(3)} / email` },
        ],
        chartTitle: "Validation progress",
        chartValue: formatInt(vStats.total),
        chartDelta: `${vStats.delta.toFixed(1)}%`,
        points: chartPoints(`validation-${range}`, range, vStats.total / pointsCount, "hump", undefined, nowMs),
        formatValue: (v: number) => formatInt(v),
      };
    }
    if (view === "spam") {
      return {
        kicker: "Spam tests ran",
        value: formatInt(sStats.ran),
        delta: sStats.delta,
        blocks: [
          { label: "Spam tests ran", value: formatInt(sStats.ran), sub: `${formatInt(sStats.totalSeeds)} seeds` },
          { label: "Inbox ratio", value: formatPercent(sStats.inboxRatio), sub: `${formatInt(sStats.inbox)} / ${formatInt(sStats.totalSeeds)}` },
          { label: "Pending run tests", value: formatInt(sStats.pending) },
          { label: "Total charged", value: formatMoney(sStats.charged), sub: `$${SPAM_CHARGE_PER_TEST.toFixed(2)} / test` },
        ],
        chartTitle: "Inbox placement",
        chartValue: formatPercent(sStats.inboxRatio),
        chartDelta: `${sStats.delta.toFixed(1)}%`,
        points: chartPoints(`spam-${range}`, range, sStats.inboxRatio, "flat", 0.04, nowMs),
        formatValue: (v: number) => `${Math.round(v)}%`,
      };
    }
    return {
      kicker: "Emails sent",
      value: formatInt(wStats.sent),
      delta: wStats.delta,
      blocks: [
        { label: "Spam", value: formatInt(wStats.spam), sub: `${mailbox.split.spam}% of sent` },
        { label: "Promotions", value: formatInt(wStats.promo), sub: `${mailbox.split.promo}% of sent` },
        { label: "Inbox", value: formatInt(wStats.inbox), sub: `${mailbox.split.inbox}% of sent` },
        { label: "Total charged", value: formatMoney(wStats.charged), sub: `$${WARMUP_CHARGE_PER_EMAIL.toFixed(3)} / email` },
      ],
      chartTitle: "Warmup volume",
      chartValue: formatInt(wStats.sent),
      chartDelta: `${wStats.delta.toFixed(1)}%`,
      points: chartPoints(`warmup-${mailbox.id}-${range}`, range, Math.max(1, wStats.sent / pointsCount), "trend", undefined, nowMs),
      formatValue: (v: number) => formatInt(v),
    };
  })();

  return (
    <div className="relative flex min-h-svh w-full flex-col bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(var(--dot-line) 1px, transparent 1px)",
          backgroundSize: "8px 8px",
          maskImage: "radial-gradient(ellipse 90% 50% at 50% 0%, black 0%, transparent 60%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 50% at 50% 0%, black 0%, transparent 60%)",
        }}
      />

      <header
        data-site-header
        className="sticky top-0 z-40 w-full bg-brand text-white"
      >
        <div className="relative z-40 mx-auto flex h-[2.2rem] w-full max-w-[1660px] items-center px-5 sm:px-8 md:px-10">
          <span
            data-site-logo
            className="shrink-0 font-[family-name:var(--font-heming)] text-sm font-medium tracking-tight text-white"
          >
            reru
          </span>
        </div>
      </header>

      <div className="relative flex flex-1">
        <aside className="relative sticky top-[2.2rem] hidden h-[calc(100svh-2.2rem)] w-[232px] shrink-0 flex-col bg-background px-5 py-5 text-foreground lg:flex">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-px"
            style={DOTTED_V}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-px"
            style={DOTTED_V}
          />
          <div className="flex flex-col gap-2.5">
            <ProfileIdenticon email={email} size={28} />
            <div className="w-full min-w-0">
              <p className="w-full break-words font-[family-name:var(--font-manrope)] text-sm font-medium text-foreground">
                {email.replace("@", "@\u200b")}
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-manrope)] text-[12px] text-foreground/45">
                Plan: Pay as You Go
              </p>
            </div>
          </div>
          <DottedRule bleed className="mt-5" />
          <nav className="-mx-5 mt-4 flex w-[calc(100%+2.5rem)] flex-1 flex-col" aria-label="Dashboard">
            <SidebarLink
              label="Metrics"
              active={panel !== "billing" && view === "overview"}
              expanded={metricsMenuOpen}
              controls="metrics-menu"
              onClick={() => {
                setPanel(null);
                setView("overview");
                setMetricsOpen((open) => (view === "overview" ? !open : true));
              }}
            />
            <AnimatePresence initial={false}>
              {metricsMenuOpen ? (
                <motion.div
                  id="metrics-menu"
                  initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="overflow-hidden"
                >
                  {SELECTOR_VIEWS.map((key) => (
                    <SidebarLink
                      key={key}
                      label={VIEW_META[key].label}
                      active={view === key}
                      nested
                      onClick={() => {
                        setPanel(null);
                        setMetricsOpen(true);
                        setView(key);
                      }}
                    />
                  ))}
                </motion.div>
              ) : null}
            </AnimatePresence>
            <DottedRule className="my-3" />
            <SidebarLink
              label="Billing"
              active={panel === "billing"}
              onClick={() => setPanel("billing")}
            />
            <SidebarLink label="Usage" onClick={() => setPanel("usage")} />
            <SidebarLink label="API Keys" onClick={() => setPanel("api")} />
            <SidebarLink label="Settings" onClick={() => setPanel("settings")} />
            <SidebarLink label="Logs" onClick={() => setPanel("logs")} />
          </nav>
          <DottedRule bleed className="mb-3" />
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="-mx-5 w-[calc(100%+2.5rem)] bg-transparent px-5 py-2 text-left font-[family-name:var(--font-manrope)] text-sm text-foreground/55 transition-colors hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
          >
            {loggingOut ? "Logging out…" : "Log out"}
          </button>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1280px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <div className="mb-3 flex flex-col gap-2.5">
                <ProfileIdenticon email={email} size={28} />
                <div className="w-full min-w-0">
                  <p className="w-full break-words font-[family-name:var(--font-manrope)] text-sm font-medium text-foreground">
                    {email.replace("@", "@\u200b")}
                  </p>
                  <p className="mt-0.5 font-[family-name:var(--font-manrope)] text-[12px] text-foreground/45">
                    Plan: Pay as You Go
                  </p>
                </div>
              </div>
              <nav className="flex gap-1 overflow-x-auto" aria-label="Dashboard">
                <button
                  type="button"
                  onClick={() => {
                    setPanel(null);
                    setView("overview");
                  }}
                  aria-current={panel !== "billing" && view === "overview" ? "page" : undefined}
                  className={`inline-flex shrink-0 whitespace-nowrap bg-transparent px-3 py-2 font-[family-name:var(--font-manrope)] text-xs font-medium ${
                    panel !== "billing" && view === "overview" ? "text-foreground" : "text-foreground/45"
                  }`}
                >
                  Metrics
                </button>
                {SELECTOR_VIEWS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPanel(null);
                      setView(key);
                    }}
                    aria-current={panel !== "billing" && view === key ? "page" : undefined}
                    className={`inline-flex shrink-0 whitespace-nowrap bg-transparent px-3 py-2 font-[family-name:var(--font-manrope)] text-xs font-medium ${
                      panel !== "billing" && view === key ? "text-foreground" : "text-foreground/45"
                    }`}
                  >
                    {VIEW_META[key].label}
                  </button>
                ))}
                {(
                  [
                    ["billing", "Billing"],
                    ["usage", "Usage"],
                    ["api", "API Keys"],
                    ["settings", "Settings"],
                    ["logs", "Logs"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPanel(id)}
                    aria-current={panel === id ? "page" : undefined}
                    className={`inline-flex shrink-0 whitespace-nowrap bg-transparent px-3 py-2 font-[family-name:var(--font-manrope)] text-xs font-medium ${
                      panel === id ? "text-foreground" : "text-foreground/45"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </nav>
            </div>

            {panel === "billing" ? (
              <BillingSection />
            ) : (
            <>
            <div>
              <button
                type="button"
                onClick={() => setPanel("onboard")}
                style={onboardWidth ? { width: onboardWidth } : undefined}
                className="relative flex w-full max-w-full items-center justify-between gap-3 bg-brand/10 px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                  <span className="font-[family-name:var(--font-manrope)] text-sm font-medium text-foreground">
                    Onboard your agent
                  </span>
                  <span className="flex items-center gap-1.5" aria-hidden>
                    <ClaudeIcon className="h-4 w-4 text-[#D97757]" />
                    <CursorIcon className="h-4 w-4 text-foreground" />
                    <CodexIcon className="h-4 w-4 text-foreground" />
                  </span>
                </span>
                <span
                  aria-hidden
                  className="relative z-10 grid h-4 w-4 shrink-0 place-items-center text-brand"
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3">
                    <rect x="5.5" y="5.5" width="8" height="8" />
                    <path d="M10.5 5.5V2.5h-8v8h3" />
                  </svg>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <SlidingSelector
                value={view}
                onChange={(next) => {
                  setPanel(null);
                  setView(next);
                }}
                wrapRef={selectorRef}
              />
              {view === "warmup" ? (
                <div className="relative w-full max-w-sm xl:ml-auto">
                  <label htmlFor="mailbox-select" className="sr-only">
                    Mailbox
                  </label>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
                    style={DOTTED_H}
                  />
                  <select
                    id="mailbox-select"
                    value={mailboxId}
                    onChange={(e) => setMailboxId(e.target.value)}
                    className="w-full appearance-none bg-transparent py-1.5 pr-9 pl-3 font-[family-name:var(--font-inter)] text-sm font-medium text-foreground focus:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                  >
                    {MAILBOXES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.email}
                      </option>
                    ))}
                  </select>
                  <ChevronIcon className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-foreground/45" />
                </div>
              ) : null}
            </div>

            <section className="relative bg-transparent">
              <DottedGridFrame />
              <div className="relative">
                <span
                  aria-hidden
                  className="absolute inset-y-0 z-20 hidden w-px xl:block"
                  style={{ ...DOTTED_V, left: "28.5%" }}
                />
                <div className="relative grid grid-cols-[minmax(0,1fr)] items-stretch xl:grid-cols-[minmax(0,28.5fr)_minmax(0,71.5fr)]">
                  <DottedBracketBlock className="h-full">
                    <h2 className="min-w-0 max-w-full break-words font-[family-name:var(--font-inter)] text-5xl font-normal tracking-tight text-foreground">
                      {view === "overview" ? "Overview" : SELECTOR_LABELS[view]}
                    </h2>
                    <div className="mt-8 flex min-h-0 w-full flex-1 flex-col justify-between bg-transparent p-0">
                      {board.blocks.map((block, index) => (
                        <div key={block.label} className={index > 0 ? "pt-6" : ""}>
                          {index > 0 ? (
                            <DottedRule bleed className="mb-6" />
                          ) : null}
                          <MetricBlock
                            label={block.label}
                            value={block.value}
                            sub={block.sub}
                          />
                        </div>
                      ))}
                    </div>
                  </DottedBracketBlock>

                  <DottedBracketBlock className="relative min-w-0">
                    <span
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-px xl:hidden"
                      style={DOTTED_H}
                    />
                    <DashboardChart
                      title={board.chartTitle}
                      valueText={board.chartValue}
                      deltaText={board.chartDelta}
                      deltaPositive={board.delta >= 0}
                      points={board.points}
                      formatValue={board.formatValue}
                      tabs={chartTabs}
                    />
                  </DottedBracketBlock>
                </div>
              </div>

              <div className="relative">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 z-20 h-px"
                  style={DOTTED_H}
                />
                <DottedBracketBlock>
                  <h3 className="min-w-0 max-w-full break-words font-[family-name:var(--font-inter)] text-3xl font-normal tracking-tight text-foreground">
                    Recent Actions
                  </h3>
                  <DottedRule bleed className="mt-4 mb-1" />
                  {view === "overview" || view === "validation" ? (
                    <ul>
                      {RECENT_VALIDATIONS.map((row, index) => (
                        <li key={row.email} className={index > 0 ? "pt-3" : ""}>
                          {index > 0 ? (
                            <DottedRule bleed className="mb-3" />
                          ) : null}
                          <div className="flex items-center gap-3 py-1">
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-[family-name:var(--font-inter)] text-sm">{row.email}</p>
                              <p className={`${labelClass} text-foreground/40`}>{row.source}</p>
                            </div>
                            <span className={`${labelClass} text-foreground/70`}>
                              {row.result}
                            </span>
                            <span className={`${labelClass} w-16 text-right text-foreground/40`}>
                              {row.time}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : view === "spam" ? (
                    <ul>
                      {RECENT_SPAM_RUNS.map((row, index) => (
                        <li key={row.name} className={index > 0 ? "pt-3" : ""}>
                          {index > 0 ? (
                            <DottedRule bleed className="mb-3" />
                          ) : null}
                          <div className="flex items-center gap-3 py-1">
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-[family-name:var(--font-inter)] text-sm">{row.name}</p>
                              <p className={`${labelClass} text-foreground/40`}>
                                {formatInt(row.seeds)} seeds
                              </p>
                            </div>
                            {row.status === "Completed" ? (
                              <span className={`hidden ${numberClass} text-sm sm:block`}>
                                {row.inboxPct}%
                              </span>
                            ) : null}
                            <span className={`${labelClass} text-foreground/70`}>
                              {row.status}
                            </span>
                            <span className={`${labelClass} w-16 text-right text-foreground/40`}>
                              {row.time}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul>
                      {LATEST_ACTIVITIES.map((row, i) => {
                        const Icon =
                          row.kind === "reply"
                            ? ReplyIcon
                            : row.kind === "inbox" || row.kind === "opened"
                              ? InboxIcon
                              : SentIcon;
                        return (
                          <li key={`${row.text}-${i}`} className={i > 0 ? "pt-3" : ""}>
                            {i > 0 ? (
                              <DottedRule bleed className="mb-3" />
                            ) : null}
                            <div className="flex items-center gap-3 py-1">
                              <span className="grid h-9 w-9 shrink-0 place-items-center text-brand">
                                <Icon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-[family-name:var(--font-inter)] text-sm">{row.text}</p>
                                <p className="truncate font-[family-name:var(--font-inter)] text-[12px] text-foreground/45">{row.detail}</p>
                              </div>
                              <span className={`${labelClass} text-foreground/70`}>
                                {row.placement}
                              </span>
                              <span className={`${labelClass} w-16 text-right text-foreground/40`}>
                                {row.time}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </DottedBracketBlock>
              </div>
            </section>
            </>
            )}
          </div>
        </main>
      </div>

      {panel === "usage" ? (
        <PanelShell title="Usage" onClose={() => setPanel(null)}>
          <dl className="font-[family-name:var(--font-manrope)] text-sm">
            <div className="flex justify-between gap-4 bg-transparent px-0 py-2.5">
              <dt className={`${labelClass} text-foreground/45`}>Emails validated</dt>
              <dd>{formatInt(overviewStats("30d").validated)}</dd>
            </div>
            <span aria-hidden className="block h-px" style={DOTTED_H} />
            <div className="flex justify-between gap-4 bg-transparent px-0 py-2.5">
              <dt className={`${labelClass} text-foreground/45`}>Emails sent</dt>
              <dd>{formatInt(overviewStats("30d").sent)}</dd>
            </div>
            <span aria-hidden className="block h-px" style={DOTTED_H} />
            <div className="flex justify-between gap-4 bg-transparent px-0 py-2.5">
              <dt className={`${labelClass} text-foreground/45`}>Spam tests ran</dt>
              <dd>{formatInt(overviewStats("30d").spamRan)}</dd>
            </div>
          </dl>
        </PanelShell>
      ) : null}

      {panel === "api" ? (
        <PanelShell title="API Keys" onClose={() => setPanel(null)}>
          <p className="font-[family-name:var(--font-manrope)] text-sm text-foreground/70">
            API keys for validation, warmup, and spam checks will appear here.
          </p>
        </PanelShell>
      ) : null}

      {panel === "settings" || panel === "account" ? (
        <PanelShell title="Settings" onClose={() => setPanel(null)}>
          <div className="flex items-center gap-3">
            <ProfileIdenticon email={email} size={40} />
            <div className="min-w-0">
              <p className="truncate font-[family-name:var(--font-manrope)] text-sm font-medium">{email}</p>
              <p className="mt-1 font-[family-name:var(--font-manrope)] text-[12px] text-foreground/45">Plan: Pay as You Go</p>
            </div>
          </div>
        </PanelShell>
      ) : null}

      {panel === "logs" ? (
        <PanelShell title="Logs" onClose={() => setPanel(null)}>
          <p className="font-[family-name:var(--font-manrope)] text-sm text-foreground/70">
            Recent dashboard and API activity will appear here.
          </p>
        </PanelShell>
      ) : null}

      {panel === "onboard" ? (
        <PanelShell title="Onboard your agent" onClose={() => setPanel(null)}>
          <p className="font-[family-name:var(--font-manrope)] text-sm text-foreground/70">
            Connect validation, warmup, and spam checks so the agent can run them from this dashboard.
          </p>
        </PanelShell>
      ) : null}
    </div>
  );
}
