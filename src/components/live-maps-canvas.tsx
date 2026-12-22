"use client";

import { useId } from "react";
import {
  MAP_BUOYS,
  PORT_POS,
  SAILING_SHIPS,
  type SailingShipData,
} from "@/components/live-maps-data";

export interface LiveMapLayers {
  batasWilayah: boolean;
  zonaBahaya: boolean;
  rute: boolean;
  mercusuar: boolean;
  cuaca: boolean;
}

interface LiveMapsCanvasProps {
  mode: "overview" | "mini" | "dock" | "fullscreen";
  layers: LiveMapLayers;
  focusShipId?: string;
  focusBuoyId?: string;
  zoom?: number;
  showWarningBadges?: boolean;
  playbackProgress?: number; // 0..100 for fullscreen trail replay
  onSelectShip?: (shipId: string) => void;
  className?: string;
}

function buildSmoothPath(points: [number, number][]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const xc = (points[i][0] + points[i + 1][0]) / 2;
    const yc = (points[i][1] + points[i + 1][1]) / 2;
    d += ` Q ${points[i][0]} ${points[i][1]}, ${xc} ${yc}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

function interpolateOnPath(
  points: [number, number][],
  progress: number
): { x: number; y: number; angleDeg: number } {
  if (points.length < 2) {
    const p = points[0] ?? [500, 210];
    return { x: p[0], y: p[1], angleDeg: 180 };
  }
  const clamped = Math.max(0, Math.min(100, progress)) / 100;
  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1][0] - points[i][0];
    const dy = points[i + 1][1] - points[i][1];
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    total += len;
  }
  if (total === 0) {
    return { x: points[0][0], y: points[0][1], angleDeg: 180 };
  }
  let target = clamped * total;
  for (let i = 0; i < segLengths.length; i++) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const t = segLengths[i] === 0 ? 0 : target / segLengths[i];
      const x = points[i][0] + (points[i + 1][0] - points[i][0]) * t;
      const y = points[i][1] + (points[i + 1][1] - points[i][1]) * t;
      const rad = Math.atan2(
        points[i + 1][1] - points[i][1],
        points[i + 1][0] - points[i][0]
      );
      const angleDeg = (rad * 180) / Math.PI + 90;
      return { x, y, angleDeg };
    }
    target -= segLengths[i];
  }
  const last = points[points.length - 1];
  return { x: last[0], y: last[1], angleDeg: 180 };
}

function getShipPosition(
  ship: SailingShipData,
  isFocusedFullscreen: boolean,
  playbackProgress: number
): { x: number; y: number; headingDeg: number } {
  if (isFocusedFullscreen && playbackProgress < 100) {
    const p = interpolateOnPath(ship.trailPath, playbackProgress);
    return { x: p.x, y: p.y, headingDeg: p.angleDeg };
  }
  return { x: ship.x, y: ship.y, headingDeg: ship.headingDeg };
}

export function LiveMapsCanvas({
  mode,
  layers,
  focusShipId,
  focusBuoyId,
  zoom = 1,
  showWarningBadges = false,
  playbackProgress = 100,
  onSelectShip,
  className = "",
}: LiveMapsCanvasProps) {
  const uid = useId().replace(/:/g, "");

  if (mode === "dock") {
    return (
      <svg
        viewBox="0 0 1000 300"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block select-none ${className}`}
        role="img"
        aria-label="Peta Pelabuhan Perikanan Cilacap"
      >
        <defs>
          <linearGradient id={`dockBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E2E72" />
            <stop offset="58%" stopColor="#082055" />
            <stop offset="100%" stopColor="#041234" />
          </linearGradient>
          <radialGradient id={`dockGlow-${uid}`} cx="50%" cy="40%" r="48%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06163B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1000" height="300" fill={`url(#dockBg-${uid})`} />
        <rect width="1000" height="300" fill={`url(#dockGlow-${uid})`} />

        {/* Subtle grid */}
        <g stroke="#3B82F6" strokeOpacity="0.1" strokeWidth="1">
          {[125, 250, 375, 500, 625, 750, 875].map((gx) => (
            <line key={gx} x1={gx} y1="0" x2={gx} y2="300" />
          ))}
          {[75, 150, 225].map((gy) => (
            <line key={gy} x1="0" y1={gy} x2="1000" y2={gy} />
          ))}
        </g>

        {/* Harbor bay shoreline curve */}
        <path
          d="M 0 218 Q 165 215, 285 186 Q 410 156, 515 212 Q 625 256, 718 184 Q 805 128, 915 208 L 1000 232 L 1000 300 L 0 300 Z"
          fill="#061842"
          stroke="#2E64C8"
          strokeOpacity="0.55"
          strokeWidth="1.5"
        />

        {/* Approach lines from Pel. Cilacap */}
        <g strokeDasharray="4 4" strokeOpacity="0.32" strokeWidth="1.2">
          <line x1="500" y1="126" x2="358" y2="290" stroke="#93C5FD" />
          <line x1="500" y1="126" x2="432" y2="290" stroke="#93C5FD" />
          <line x1="500" y1="126" x2="548" y2="290" stroke="#F87171" />
          <line x1="500" y1="126" x2="725" y2="290" stroke="#93C5FD" />
        </g>

        {/* Port center beacon */}
        <circle cx="500" cy="112" r="14" fill="#60A5FA" fillOpacity="0.2" />
        <circle cx="500" cy="112" r="5" fill="#FFFFFF" />
        <rect
          x="512"
          y="99"
          width="74"
          height="22"
          rx="11"
          fill="#071B47"
          fillOpacity="0.92"
          stroke="#3B82F6"
          strokeOpacity="0.45"
        />
        <text
          x="549"
          y="114"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="10.5"
          fontWeight="600"
        >
          Pel. Cilacap
        </text>

        {/* Pier 2 + KM Laut Biru */}
        <line
          x1="430"
          y1="112"
          x2="430"
          y2="232"
          stroke="#93C5FD"
          strokeOpacity="0.5"
          strokeWidth="1.8"
        />
        <g transform="translate(404, 214)">
          <path
            d="M 2 2 L 42 2 L 54 11 L 42 20 L 2 20 Z"
            fill="#F8FAFC"
            stroke="#93C5FD"
            strokeWidth="1.2"
          />
          <circle cx="38" cy="11" r="2.5" fill="#2563EB" />
        </g>
        <rect
          x="398"
          y="244"
          width="124"
          height="22"
          rx="11"
          fill="#071A45"
          fillOpacity="0.92"
          stroke="#3B82F6"
          strokeOpacity="0.4"
        />
        <text
          x="460"
          y="258.5"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="10"
          fontWeight="600"
        >
          KM Laut Biru · Dermaga 2
        </text>

        {/* Pier 3 + KM Cahaya Timur */}
        <line
          x1="580"
          y1="112"
          x2="580"
          y2="232"
          stroke="#93C5FD"
          strokeOpacity="0.5"
          strokeWidth="1.8"
        />
        <g transform="translate(556, 214)">
          <path
            d="M 2 2 L 42 2 L 54 11 L 42 20 L 2 20 Z"
            fill="#F8FAFC"
            stroke="#93C5FD"
            strokeWidth="1.2"
          />
          <circle cx="38" cy="11" r="2.5" fill="#64748B" />
        </g>
        <rect
          x="560"
          y="244"
          width="140"
          height="22"
          rx="11"
          fill="#071A45"
          fillOpacity="0.92"
          stroke="#3B82F6"
          strokeOpacity="0.4"
        />
        <text
          x="630"
          y="258.5"
          textAnchor="middle"
          fill="#E2E8F0"
          fontSize="10"
          fontWeight="600"
        >
          KM Cahaya Timur · Dermaga 3
        </text>
      </svg>
    );
  }

  // Compute viewBox for overview, mini, or fullscreen
  let vbX = 0;
  let vbY = 0;
  let vbW = 1000;
  let vbH = 420;

  const focusedShip = focusShipId
    ? SAILING_SHIPS.find((s) => s.id === focusShipId)
    : undefined;
  const focusedBuoy = focusBuoyId
    ? MAP_BUOYS.find((b) => b.id === focusBuoyId)
    : undefined;

  if (mode === "overview") {
    const safeZoom = Math.max(0.8, Math.min(2, zoom));
    vbW = 1000 / safeZoom;
    vbH = 420 / safeZoom;
    vbX = (1000 - vbW) / 2;
    vbY = (420 - vbH) / 2;
  } else if (mode === "mini") {
    vbW = 400;
    vbH = 152;
    const cx = focusedBuoy
      ? (focusedBuoy.x + 205) / 2
      : focusedShip
        ? focusedShip.x
        : 500;
    const cy = focusedBuoy
      ? (focusedBuoy.y + 345) / 2
      : focusedShip
        ? focusedShip.y
        : 220;
    vbX = Math.max(-20, Math.min(620, cx - vbW / 2));
    vbY = Math.max(20, Math.min(280, cy - vbH / 2));
  } else if (mode === "fullscreen") {
    const safeZoom = Math.max(0.75, Math.min(2.2, zoom));
    vbW = 680 / safeZoom;
    vbH = 410 / safeZoom;
    const targetX = focusedShip ? focusedShip.x + 75 : 530;
    const targetY = focusedShip ? Math.max(190, focusedShip.y - 45) : 220;
    vbX = targetX - vbW / 2;
    vbY = targetY - vbH / 2;
  }

  const scaleFactor = mode === "mini" ? 0.92 : mode === "fullscreen" ? 0.85 : 1;

  return (
    <svg
      viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block select-none ${className}`}
      role="img"
      aria-label="Peta Maritim Live Maps Perairan Selatan Cilacap"
    >
      <defs>
        <linearGradient id={`seaBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0D2C6E" />
          <stop offset="45%" stopColor="#071E52" />
          <stop offset="100%" stopColor="#041130" />
        </linearGradient>
        <radialGradient id={`buoyZone-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.22" />
          <stop offset="70%" stopColor="#2563EB" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`dangerZone-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.26" />
          <stop offset="75%" stopColor="#DC2626" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#991B1B" stopOpacity="0.04" />
        </radialGradient>
        <radialGradient id={`sosHalo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#EF4444" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <filter id={`trailGlow-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Deep Ocean Backdrop */}
      <rect x="-300" y="-200" width="1600" height="900" fill={`url(#seaBg-${uid})`} />

      {/* Latitude / Longitude Grid */}
      <g stroke="#3B82F6" strokeOpacity="0.11" strokeWidth="0.9">
        {Array.from({ length: 15 }, (_, i) => i * 100 - 200).map((gx) => (
          <line key={`gx-${gx}`} x1={gx} y1="-200" x2={gx} y2="700" />
        ))}
        {Array.from({ length: 10 }, (_, i) => i * 80 - 100).map((gy) => (
          <line key={`gy-${gy}`} x1="-300" y1={gy} x2="1300" y2={gy} />
        ))}
      </g>

      {/* Coastline & Nusakambangan Silhouette */}
      <path
        d="M -200 -100 L 1250 -100 L 1250 84 Q 1120 96, 980 78 Q 850 64, 725 82 Q 620 94, 565 72 Q 515 104, 410 92 Q 305 74, 210 96 Q 110 112, -20 82 L -200 94 Z"
        fill="#133882"
        fillOpacity="0.72"
        stroke="#4B83E8"
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      {/* Nusakambangan island contour */}
      <path
        d="M 192 106 Q 275 88, 385 95 Q 455 100, 470 114 Q 452 132, 352 134 Q 238 134, 192 106 Z"
        fill="#194294"
        fillOpacity="0.75"
        stroke="#60A5FA"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* WPPNRI 573 Territory Boundary */}
      {layers.batasWilayah && (
        <g>
          <path
            d="M 36 400 Q 10 215, 118 136 Q 360 110, 620 116 Q 895 124, 976 238 Q 1015 335, 922 405 Q 500 416, 36 400 Z"
            fill="none"
            stroke="#93C5FD"
            strokeOpacity="0.28"
            strokeWidth="1.3"
            strokeDasharray="6 6"
          />
          {mode !== "mini" && (
            <g transform="translate(86, 152)">
              <rect
                x="0"
                y="0"
                width="148"
                height="18"
                rx="4"
                fill="#071940"
                fillOpacity="0.78"
                stroke="#3B82F6"
                strokeOpacity="0.25"
              />
              <text
                x="74"
                y="12"
                textAnchor="middle"
                fill="#93C5FD"
                fontSize="7.8"
                fontWeight="700"
                letterSpacing="0.06em"
              >
                BATAS ZONA WILAYAH · WPPNRI 573
              </text>
            </g>
          )}
        </g>
      )}

      {/* Buoy Coverage Zones & Markers */}
      {layers.mercusuar && (
        <g>
          {MAP_BUOYS.map((buoy) => (
            <g key={buoy.id}>
              {buoy.active && (
                <>
                  <circle
                    cx={buoy.x}
                    cy={buoy.y}
                    r={buoy.radius}
                    fill={`url(#buoyZone-${uid})`}
                    stroke="#60A5FA"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />
                </>
              )}
            </g>
          ))}
        </g>
      )}

      {/* Danger Zone Ellipse */}
      {layers.zonaBahaya && (
        <g>
          <ellipse
            cx="536"
            cy="296"
            rx="124"
            ry="58"
            fill={`url(#dangerZone-${uid})`}
            stroke="#F87171"
            strokeOpacity="0.6"
            strokeWidth="1.3"
            strokeDasharray="4 4"
          />
          {mode !== "overview" && (
            <g transform="translate(466, 358)">
              <rect
                x="0"
                y="0"
                width="142"
                height="18"
                rx="9"
                fill="#111C38"
                fillOpacity="0.92"
                stroke="#F87171"
                strokeOpacity="0.45"
              />
              <text
                x="71"
                y="12"
                textAnchor="middle"
                fill="#FCA5A5"
                fontSize="8.5"
                fontWeight="600"
              >
                Zona Bahaya · Gelombang 2,4 m
              </text>
            </g>
          )}
        </g>
      )}

      {/* Optional Weather Layer Overlay */}
      {layers.cuaca && (
        <g stroke="#38BDF8" strokeOpacity="0.38" fill="none" strokeWidth="1.2">
          {[
            { x: 240, y: 205, label: "1,6 m · 12 kt" },
            { x: 520, y: 248, label: "2,4 m · 18 kt" },
            { x: 785, y: 195, label: "1,4 m · 10 kt" },
          ].map((w) => (
            <g key={w.label} transform={`translate(${w.x}, ${w.y})`}>
              <path d="M -22 0 Q -12 -6, -2 0 T 18 0" />
              <path d="M -18 6 Q -8 0, 2 6 T 22 6" strokeOpacity="0.25" />
              <text
                x="0"
                y="-8"
                textAnchor="middle"
                fill="#7DD3FC"
                stroke="none"
                fontSize="8.5"
                fontWeight="600"
              >
                {w.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Ship Routes (Trails + Planned Dashed Paths) */}
      {layers.rute && (
        <g>
          {SAILING_SHIPS.map((ship) => {
            const isDimmed =
              mode === "fullscreen" && focusShipId && ship.id !== focusShipId;
            const trailD = buildSmoothPath(ship.trailPath);
            const plannedD = buildSmoothPath(ship.plannedPath);
            const strokeColor = ship.sos
              ? "#F87171"
              : ship.offline
                ? "#94A3B8"
                : "#93C5FD";

            return (
              <g key={`route-${ship.id}`} opacity={isDimmed ? 0.35 : 1}>
                <path
                  d={trailD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={ship.sos ? 2.4 : 2}
                  strokeDasharray={ship.offline ? "4 4" : undefined}
                  filter={ship.offline ? undefined : `url(#trailGlow-${uid})`}
                />
                <path
                  d={plannedD}
                  fill="none"
                  stroke={strokeColor}
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  className="animate-route-flow"
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Signal Relay Dashed Lines (Buoy -> Ship) */}
      {layers.mercusuar && (
        <g stroke="#93C5FD" strokeOpacity="0.32" strokeWidth="1" strokeDasharray="2 3">
          <line x1="300" y1="185" x2="300" y2="245" />
          <line x1="562" y1="205" x2="532" y2="288" stroke="#FCA5A5" />
          <line x1="850" y1="225" x2="800" y2="256" />
          {/* Broken link from MA-04 to KM Nusantara */}
          <line x1="118" y1="278" x2="205" y2="355" stroke="#94A3B8" />
          <text
            x="160"
            y="322"
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="11"
            fontWeight="700"
          >
            ×
          </text>
        </g>
      )}

      {/* Buoy Diamond Markers */}
      {layers.mercusuar && (
        <g>
          {MAP_BUOYS.map((buoy) => (
            <g key={`marker-${buoy.id}`} transform={`translate(${buoy.x}, ${buoy.y})`}>
              {buoy.active ? (
                <polygon
                  points="0,-6.5 5.5,0 0,6.5 -5.5,0"
                  fill="#60A5FA"
                  stroke="#E0F2FE"
                  strokeWidth="1.1"
                />
              ) : (
                <polygon
                  points="0,-6.5 5.5,0 0,6.5 -5.5,0"
                  fill="#0A1F4B"
                  stroke="#94A3B8"
                  strokeWidth="1.3"
                  strokeDasharray="2 1.5"
                />
              )}
              <g transform="translate(10, -8)">
                <rect
                  x="0"
                  y="0"
                  width="36"
                  height="15"
                  rx="4"
                  fill="#081C47"
                  fillOpacity="0.88"
                  stroke={buoy.active ? "#3B82F6" : "#64748B"}
                  strokeOpacity="0.45"
                />
                <text
                  x="18"
                  y="10.5"
                  textAnchor="middle"
                  fill={buoy.active ? "#DBEAFE" : "#CBD5E1"}
                  fontSize="7.8"
                  fontWeight="600"
                >
                  {buoy.id}
                </text>
              </g>
            </g>
          ))}
        </g>
      )}

      {/* Port Marker (Pel. Cilacap) */}
      <g transform={`translate(${PORT_POS[0]}, ${PORT_POS[1]})`}>
        <circle r="10" fill="#60A5FA" fillOpacity="0.25" />
        <circle r="4.2" fill="#FFFFFF" />
        <g transform="translate(10, -9)">
          <rect
            x="0"
            y="0"
            width="62"
            height="17"
            rx="8.5"
            fill="#071B47"
            fillOpacity="0.9"
            stroke="#3B82F6"
            strokeOpacity="0.45"
          />
          <text
            x="31"
            y="11.5"
            textAnchor="middle"
            fill="#F1F5F9"
            fontSize="8.5"
            fontWeight="600"
          >
            Pel. Cilacap
          </text>
        </g>
      </g>

      {/* Waypoint Timestamp Pills in Fullscreen Mode */}
      {mode === "fullscreen" && focusedShip && layers.rute && (
        <g>
          {focusedShip.waypoints.map((wp) => (
            <g key={`${focusedShip.id}-${wp.time}`} transform={`translate(${wp.x}, ${wp.y})`}>
              <circle
                r="3.2"
                fill="#0A2154"
                stroke={focusedShip.sos ? "#FCA5A5" : "#E0F2FE"}
                strokeWidth="1.4"
              />
              <g transform="translate(8, -7.5)">
                <rect
                  x="0"
                  y="0"
                  width="34"
                  height="15"
                  rx="7.5"
                  fill="#071A45"
                  fillOpacity="0.92"
                  stroke="#3B82F6"
                  strokeOpacity="0.4"
                />
                <text
                  x="17"
                  y="10.2"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="7.8"
                  fontWeight="600"
                >
                  {wp.time}
                </text>
              </g>
            </g>
          ))}
        </g>
      )}

      {/* Sailing Ship Markers */}
      <g>
        {SAILING_SHIPS.map((ship) => {
          const isFocused = focusShipId === ship.id;
          const isDimmed = mode === "fullscreen" && focusShipId && !isFocused;
          const pos = getShipPosition(
            ship,
            mode === "fullscreen" && isFocused,
            playbackProgress
          );
          const showLabel =
            mode === "overview" ||
            (mode === "mini" && (isFocused || (focusBuoyId === "MA-04" && ship.offline))) ||
            (mode === "fullscreen" && isFocused);

          return (
            <g
              key={ship.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              opacity={isDimmed ? 0.45 : 1}
              className={onSelectShip ? "cursor-pointer" : undefined}
              onClick={onSelectShip ? () => onSelectShip(ship.id) : undefined}
            >
              {/* Pulse / Halo */}
              {ship.sos ? (
                <>
                  <circle
                    r={28 * scaleFactor}
                    fill={`url(#sosHalo-${uid})`}
                    className="animate-beacon-ring"
                  />
                  <circle
                    r={14 * scaleFactor}
                    fill="#EF4444"
                    fillOpacity="0.24"
                    stroke="#FCA5A5"
                    strokeOpacity="0.5"
                    strokeWidth="1"
                  />
                </>
              ) : (
                <circle
                  r={17 * scaleFactor}
                  fill={ship.offline ? "#94A3B8" : "#60A5FA"}
                  fillOpacity="0.16"
                  stroke={ship.offline ? "#94A3B8" : "#93C5FD"}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
              )}

              {/* Directional Ship Chevron */}
              <g transform={`rotate(${pos.headingDeg}) scale(${scaleFactor})`}>
                <path
                  d="M 0 -8.5 L 6.5 7 L 0 3.8 L -6.5 7 Z"
                  fill={ship.sos ? "#EF4444" : ship.offline ? "#CBD5E1" : "#FFFFFF"}
                  stroke={ship.sos ? "#FEE2E2" : "#0B245C"}
                  strokeWidth="1.2"
                />
              </g>

              {/* Ship Name Label Pill */}
              {showLabel && (
                <g transform={`translate(14, -10)`}>
                  {ship.sos ? (
                    <>
                      <rect
                        x="0"
                        y="0"
                        width="110"
                        height="19"
                        rx="9.5"
                        fill="#DC2626"
                        stroke="#FCA5A5"
                        strokeOpacity="0.55"
                      />
                      <text
                        x="55"
                        y="12.5"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        {ship.name} · SOS
                      </text>
                    </>
                  ) : (
                    <>
                      <rect
                        x="0"
                        y="0"
                        width={ship.offline ? 136 : 82}
                        height="19"
                        rx="9.5"
                        fill="#081C47"
                        fillOpacity="0.92"
                        stroke={ship.offline ? "#64748B" : "#3B82F6"}
                        strokeOpacity="0.5"
                      />
                      <text
                        x={ship.offline ? 68 : 41}
                        y="12.5"
                        textAnchor="middle"
                        fill={ship.offline ? "#CBD5E1" : "#F8FAFC"}
                        fontSize="8.4"
                        fontWeight="600"
                      >
                        {ship.offline ? `${ship.name} · posisi terakhir` : ship.name}
                      </text>
                    </>
                  )}
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Numbered Warning Badges for Peringatan Tab */}
      {showWarningBadges && (
        <g>
          {/* 1: KM Samudra Jaya SOS */}
          <g transform="translate(532, 260)">
            <circle r="11" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.8" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
            >
              1
            </text>
          </g>
          {/* 2: Mercusuar MA-04 Offline */}
          <g transform="translate(118, 252)">
            <circle r="11" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.8" />
            <text
              x="0"
              y="4"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
            >
              2
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}
