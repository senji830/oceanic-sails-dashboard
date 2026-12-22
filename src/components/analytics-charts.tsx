"use client";

import React, { useState } from "react";
import type {
  CumulativeFinancePoint,
  DailyCatchPoint,
  IncidentStatRow,
} from "@/components/analytics-data";

export function CatchDailyAreaChart({
  points,
  multiplier = 1,
}: {
  points: DailyCatchPoint[];
  multiplier?: number;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number>(1);
  const width = 680;
  const height = 225;
  const padL = 36;
  const padR = 16;
  const padT = 36;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const scaled = points.map((p) => ({
    ...p,
    val: Math.round((p.kg ?? 0) * multiplier),
  }));
  const maxVal = Math.max(240, ...scaled.map((p) => p.val)) * 1.1;

  const coords = scaled.map((p, i) => ({
    ...p,
    x: padL + (i / (scaled.length - 1)) * innerW,
    y: padT + innerH - (p.val / maxVal) * innerH,
  }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = Math.min(padT + innerH, Math.max(padT, p1.y + (p2.y - p0.y) / 6));
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = Math.min(padT + innerH, Math.max(padT, p2.y - (p3.y - p1.y) / 6));
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const linePath = buildSmoothPath(coords);
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padT + innerH} L ${coords[0].x} ${padT + innerH} Z`;
  const activePt = coords[hoveredIdx] ?? coords[1];
  const yTicks = [0, 100, 200].map((v) => Math.round(v * multiplier));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[440px] block"
        role="img"
        aria-label="Grafik tangkapan harian"
      >
        <defs>
          <linearGradient id="catchAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1668E3" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#1668E3" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t) => {
          const y = padT + innerH - (t / maxVal) * innerH;
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#E5EAF2"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#94A3B8"
              >
                {t}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#catchAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#1668E3"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {coords.map((pt, idx) => (
          <g
            key={pt.day}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(idx)}
            onClick={() => setHoveredIdx(idx)}
          >
            <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
            {pt.val > 0 && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r={idx === hoveredIdx ? 5.5 : 3.8}
                fill="#FFFFFF"
                stroke="#1668E3"
                strokeWidth={idx === hoveredIdx ? 2.6 : 2}
              />
            )}
            <text
              x={pt.x}
              y={height - 10}
              textAnchor="middle"
              fontSize="10"
              fill={idx === hoveredIdx ? "#0F172A" : "#94A3B8"}
              fontWeight={idx === hoveredIdx ? "700" : "400"}
            >
              {pt.day}
            </text>
          </g>
        ))}

        {/* Tooltip bubble */}
        <g
          transform={`translate(${Math.min(
            width - 140,
            Math.max(padL, activePt.x - 62)
          )}, ${Math.max(4, activePt.y - 42)})`}
        >
          <rect width="124" height="32" rx="7" fill="#0B2D6B" />
          <text
            x="62"
            y="13"
            textAnchor="middle"
            fontSize="9"
            fill="#BFDBFE"
            fontWeight="600"
          >
            {hoveredIdx === 1 ? "Tertinggi" : "Tanggal"}
          </text>
          <text
            x="62"
            y="25"
            textAnchor="middle"
            fontSize="10.5"
            fill="#FFFFFF"
            fontWeight="700"
          >
            {activePt.val} kg · {activePt.label}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function CumulativeFinanceChart({
  points,
  multiplier = 1,
}: {
  points: CumulativeFinancePoint[];
  multiplier?: number;
}) {
  const width = 680;
  const height = 225;
  const padL = 36;
  const padR = 22;
  const padT = 22;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const scaled = points.map((p) => ({
    day: p.day,
    rev: Number((p.revenueJt * multiplier).toFixed(1)),
    cost: Number((p.costJt * multiplier).toFixed(1)),
  }));
  const maxVal = Math.max(40, ...scaled.map((p) => p.rev)) * 1.12;

  const revPts = scaled.map((p, i) => ({
    x: padL + (i / (scaled.length - 1)) * innerW,
    y: padT + innerH - (p.rev / maxVal) * innerH,
    val: p.rev,
  }));
  const costPts = scaled.map((p, i) => ({
    x: padL + (i / (scaled.length - 1)) * innerW,
    y: padT + innerH - (p.cost / maxVal) * innerH,
    val: p.cost,
  }));

  const buildPath = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = pts[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(" ");

  const revLine = buildPath(revPts);
  const costLine = buildPath(costPts);
  const revArea = `${revLine} L ${revPts[revPts.length - 1].x} ${padT + innerH} L ${revPts[0].x} ${padT + innerH} Z`;
  const costArea = `${costLine} L ${costPts[costPts.length - 1].x} ${padT + innerH} L ${costPts[0].x} ${padT + innerH} Z`;

  const lastRev = revPts[revPts.length - 1];
  const lastCost = costPts[costPts.length - 1];
  const yTicks = [0, 10, 20, 30, 40].map((v) => Math.round(v * multiplier));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[440px] block"
        role="img"
        aria-label="Grafik pendapatan dan biaya kumulatif"
      >
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1668E3" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1668E3" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#64748B" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((t) => {
          const y = padT + innerH - (t / maxVal) * innerH;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#E5EAF2" strokeWidth="1" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" fontSize="10" fill="#94A3B8">
                {t}
              </text>
            </g>
          );
        })}

        <path d={revArea} fill="url(#revGrad)" />
        <path d={costArea} fill="url(#costGrad)" />
        <path d={revLine} fill="none" stroke="#1668E3" strokeWidth="2.4" />
        <path d={costLine} fill="none" stroke="#94A3B8" strokeWidth="2" />

        {scaled.map((p, i) => (
          <text
            key={p.day}
            x={revPts[i].x}
            y={height - 10}
            textAnchor="middle"
            fontSize="10"
            fill="#94A3B8"
          >
            {p.day}
          </text>
        ))}

        {/* End badges */}
        <g transform={`translate(${lastRev.x - 94}, ${Math.max(8, lastRev.y - 14)})`}>
          <rect width="84" height="24" rx="6" fill="#0B2D6B" />
          <text x="42" y="15.5" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            Rp {lastRev.val.toLocaleString("id-ID")} jt
          </text>
        </g>
        <g transform={`translate(${lastCost.x - 94}, ${lastCost.y - 12})`}>
          <rect width="84" height="24" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
          <text x="42" y="15.5" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
            Rp {lastCost.val.toLocaleString("id-ID")} jt
          </text>
        </g>
      </svg>
    </div>
  );
}

export function MonthlyBarChart({
  data,
  maxScale,
  ariaLabel,
}: {
  data: { month: string; count: number; peak?: boolean; current?: boolean }[];
  maxScale: number;
  ariaLabel: string;
}) {
  return (
    <div className="w-full" role="img" aria-label={ariaLabel}>
      <div className="h-[195px] flex items-end gap-1.5 sm:gap-2 pt-6 pb-2 border-b border-[#E5EAF2]">
        {data.map((d) => {
          const pct = Math.max(8, Math.round((d.count / maxScale) * 100));
          return (
            <div key={d.month} className="flex-1 flex flex-col items-center justify-end h-full">
              {(d.peak || d.current) && (
                <span className="text-[10px] font-bold text-[#0F172A] mb-1">
                  {d.count}
                </span>
              )}
              <div
                className={`w-full rounded-t-[5px] transition-all duration-300 ${
                  d.peak
                    ? "bg-[#0B2D6B]"
                    : d.current
                    ? "bg-[#1668E3]"
                    : "bg-[#93C5FD]"
                }`}
                style={{ height: `${pct}%` }}
                title={`${d.month}: ${d.count}`}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1.5 sm:gap-2 pt-2">
        {data.map((d) => (
          <div
            key={d.month}
            className={`flex-1 text-center text-[10px] ${
              d.peak || d.current ? "font-bold text-[#0F172A]" : "text-[#94A3B8]"
            }`}
          >
            {d.month}
          </div>
        ))}
      </div>
    </div>
  );
}

export function VoyageZoneMap({ onSelectVessel }: { onSelectVessel?: (name: string) => void }) {
  return (
    <div className="rounded-[12px] border border-[#E5EAF2] overflow-hidden bg-[#EFF5FF]">
      <svg
        viewBox="0 0 820 330"
        className="w-full h-auto block"
        role="img"
        aria-label="Peta zona tangkapan dan rute pelayaran terjadwal"
      >
        <defs>
          <linearGradient id="voyageSea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF5FF" />
            <stop offset="100%" stopColor="#DCEBFF" />
          </linearGradient>
        </defs>
        <rect width="820" height="330" fill="url(#voyageSea)" />
        {/* Coastline */}
        <path
          d="M0 0 L820 0 L820 96 C700 84 620 62 520 74 C420 84 360 66 260 60 C180 56 120 78 0 86 Z"
          fill="#F3F6FB"
          stroke="#D6E2F5"
          strokeWidth="1.5"
        />
        <text x="34" y="34" fontSize="12" fontWeight="700" fill="#64748B" letterSpacing="0.06em">
          PULAU JAWA
        </text>

        {/* Zone ellipses */}
        <ellipse cx="145" cy="210" rx="110" ry="72" fill="#FFFFFF" fillOpacity="0.32" stroke="#93C5FD" strokeDasharray="5 5" />
        <text x="145" y="216" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#475569">ZONA D · BARAT</text>
        <text x="145" y="232" textAnchor="middle" fontSize="10" fill="#64748B">45 mil laut</text>

        <ellipse cx="325" cy="180" rx="108" ry="64" fill="#DBEAFE" fillOpacity="0.4" stroke="#60A5FA" strokeDasharray="5 5" />
        <text x="300" y="196" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E40AF">ZONA A · 38 mil</text>

        <ellipse cx="620" cy="168" rx="140" ry="76" fill="#DBEAFE" fillOpacity="0.4" stroke="#3B82F6" strokeDasharray="5 5" />
        <text x="640" y="182" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E40AF">ZONA B · 62 mil</text>

        <ellipse cx="485" cy="260" rx="150" ry="54" fill="#BFDBFE" fillOpacity="0.4" stroke="#1668E3" strokeDasharray="5 5" />
        <text x="495" y="264" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0B2D6B">ZONA C · SELATAN</text>
        <text x="495" y="280" textAnchor="middle" fontSize="10" fill="#475569">71 mil laut</text>

        {/* Routes */}
        <path d="M235 60 L145 190" stroke="#1668E3" strokeWidth="1.4" strokeDasharray="4 4" fill="none" />
        <path d="M235 60 L330 148" stroke="#1668E3" strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
        <path d="M235 60 L540 128" stroke="#1668E3" strokeWidth="1.6" strokeDasharray="4 4" fill="none" />
        <path d="M235 60 L440 218" stroke="#0B2D6B" strokeWidth="1.6" strokeDasharray="4 4" fill="none" />

        {/* Port marker */}
        <circle cx="235" cy="60" r="6" fill="#0B2D6B" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="248" y="45" width="128" height="24" rx="6" fill="#0B2D6B" />
        <text x="312" y="61" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
          Pelabuhan Cilacap
        </text>

        {/* Ship badges */}
        <g className="cursor-pointer" onClick={() => onSelectVessel?.("KM Mutiara")}>
          <rect x="330" y="132" width="88" height="22" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
          <text x="374" y="147" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">KM Mutiara</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectVessel?.("KM Samudra Jaya")}>
          <rect x="520" y="110" width="114" height="22" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
          <text x="577" y="125" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">KM Samudra Jaya</text>
        </g>
        <g className="cursor-pointer" onClick={() => onSelectVessel?.("KM Bahari 07")}>
          <rect x="405" y="196" width="96" height="22" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
          <text x="453" y="211" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">KM Bahari 07</text>
        </g>

        <text x="16" y="315" fontSize="10" fill="#64748B">
          Skema peta, bukan skala navigasi · Garis putus-putus = rencana rute
        </text>
      </svg>
    </div>
  );
}

const INCIDENT_PIN_POS: Record<number, { x: number; y: number }> = {
  57: { x: 266, y: 148 },
  58: { x: 642, y: 170 },
  59: { x: 562, y: 132 },
  60: { x: 288, y: 204 },
  61: { x: 162, y: 256 },
  62: { x: 528, y: 274 },
  63: { x: 444, y: 238 },
};

export function IncidentZoneMap({
  incidents,
  selectedId,
  onSelect,
}: {
  incidents: IncidentStatRow[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="rounded-[12px] border border-[#E5EAF2] overflow-hidden bg-[#EFF5FF]">
      <svg
        viewBox="0 0 820 330"
        className="w-full h-auto block"
        role="img"
        aria-label="Peta sebaran insiden per zona dan titik rute"
      >
        <defs>
          <linearGradient id="incSea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF5FF" />
            <stop offset="100%" stopColor="#DCEBFF" />
          </linearGradient>
        </defs>
        <rect width="820" height="330" fill="url(#incSea)" />
        <path
          d="M0 0 L820 0 L820 96 C700 84 620 62 520 74 C420 84 360 66 260 60 C180 56 120 78 0 86 Z"
          fill="#F3F6FB"
          stroke="#D6E2F5"
          strokeWidth="1.5"
        />
        <text x="34" y="34" fontSize="12" fontWeight="700" fill="#64748B" letterSpacing="0.06em">
          PULAU JAWA
        </text>
        <text x="150" y="76" fontSize="10.5" fontWeight="600" fill="#64748B">
          Pos SAR
        </text>

        {/* Zone ellipses */}
        <ellipse cx="155" cy="240" rx="108" ry="60" fill="#FFFFFF" fillOpacity="0.32" stroke="#93C5FD" strokeDasharray="5 5" />
        <text x="155" y="290" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#475569">ZONA D · BARAT</text>

        <ellipse cx="295" cy="195" rx="108" ry="62" fill="#DBEAFE" fillOpacity="0.38" stroke="#60A5FA" strokeDasharray="5 5" />
        <text x="295" y="246" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">ZONA A · SELATAN</text>

        <ellipse cx="600" cy="164" rx="132" ry="70" fill="#DBEAFE" fillOpacity="0.38" stroke="#3B82F6" strokeDasharray="5 5" />
        <text x="600" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF">ZONA B · TIMUR</text>

        <ellipse cx="485" cy="256" rx="145" ry="56" fill="#BFDBFE" fillOpacity="0.4" stroke="#1668E3" strokeDasharray="5 5" />
        <text x="485" y="302" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0B2D6B">ZONA C · HINDIA</text>

        {/* Route lines from port */}
        {incidents.map((inc) => {
          const p = INCIDENT_PIN_POS[inc.markerNum];
          if (!p) return null;
          return (
            <line
              key={`ln-${inc.id}`}
              x1="235"
              y1="60"
              x2={p.x}
              y2={p.y}
              stroke="#64748B"
              strokeOpacity="0.3"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Port marker */}
        <circle cx="235" cy="60" r="6" fill="#0B2D6B" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="248" y="45" width="128" height="24" rx="6" fill="#0B2D6B" />
        <text x="312" y="61" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
          Pelabuhan Cilacap
        </text>

        {/* Incident markers */}
        {incidents.map((inc) => {
          const p = INCIDENT_PIN_POS[inc.markerNum];
          if (!p) return null;
          const isSel = inc.id === selectedId;
          const fill =
            inc.severity === "Berat"
              ? "#0B2D6B"
              : inc.severity === "Sedang"
              ? "#1668E3"
              : "#60A5FA";
          return (
            <g
              key={inc.id}
              className="cursor-pointer"
              onClick={() => onSelect(inc.id)}
            >
              {isSel && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="18"
                  fill="#DC2626"
                  fillOpacity="0.18"
                  className="animate-beacon-ring"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isSel ? 13 : 11}
                fill={fill}
                stroke={isSel ? "#DC2626" : "#FFFFFF"}
                strokeWidth={isSel ? 2.5 : 2}
              />
              <text
                x={p.x}
                y={p.y + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {inc.markerNum}
              </text>
              {isSel && (
                <g transform={`translate(${p.x + 16}, ${p.y - 26})`}>
                  <rect width="142" height="22" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
                  <text x="71" y="14.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                    Hari ini · {inc.vesselName}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        <text x="16" y="316" fontSize="10" fill="#64748B">
          Nomor = INS-00xx · Titik merah = Aktif ditangani · Skema peta, bukan skala navigasi
        </text>
      </svg>
    </div>
  );
}
