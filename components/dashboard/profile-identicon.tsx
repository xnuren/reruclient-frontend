"use client";

import { useMemo } from "react";

function hashEmail(email: string): number {
  let hash = 2166136261;
  for (let i = 0; i < email.length; i++) {
    hash = Math.imul(hash ^ email.charCodeAt(i), 16777619);
  }
  return hash >>> 0;
}

/**
 * GitHub-style 5×5 identicon: left three columns from the email hash,
 * mirrored onto the right. Same email always yields the same mark.
 */
export function ProfileIdenticon({
  email,
  size = 28,
}: {
  email: string;
  size?: number;
}) {
  const { cells, fill } = useMemo(() => {
    const seed = hashEmail(email.toLowerCase());
    const hue = seed % 360;
    const fill = `hsl(${hue} 62% 42%)`;
    const cells: boolean[] = [];
    for (let row = 0; row < 5; row++) {
      const left = [
        Boolean((seed >> (row * 3)) & 1),
        Boolean((seed >> (row * 3 + 1)) & 1),
        Boolean((seed >> (row * 3 + 2)) & 1),
      ];
      cells.push(left[0], left[1], left[2], left[1], left[0]);
    }
    return { cells, fill };
  }, [email]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      className="shrink-0 overflow-hidden rounded-full bg-card"
      aria-hidden
    >
      <defs>
        <clipPath id="identicon-clip">
          <circle cx="2.5" cy="2.5" r="2.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#identicon-clip)">
        {cells.map((on, i) =>
          on ? (
            <rect
              key={i}
              x={i % 5}
              y={Math.floor(i / 5)}
              width="1"
              height="1"
              fill={fill}
            />
          ) : null,
        )}
      </g>
    </svg>
  );
}
