"use client";

import React from "react";

export function BuoyIllustration({
  active = true,
  className = "w-full h-auto",
}: {
  active?: boolean;
  className?: string;
}) {
  const accent = active ? "#1463FF" : "#94A3B8";
  const accentGlow = active ? "#DBEAFE" : "#E2E8F0";

  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Light beacon glow */}
      {active && (
        <>
          <circle cx="90" cy="24" r="18" fill={accentGlow} opacity="0.7" />
          <circle cx="90" cy="24" r="10" fill="#93C5FD" opacity="0.5" />
        </>
      )}
      {/* Water waves */}
      <path
        d="M22 100 C48 94, 70 105, 90 100 C110 95, 134 105, 158 100"
        stroke="#BFDBFE"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="90" cy="98" rx="34" ry="5" fill="#1E3A8A" opacity="0.16" />

      {/* Buoy Floating Base */}
      <path d="M58 95 L122 95 L112 80 L68 80 Z" fill={accent} />
      <rect x="64" y="92" width="52" height="5" rx="2.5" fill="#0F2557" />

      {/* Tower Lattice */}
      <path d="M74 80 L82 40 L98 40 L106 80 Z" fill="#E2E8F0" />
      <path
        d="M78 72 L100 58 M102 72 L80 58"
        stroke="#94A3B8"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Solar Panel */}
      <rect
        x="79"
        y="46"
        width="22"
        height="11"
        rx="2"
        fill="#1E3A8A"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />

      {/* Top Antenna & Navigation Lamp */}
      <line x1="90" y1="40" x2="90" y2="28" stroke="#1E3A8A" strokeWidth="2.5" />
      <line x1="81" y1="34" x2="99" y2="34" stroke="#64748B" strokeWidth="2" />
      <rect
        x="85"
        y="19"
        width="10"
        height="10"
        rx="5"
        fill={active ? "#1463FF" : "#94A3B8"}
        stroke="#FFFFFF"
        strokeWidth="2"
      />
    </svg>
  );
}
