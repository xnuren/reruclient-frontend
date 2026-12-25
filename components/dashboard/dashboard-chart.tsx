"use client";

import { AnimatedStat } from "@/components/dashboard/animated-stat";
import { motion, useReducedMotion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";

export type ChartPoint = { label: string; value: number };

type ChartTab = { label: string; active: boolean; onSelect: () => void };

type Props = {
  title: string;
  valueText: string;
  deltaText: string;
  deltaPositive?: boolean;
  points: ChartPoint[];
  formatValue: (value: number) => string;
  tabs?: ChartTab[];
};

const GUTTER_PX = 36;
const AXIS_GAP_PX = 8;
const PAD_Y = 10;
const DOT_GAP = 5;
const Y_TICKS = 6;
const X_TICKS = 8;

function axisLabel(value: number, formatValue: (value: number) => string) {
  const full = formatValue(value);
  if (full.includes("%")) return full;
  if (full.startsWith("$")) {
    if (value >= 1000) {
      const k = value / 1000;
      return `$${k >= 10 ? Math.round(k) : k.toFixed(1)}k`;
    }
    return `$${value >= 100 ? Math.round(value) : value.toFixed(2)}`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `${k >= 10 ? Math.round(k) : k.toFixed(1)}k`;
  }
  return full;
}

function toPath(coords: { x: number; y: number }[]): string {
  return coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(2)} ${c.y.toFixed(2)}`)
    .join(" ");
}

/**
 * Price-chart panel: transparent field, fading dot grid under the line,
 * y-axis on the right. Path `d` morphs when data changes.
 */
export function DashboardChart({
  title,
  valueText,
  deltaText,
  deltaPositive = true,
  points,
  formatValue,
  tabs,
}: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const [plot, setPlot] = useState({ w: 0, h: 0 });
  const plotRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const reactId = useId().replace(/:/g, "");
  const dotsId = `dash-dots-${reactId}`;
  const clipId = `dash-area-clip-${reactId}`;
  const fadeId = `dash-dot-fade-${reactId}`;
  const maskId = `dash-dot-mask-${reactId}`;

  useLayoutEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setPlot({
        w: Math.max(0, Math.round(rect.width - GUTTER_PX)),
        h: Math.max(0, Math.round(rect.height)),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { coords, min, max, linePath, areaPath } = useMemo(() => {
    const values = points.map((p) => p.value);
    const rawMin = Math.min(...values, 0);
    const rawMax = Math.max(...values, 1);
    const span = rawMax - rawMin || 1;
    const min = rawMin;
    const max = rawMax + span * 0.08;
    const innerH = Math.max(1, plot.h - PAD_Y * 2);
    const coords = points.map((p, i) => ({
      x: points.length === 1 ? plot.w / 2 : (i / (points.length - 1)) * plot.w,
      y: PAD_Y + (1 - (p.value - min) / (max - min)) * innerH,
    }));
    const linePath = toPath(coords);
    const areaPath =
      coords.length > 0 && plot.w > 0 && plot.h > 0
        ? `${linePath} L${coords[coords.length - 1].x.toFixed(2)} ${plot.h} L${coords[0].x.toFixed(2)} ${plot.h} Z`
        : "";
    return { coords, min, max, linePath, areaPath };
  }, [points, plot.h, plot.w]);

  const yTicks = Array.from({ length: Y_TICKS }, (_, i) => {
    const t = i / (Y_TICKS - 1);
    return max - (max - min) * t;
  });
  const xTickIdx = useMemo(() => {
    const count = Math.min(X_TICKS, points.length);
    if (count <= 0) return [];
    return Array.from({ length: count }, (_, i) =>
      Math.round((i * (points.length - 1)) / Math.max(1, count - 1)),
    );
  }, [points.length]);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const node = plotRef.current;
    if (!node || coords.length === 0 || plot.w <= 0) return;
    const rect = node.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / plot.w;
    const nearest = Math.round(ratio * (coords.length - 1));
    setHover(Math.max(0, Math.min(coords.length - 1, nearest)));
  }

  const hoverPoint = hover !== null ? points[hover] : null;
  const hoverCoord = hover !== null ? coords[hover] : null;
  const morph = reduceMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: "easeInOut" as const };
  const ready = plot.w > 0 && plot.h > 0;

  return (
    <section className="relative flex min-h-[520px] min-w-0 flex-1 flex-col overflow-hidden bg-transparent p-0 text-foreground">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-end gap-2.5">
          <p className="font-[family-name:var(--font-overused-grotesk)] text-5xl font-normal tracking-tight">
            <AnimatedStat value={valueText} />
          </p>
          <span className="mb-1 bg-transparent font-[family-name:var(--font-overused-grotesk)] text-3xl font-normal text-brand">
            <AnimatedStat value={`${deltaPositive ? "+" : ""}${deltaText}`} />
          </span>
        </div>
        {tabs && tabs.length > 0 ? (
          <div
            className="flex shrink-0 items-center gap-4"
            role="tablist"
            aria-label="Chart range"
          >
            {tabs.map((tab) => (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={tab.active}
                onClick={tab.onSelect}
                className={`bg-transparent px-2 py-1 font-[family-name:var(--font-inter)] text-sm font-semibold tracking-[0.08em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  tab.active
                    ? "text-brand"
                    : "text-foreground/45 hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div
        ref={plotRef}
        className="relative z-10 mt-4 mb-6 min-h-[340px] flex-1"
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
      >
        {ready ? (
          <svg
            viewBox={`0 0 ${plot.w} ${plot.h}`}
            width={plot.w}
            height={plot.h}
            className="absolute inset-y-0 left-0 h-full w-[calc(100%-2.25rem)]"
            role="img"
            aria-label={`${title} chart`}
          >
            <defs>
              <pattern
                id={dotsId}
                width={DOT_GAP}
                height={DOT_GAP}
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx={DOT_GAP / 2}
                  cy={DOT_GAP / 2}
                  r="0.85"
                  fill="#0052FF"
                  fillOpacity="0.5"
                />
              </pattern>
              <linearGradient id={fadeId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="42%" stopColor="#ffffff" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
              </linearGradient>
              <mask id={maskId}>
                <rect width={plot.w} height={plot.h} fill={`url(#${fadeId})`} />
              </mask>
              <clipPath id={clipId}>
                {areaPath ? (
                  <motion.path
                    d={areaPath}
                    animate={{ d: areaPath }}
                    transition={morph}
                  />
                ) : null}
              </clipPath>
            </defs>
            {areaPath ? (
              <rect
                width={plot.w}
                height={plot.h}
                fill={`url(#${dotsId})`}
                clipPath={`url(#${clipId})`}
                mask={`url(#${maskId})`}
              />
            ) : null}
            {linePath ? (
              <motion.path
                d={linePath}
                fill="none"
                stroke="#0052FF"
                strokeWidth="1.75"
                strokeLinejoin="round"
                strokeLinecap="round"
                animate={{ d: linePath }}
                transition={morph}
              />
            ) : null}
          </svg>
        ) : null}

        {hoverCoord ? (
          <span
            aria-hidden
            className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-background"
            style={{
              left: hoverCoord.x,
              top: hoverCoord.y,
            }}
          />
        ) : null}

        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-9"
          style={{ paddingLeft: AXIS_GAP_PX }}
        >
          {yTicks.map((tick, i) => {
            const top = (i / (Y_TICKS - 1)) * 100;
            const shift =
              i === 0 ? "0%" : i === Y_TICKS - 1 ? "-100%" : "-50%";
            return (
              <span
                key={i}
                className="absolute right-0 text-right font-[family-name:var(--font-inter)] text-[11px] tracking-[0.08em] text-foreground/45 uppercase"
                style={{ top: `${top}%`, transform: `translateY(${shift})` }}
              >
                {axisLabel(tick, formatValue)}
              </span>
            );
          })}
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 flex justify-between"
          style={{ top: `calc(100% + ${AXIS_GAP_PX}px)`, right: GUTTER_PX }}
        >
          {xTickIdx.map((idx) => (
            <span
              key={idx}
              className="font-[family-name:var(--font-inter)] text-[11px] tracking-[0.08em] text-foreground/50 uppercase"
            >
              {points[idx]?.label}
            </span>
          ))}
        </div>

        {hoverPoint && hoverCoord ? (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 min-w-[118px] bg-background px-2.5 py-1.5 text-foreground dark:bg-card"
            style={{
              left: hoverCoord.x,
              top: hoverCoord.y,
              transform: `translate(${hoverCoord.x < plot.w * 0.14 ? "0%" : hoverCoord.x > plot.w * 0.86 ? "-100%" : "-50%"}, -120%)`,
            }}
          >
            <p className="font-[family-name:var(--font-archivo-narrow)] text-[13px] tracking-[0.14em] text-foreground uppercase">
              {hoverPoint.label}
            </p>
            <p className="font-[family-name:var(--font-overused-grotesk)] text-sm font-normal">
              {formatValue(hoverPoint.value)}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
