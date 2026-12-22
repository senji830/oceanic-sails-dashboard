"use client";

import React from "react";
import type { PieSlice } from "@/components/capital-data";

export function CapitalPieChart({ slices }: { slices: PieSlice[] }) {
  const total = slices.reduce((sum, s) => sum + s.pct, 0) || 100;
  const cx = 100;
  const cy = 100;
  const r = 82;

  const paths = slices.reduce<{
    angle: number;
    items: { d: string; color: string; label: string; pct: number }[];
  }>(
    (acc, slice) => {
      const startAngle = acc.angle;
      const sweep = (slice.pct / total) * Math.PI * 2;
      const endAngle = startAngle + sweep;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = sweep > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
      return {
        angle: endAngle,
        items: [...acc.items, { d, color: slice.color, label: slice.label, pct: slice.pct }],
      };
    },
    { angle: -Math.PI / 2, items: [] }
  ).items;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 200 200"
        className="w-[186px] h-[186px] block"
        role="img"
        aria-label="Diagram komposisi modal operasional"
      >
        {paths.map((item) => (
          <path
            key={item.label}
            d={item.d}
            fill={item.color}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          >
            <title>{`${item.label}: ${item.pct.toLocaleString("id-ID")}%`}</title>
          </path>
        ))}
      </svg>

      <ul className="mt-4 w-full space-y-2 text-[12px]">
        {slices.map((slice) => (
          <li key={slice.label} className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[#334155] font-medium min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                style={{ backgroundColor: slice.color }}
              />
              <span className="truncate">{slice.label}</span>
            </span>
            <span className="font-bold text-[#0F172A] shrink-0">
              {slice.pct.toLocaleString("id-ID", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
              %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
