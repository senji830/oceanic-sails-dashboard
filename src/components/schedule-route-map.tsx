"use client";

import { useId } from "react";

export function TrawlerBoatSvg({
  muted = false,
  className = "w-24 h-12",
}: {
  muted?: boolean;
  className?: string;
}) {
  const hullFill = muted ? "#94A3B8" : "#1E3A8A";
  const deckFill = muted ? "#CBD5E1" : "#E0F2FE";
  const cabinFill = muted ? "#E2E8F0" : "#FFFFFF";
  const stroke = muted ? "#94A3B8" : "#1D4ED8";

  return (
    <svg
      viewBox="0 0 120 60"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Water ripple */}
      <path
        d="M 8 52 Q 30 48, 52 52 T 96 52 T 114 52"
        stroke={muted ? "#CBD5E1" : "#93C5FD"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Mast & rigging */}
      <line x1="60" y1="8" x2="60" y2="30" stroke={stroke} strokeWidth="2" />
      <line x1="60" y1="12" x2="26" y2="34" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.6" />
      <line x1="60" y1="12" x2="94" y2="34" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.6" />
      {/* Net arm */}
      <path
        d="M 24 34 L 40 20 L 54 34"
        stroke={stroke}
        strokeWidth="1.2"
        strokeDasharray="2 2"
        strokeOpacity="0.55"
      />
      {/* Cabin */}
      <rect
        x="58"
        y="22"
        width="26"
        height="13"
        rx="2"
        fill={cabinFill}
        stroke={stroke}
        strokeWidth="1.6"
      />
      <rect x="63" y="25" width="6" height="4.5" rx="1" fill={muted ? "#94A3B8" : "#3B82F6"} />
      <rect x="72" y="25" width="8" height="4.5" rx="1" fill={muted ? "#94A3B8" : "#3B82F6"} />
      {/* Deck */}
      <path
        d="M 18 35 H 102 L 96 42 H 24 L 18 35 Z"
        fill={deckFill}
        stroke={stroke}
        strokeWidth="1.4"
      />
      {/* Hull */}
      <path
        d="M 20 39 H 100 L 92 49 H 28 L 20 39 Z"
        fill={hullFill}
      />
      <circle cx="38" cy="44" r="1.8" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="46" cy="44" r="1.8" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="54" cy="44" r="1.8" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  );
}

interface ScheduleRouteMapProps {
  zoneKey: "Zona A" | "Zona B" | "Zona C";
  waypointCount?: number;
  compact?: boolean;
  className?: string;
}

const ZONE_ROUTES: Record<
  "Zona A" | "Zona B" | "Zona C",
  {
    points: [number, number][];
    labels: string[];
    zoneCenter: [number, number];
    zoneLabel: string;
  }
> = {
  "Zona A": {
    points: [
      [480, 62],
      [502, 134],
      [548, 202],
      [612, 268],
      [560, 294],
    ],
    labels: [
      "Dermaga Cilacap · 05.00",
      "Alur Keluar · 06.10",
      "Titik 3 · 07.20",
      "Titik Tangkap · 08.30",
      "Titik Cadangan · 09.15",
    ],
    zoneCenter: [528, 266],
    zoneLabel: "ZONA A · SELATAN",
  },
  "Zona B": {
    points: [
      [480, 62],
      [395, 132],
      [300, 188],
      [212, 232],
      [168, 255],
    ],
    labels: [
      "Dermaga Cilacap · 05.00",
      "Alur Barat · 06.15",
      "Titik 3 · 07.40",
      "Titik Tangkap · 09.15",
      "Titik Cadangan · 10.00",
    ],
    zoneCenter: [215, 224],
    zoneLabel: "ZONA B · BARAT",
  },
  "Zona C": {
    points: [
      [480, 62],
      [585, 126],
      [698, 178],
      [805, 228],
      [855, 250],
    ],
    labels: [
      "Dermaga Cilacap · 05.00",
      "Alur Timur · 06.20",
      "Titik 3 · 08.00",
      "Titik Tangkap · 09.50",
      "Titik Cadangan · 10.40",
    ],
    zoneCenter: [802, 228],
    zoneLabel: "ZONA C · TIMUR",
  },
};

export function ScheduleRouteMap({
  zoneKey,
  waypointCount = 4,
  compact = false,
  className = "",
}: ScheduleRouteMapProps) {
  const uid = useId().replace(/:/g, "");
  const route = ZONE_ROUTES[zoneKey];
  const visiblePoints = route.points.slice(
    0,
    Math.max(2, Math.min(route.points.length, waypointCount))
  );

  const pathD = visiblePoints
    .map((p, idx) => (idx === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`))
    .join(" ");

  return (
    <svg
      viewBox="0 0 960 340"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block select-none ${className}`}
      role="img"
      aria-label={`Peta Rute Tangkap ${zoneKey}`}
    >
      <defs>
        <linearGradient id={`schedBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E2E72" />
          <stop offset="50%" stopColor="#071E52" />
          <stop offset="100%" stopColor="#041130" />
        </linearGradient>
        <radialGradient id={`zoneGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.04" />
        </radialGradient>
        <radialGradient id={`dangerZone-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#991B1B" stopOpacity="0.04" />
        </radialGradient>
      </defs>

      <rect width="960" height="340" fill={`url(#schedBg-${uid})`} />

      {/* Grid */}
      <g stroke="#3B82F6" strokeOpacity="0.1" strokeWidth="1">
        {[120, 240, 360, 480, 600, 720, 840].map((gx) => (
          <line key={gx} x1={gx} y1="0" x2={gx} y2="340" />
        ))}
        {[85, 170, 255].map((gy) => (
          <line key={gy} x1="0" y1={gy} x2="960" y2={gy} />
        ))}
      </g>

      {/* Coastline */}
      <path
        d="M 0 0 L 960 0 L 960 72 Q 820 84, 680 68 Q 560 56, 480 62 Q 360 88, 220 74 Q 100 66, 0 82 Z"
        fill="#133882"
        fillOpacity="0.72"
        stroke="#4B83E8"
        strokeOpacity="0.48"
        strokeWidth="1.4"
      />

      {/* Inactive zones + active highlighted zone */}
      <ellipse
        cx="162"
        cy="214"
        rx="115"
        ry="44"
        fill={zoneKey === "Zona B" ? `url(#zoneGlow-${uid})` : "#1E3A8A"}
        fillOpacity={zoneKey === "Zona B" ? 1 : 0.16}
        stroke={zoneKey === "Zona B" ? "#60A5FA" : "#93C5FD"}
        strokeOpacity={zoneKey === "Zona B" ? 0.85 : 0.28}
        strokeWidth={zoneKey === "Zona B" ? 1.8 : 1.1}
        strokeDasharray={zoneKey === "Zona B" ? undefined : "4 4"}
      />
      <ellipse
        cx="528"
        cy="266"
        rx="120"
        ry="46"
        fill={zoneKey === "Zona A" ? `url(#zoneGlow-${uid})` : "#1E3A8A"}
        fillOpacity={zoneKey === "Zona A" ? 1 : 0.16}
        stroke={zoneKey === "Zona A" ? "#60A5FA" : "#93C5FD"}
        strokeOpacity={zoneKey === "Zona A" ? 0.85 : 0.28}
        strokeWidth={zoneKey === "Zona A" ? 1.8 : 1.1}
        strokeDasharray={zoneKey === "Zona A" ? undefined : "4 4"}
      />
      <ellipse
        cx="802"
        cy="226"
        rx="95"
        ry="38"
        fill={zoneKey === "Zona C" ? `url(#zoneGlow-${uid})` : "#1E3A8A"}
        fillOpacity={zoneKey === "Zona C" ? 1 : 0.16}
        stroke={zoneKey === "Zona C" ? "#60A5FA" : "#93C5FD"}
        strokeOpacity={zoneKey === "Zona C" ? 0.85 : 0.28}
        strokeWidth={zoneKey === "Zona C" ? 1.8 : 1.1}
        strokeDasharray={zoneKey === "Zona C" ? undefined : "4 4"}
      />

      {/* Overlapping danger zone */}
      <ellipse
        cx="385"
        cy="262"
        rx="116"
        ry="48"
        fill={`url(#dangerZone-${uid})`}
        stroke="#F87171"
        strokeOpacity="0.52"
        strokeWidth="1.2"
        strokeDasharray="4 4"
      />

      {/* Buoy markers */}
      {[
        { id: "MA-01", x: 185, y: 148 },
        { id: "MA-02", x: 520, y: 186 },
        { id: "MA-03", x: 845, y: 175 },
        { id: "MA-05", x: 375, y: 274 },
      ].map((b) => (
        <g key={b.id} transform={`translate(${b.x}, ${b.y})`}>
          <polygon points="0,-5 4.5,0 0,5 -4.5,0" fill="#60A5FA" stroke="#E0F2FE" strokeWidth="1" />
          {!compact && (
            <text x="8" y="3" fill="#93C5FD" fontSize="8.5" fontWeight="600">
              {b.id}
            </text>
          )}
        </g>
      ))}

      {/* Route Path (solid glow + animated flow overlay) */}
      <path
        d={pathD}
        fill="none"
        stroke="#38BDF8"
        strokeOpacity="0.35"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathD}
        fill="none"
        stroke="#7DD3FC"
        strokeWidth="2.4"
        strokeDasharray="6 5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-route-flow"
      />

      {/* Numbered Waypoints */}
      {visiblePoints.map((pt, idx) => (
        <g key={`${zoneKey}-wp-${idx}`} transform={`translate(${pt[0]}, ${pt[1]})`}>
          <circle
            r={compact ? 9 : 11}
            fill="#1463FF"
            stroke="#E0F2FE"
            strokeWidth="2"
          />
          <text
            x="0"
            y="3.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={compact ? "9" : "10.5"}
            fontWeight="700"
          >
            {idx + 1}
          </text>
          {!compact && (
            <g transform={idx === 0 ? "translate(-148, -9)" : "translate(16, -9)"}>
              <rect
                x="0"
                y="0"
                width="134"
                height="19"
                rx="9.5"
                fill="#071A45"
                fillOpacity="0.9"
                stroke="#3B82F6"
                strokeOpacity="0.45"
              />
              <text
                x="67"
                y="12.5"
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="8.5"
                fontWeight="600"
              >
                {route.labels[idx]}
              </text>
            </g>
          )}
        </g>
      ))}

      {/* Zone caption */}
      <text
        x={route.zoneCenter[0]}
        y={route.zoneCenter[1] + 58}
        textAnchor="middle"
        fill="#BFDBFE"
        fontSize={compact ? "9" : "10"}
        fontWeight="700"
        letterSpacing="0.06em"
      >
        {route.zoneLabel}
      </text>
    </svg>
  );
}

export { ShipIllustration } from "./ship-illustration";
