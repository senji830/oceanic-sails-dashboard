"use client";

import React from "react";

export function ShipIllustration({
  className = "w-full h-auto",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 110"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Water reflection */}
      <path
        d="M14 92 C45 86, 75 96, 110 91 C145 86, 175 96, 206 91"
        stroke="#93C5FD"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Mast & Rigging */}
      <line x1="78" y1="22" x2="78" y2="62" stroke="#1E3A8A" strokeWidth="2.2" />
      <line x1="78" y1="26" x2="48" y2="60" stroke="#3B82F6" strokeWidth="1.4" />
      <line x1="78" y1="26" x2="112" y2="48" stroke="#3B82F6" strokeWidth="1.4" />
      <line x1="142" y1="18" x2="142" y2="44" stroke="#1E3A8A" strokeWidth="2" />
      <circle cx="142" cy="18" r="2.2" fill="#1463FF" />
      <circle cx="78" cy="22" r="2.2" fill="#1463FF" />
      {/* Net / Buoy gear */}
      <path
        d="M46 64 Q62 46 84 64 Z"
        fill="#93C5FD"
        stroke="#60A5FA"
        strokeWidth="1.5"
      />
      {/* Cabin */}
      <rect
        x="110"
        y="40"
        width="56"
        height="24"
        rx="4"
        fill="#FFFFFF"
        stroke="#1E3A8A"
        strokeWidth="2"
      />
      <rect x="116" y="45" width="12" height="8" rx="1.5" fill="#1463FF" />
      <rect x="132" y="45" width="12" height="8" rx="1.5" fill="#1463FF" />
      <rect x="148" y="45" width="12" height="8" rx="1.5" fill="#1463FF" />
      <rect x="112" y="34" width="46" height="6" rx="2" fill="#1D4ED8" />
      {/* Hull Deck */}
      <path d="M28 62 L192 62 L180 86 L42 86 Z" fill="#0F2557" />
      {/* Hull Stripe */}
      <path d="M32 69 L188 69" stroke="#60A5FA" strokeWidth="2.5" />
      {/* Portholes */}
      <circle
        cx="96"
        cy="58"
        r="3"
        fill="#FFFFFF"
        stroke="#1E3A8A"
        strokeWidth="1.5"
      />
      <circle
        cx="105"
        cy="58"
        r="3"
        fill="#FFFFFF"
        stroke="#1E3A8A"
        strokeWidth="1.5"
      />
      <circle
        cx="114"
        cy="58"
        r="3"
        fill="#FFFFFF"
        stroke="#1E3A8A"
        strokeWidth="1.5"
      />
    </svg>
  );
}
