"use client";

import { useId } from "react";

interface SosDispatchMapProps {
  selectedIds: string[];
  onToggleRecipient?: (id: string) => void;
  shipName: string;
  coordinates: string;
  className?: string;
}

export function SosDispatchMap({
  selectedIds,
  onToggleRecipient,
  shipName,
  coordinates,
  className = "",
}: SosDispatchMapProps) {
  const uid = useId().replace(/:/g, "");

  const isSelected = (id: string) => selectedIds.includes(id);
  const sosX = 505;
  const sosY = 285;
  const portX = 520;
  const portY = 88;
  const bahariX = 240;
  const bahariY = 246;
  const mutiaraX = 835;
  const mutiaraY = 266;
  const nusantaraX = 128;
  const nusantaraY = 342;

  return (
    <div
      className={`relative rounded-[14px] overflow-hidden bg-[#061840] border border-[#0F2A66] select-none ${className}`}
    >
      <svg
        viewBox="0 0 960 460"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        role="img"
        aria-label={`Peta Bantuan ${shipName}`}
      >
        <defs>
          <linearGradient id={`dispBg-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E2E72" />
            <stop offset="48%" stopColor="#071E52" />
            <stop offset="100%" stopColor="#041130" />
          </linearGradient>
          <radialGradient id={`dispDanger-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.28" />
            <stop offset="72%" stopColor="#DC2626" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#991B1B" stopOpacity="0.03" />
          </radialGradient>
          <radialGradient id={`dispSosHalo-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.6" />
            <stop offset="65%" stopColor="#EF4444" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`dispBuoy-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="960" height="460" fill={`url(#dispBg-${uid})`} />

        {/* Grid lines */}
        <g stroke="#3B82F6" strokeOpacity="0.1" strokeWidth="1">
          {[120, 240, 360, 480, 600, 720, 840].map((gx) => (
            <line key={gx} x1={gx} y1="0" x2={gx} y2="460" />
          ))}
          {[90, 180, 270, 360].map((gy) => (
            <line key={gy} x1="0" y1={gy} x2="960" y2={gy} />
          ))}
        </g>

        {/* Coastline & Nusakambangan */}
        <path
          d="M 0 0 L 960 0 L 960 95 Q 840 108, 720 88 Q 610 74, 520 88 Q 420 112, 310 92 Q 190 76, 80 104 L 0 96 Z"
          fill="#133882"
          fillOpacity="0.72"
          stroke="#4B83E8"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />
        <path
          d="M 108 118 Q 200 98, 320 106 Q 385 112, 398 128 Q 378 148, 265 148 Q 160 148, 108 118 Z"
          fill="#194294"
          fillOpacity="0.72"
          stroke="#60A5FA"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />

        {/* WPPNRI dashed boundary */}
        <path
          d="M 28 380 Q 480 432, 932 374"
          fill="none"
          stroke="#93C5FD"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />

        {/* Buoy coverage circles */}
        <circle cx="235" cy="196" r="105" fill={`url(#dispBuoy-${uid})`} stroke="#60A5FA" strokeOpacity="0.18" strokeDasharray="3 4" />
        <circle cx="536" cy="212" r="115" fill={`url(#dispBuoy-${uid})`} stroke="#60A5FA" strokeOpacity="0.18" strokeDasharray="3 4" />
        <circle cx="848" cy="234" r="110" fill={`url(#dispBuoy-${uid})`} stroke="#60A5FA" strokeOpacity="0.18" strokeDasharray="3 4" />

        {/* Danger Zone Ellipse */}
        <ellipse
          cx={sosX}
          cy={sosY + 8}
          rx="145"
          ry="66"
          fill={`url(#dispDanger-${uid})`}
          stroke="#F87171"
          strokeOpacity="0.58"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />
        <g transform={`translate(${sosX - 75}, ${sosY + 76})`}>
          <rect
            x="0"
            y="0"
            width="150"
            height="19"
            rx="9.5"
            fill="#0A1B42"
            fillOpacity="0.9"
            stroke="#F87171"
            strokeOpacity="0.4"
          />
          <text
            x="75"
            y="12.5"
            textAnchor="middle"
            fill="#FCA5A5"
            fontSize="9"
            fontWeight="600"
          >
            Zona Bahaya · Gelombang 2,4 m
          </text>
        </g>

        {/* Historical ship trails */}
        <path
          d={`M ${portX} ${portY} Q 542 185, ${sosX} ${sosY}`}
          fill="none"
          stroke="#F87171"
          strokeWidth="2.3"
        />
        <path
          d={`M ${portX} ${portY} Q 420 175, ${bahariX} ${bahariY}`}
          fill="none"
          stroke="#93C5FD"
          strokeOpacity="0.72"
          strokeWidth="1.8"
        />
        <path
          d={`M ${portX} ${portY} Q 685 168, ${mutiaraX} ${mutiaraY}`}
          fill="none"
          stroke="#93C5FD"
          strokeOpacity="0.72"
          strokeWidth="1.8"
        />
        <path
          d={`M ${portX} ${portY} Q 320 220, ${nusantaraX} ${nusantaraY}`}
          fill="none"
          stroke="#94A3B8"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />

        {/* Animated Dispatch Routes to SOS Target */}
        {/* 1. KM Bahari 07 -> SOS */}
        <path
          d={`M ${bahariX} ${bahariY} Q 372 282, ${sosX} ${sosY}`}
          fill="none"
          stroke={isSelected("km-bahari-07") ? "#38BDF8" : "#94A3B8"}
          strokeOpacity={isSelected("km-bahari-07") ? 0.95 : 0.35}
          strokeWidth={isSelected("km-bahari-07") ? 2.6 : 1.4}
          strokeDasharray="6 5"
          className={isSelected("km-bahari-07") ? "animate-route-flow" : undefined}
        />

        {/* 2. KM Mutiara -> SOS */}
        <path
          d={`M ${mutiaraX} ${mutiaraY} Q 680 310, ${sosX} ${sosY}`}
          fill="none"
          stroke={isSelected("km-mutiara") ? "#38BDF8" : "#94A3B8"}
          strokeOpacity={isSelected("km-mutiara") ? 0.95 : 0.35}
          strokeWidth={isSelected("km-mutiara") ? 2.6 : 1.4}
          strokeDasharray="6 5"
          className={isSelected("km-mutiara") ? "animate-route-flow" : undefined}
        />

        {/* 3. Patroli Pelabuhan -> SOS */}
        <path
          d={`M ${portX} ${portY} Q 485 190, ${sosX} ${sosY}`}
          fill="none"
          stroke={isSelected("patroli-pelabuhan") ? "#38BDF8" : "#94A3B8"}
          strokeOpacity={isSelected("patroli-pelabuhan") ? 0.95 : 0.35}
          strokeWidth={isSelected("patroli-pelabuhan") ? 2.6 : 1.4}
          strokeDasharray="6 5"
          className={isSelected("patroli-pelabuhan") ? "animate-route-flow" : undefined}
        />

        {/* Route Distance Badges */}
        {/* Patroli badge */}
        <g transform="translate(392, 166)">
          <rect
            x="0"
            y="0"
            width="92"
            height="30"
            rx="8"
            fill={isSelected("patroli-pelabuhan") ? "#0D3B8E" : "#081C47"}
            fillOpacity="0.92"
            stroke={isSelected("patroli-pelabuhan") ? "#38BDF8" : "#475569"}
            strokeOpacity="0.65"
          />
          <text x="46" y="13" textAnchor="middle" fill="#F8FAFC" fontSize="9.5" fontWeight="700">
            Patroli · 38 km
          </text>
          <text x="46" y="24" textAnchor="middle" fill="#93C5FD" fontSize="8.5">
            ~55 mnt
          </text>
        </g>

        {/* KM Bahari 07 badge */}
        <g transform="translate(310, 294)">
          <rect
            x="0"
            y="0"
            width="114"
            height="30"
            rx="8"
            fill={isSelected("km-bahari-07") ? "#0D3B8E" : "#081C47"}
            fillOpacity="0.92"
            stroke={isSelected("km-bahari-07") ? "#38BDF8" : "#475569"}
            strokeOpacity="0.7"
          />
          <text x="57" y="13" textAnchor="middle" fill="#F8FAFC" fontSize="9.5" fontWeight="700">
            KM Bahari 07 · 14 km
          </text>
          <text x="57" y="24" textAnchor="middle" fill="#7DD3FC" fontSize="8.5">
            ~35 mnt
          </text>
        </g>

        {/* KM Mutiara badge */}
        <g transform="translate(618, 298)">
          <rect
            x="0"
            y="0"
            width="108"
            height="30"
            rx="8"
            fill={isSelected("km-mutiara") ? "#0D3B8E" : "#081C47"}
            fillOpacity="0.92"
            stroke={isSelected("km-mutiara") ? "#38BDF8" : "#475569"}
            strokeOpacity="0.6"
          />
          <text x="54" y="13" textAnchor="middle" fill="#F8FAFC" fontSize="9.5" fontWeight="700">
            KM Mutiara · 31 km
          </text>
          <text x="54" y="24" textAnchor="middle" fill="#93C5FD" fontSize="8.5">
            ~1 j 20 mnt
          </text>
        </g>

        {/* Buoy markers */}
        {[
          { id: "MA-01", x: 235, y: 196 },
          { id: "MA-02", x: 536, y: 212 },
          { id: "MA-05", x: 440, y: 315 },
        ].map((b) => (
          <g key={b.id} transform={`translate(${b.x}, ${b.y})`}>
            <polygon points="0,-6 5,0 0,6 -5,0" fill="#60A5FA" stroke="#E0F2FE" strokeWidth="1" />
            <rect x="8" y="-8" width="36" height="15" rx="4" fill="#081C47" fillOpacity="0.88" stroke="#3B82F6" strokeOpacity="0.4" />
            <text x="26" y="2.5" textAnchor="middle" fill="#DBEAFE" fontSize="8" fontWeight="600">
              {b.id}
            </text>
          </g>
        ))}

        {/* Port marker */}
        <g
          transform={`translate(${portX}, ${portY})`}
          className="cursor-pointer"
          onClick={() => onToggleRecipient?.("patroli-pelabuhan")}
        >
          <circle r="11" fill="#60A5FA" fillOpacity="0.22" />
          <circle r="4.5" fill="#FFFFFF" />
          <rect x="10" y="-10" width="66" height="19" rx="9.5" fill="#071B47" fillOpacity="0.92" stroke="#3B82F6" strokeOpacity="0.45" />
          <text x="43" y="2.5" textAnchor="middle" fill="#F1F5F9" fontSize="9" fontWeight="600">
            Pel. Cilacap
          </text>
        </g>

        {/* Clickable Recipient Marker: KM Bahari 07 */}
        <g
          transform={`translate(${bahariX}, ${bahariY})`}
          className="cursor-pointer"
          onClick={() => onToggleRecipient?.("km-bahari-07")}
        >
          <circle
            r="22"
            fill={isSelected("km-bahari-07") ? "#38BDF8" : "#60A5FA"}
            fillOpacity={isSelected("km-bahari-07") ? 0.25 : 0.14}
            stroke={isSelected("km-bahari-07") ? "#38BDF8" : "#93C5FD"}
            strokeWidth={isSelected("km-bahari-07") ? 1.8 : 1}
          />
          <g transform="rotate(235)">
            <path d="M 0 -8 L 6 6.5 L 0 3.5 L -6 6.5 Z" fill="#FFFFFF" stroke="#0B245C" strokeWidth="1.2" />
          </g>
          {isSelected("km-bahari-07") && (
            <g transform="translate(-14, -14)">
              <circle r="7.5" fill="#1463FF" stroke="#FFFFFF" strokeWidth="1.4" />
              <text x="0" y="3" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
                ✓
              </text>
            </g>
          )}
          <rect x="14" y="-10" width="78" height="19" rx="9.5" fill="#081C47" fillOpacity="0.92" stroke="#38BDF8" strokeOpacity="0.5" />
          <text x="53" y="2.5" textAnchor="middle" fill="#F8FAFC" fontSize="8.8" fontWeight="600">
            KM Bahari 07
          </text>
        </g>

        {/* Clickable Recipient Marker: KM Mutiara */}
        <g
          transform={`translate(${mutiaraX}, ${mutiaraY})`}
          className="cursor-pointer"
          onClick={() => onToggleRecipient?.("km-mutiara")}
        >
          <circle
            r="20"
            fill={isSelected("km-mutiara") ? "#38BDF8" : "#60A5FA"}
            fillOpacity={isSelected("km-mutiara") ? 0.25 : 0.14}
            stroke={isSelected("km-mutiara") ? "#38BDF8" : "#93C5FD"}
            strokeWidth={isSelected("km-mutiara") ? 1.8 : 1}
          />
          <g transform="rotate(130)">
            <path d="M 0 -8 L 6 6.5 L 0 3.5 L -6 6.5 Z" fill="#FFFFFF" stroke="#0B245C" strokeWidth="1.2" />
          </g>
          {isSelected("km-mutiara") && (
            <g transform="translate(-14, -14)">
              <circle r="7.5" fill="#1463FF" stroke="#FFFFFF" strokeWidth="1.4" />
              <text x="0" y="3" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">
                ✓
              </text>
            </g>
          )}
          <rect x="14" y="-10" width="68" height="19" rx="9.5" fill="#081C47" fillOpacity="0.92" stroke="#3B82F6" strokeOpacity="0.45" />
          <text x="48" y="2.5" textAnchor="middle" fill="#F8FAFC" fontSize="8.8" fontWeight="600">
            KM Mutiara
          </text>
        </g>

        {/* KM Nusantara reference marker */}
        <g transform={`translate(${nusantaraX}, ${nusantaraY})`} opacity="0.72">
          <circle r="14" fill="#94A3B8" fillOpacity="0.14" stroke="#94A3B8" strokeOpacity="0.35" />
          <rect x="10" y="-9" width="128" height="18" rx="9" fill="#081C47" fillOpacity="0.9" stroke="#64748B" strokeOpacity="0.45" />
          <text x="74" y="2.5" textAnchor="middle" fill="#CBD5E1" fontSize="8.2" fontWeight="600">
            KM Nusantara · posisi terakhir
          </text>
        </g>

        {/* Pulsing SOS Target Marker */}
        <g transform={`translate(${sosX}, ${sosY})`}>
          <circle r="34" fill={`url(#dispSosHalo-${uid})`} className="animate-beacon-ring" />
          <circle r="16" fill="#EF4444" fillOpacity="0.26" stroke="#FCA5A5" strokeWidth="1.2" />
          <g transform="rotate(196)">
            <path d="M 0 -9 L 7 7 L 0 3.8 L -7 7 Z" fill="#EF4444" stroke="#FEE2E2" strokeWidth="1.2" />
          </g>
          <rect x="16" y="-11" width="118" height="21" rx="10.5" fill="#DC2626" stroke="#FCA5A5" strokeOpacity="0.6" />
          <text x="75" y="2.8" textAnchor="middle" fill="#FFFFFF" fontSize="9.2" fontWeight="700">
            {shipName} · SOS
          </text>
        </g>
      </svg>

      {/* Top-left PETA BANTUAN pill */}
      <div className="absolute top-3 left-3 rounded-[10px] bg-[#061538]/88 backdrop-blur-sm border border-[#3B82F6]/30 px-3.5 py-2 text-white pointer-events-none">
        <p className="text-[10px] font-bold tracking-wider uppercase text-[#E2E8F0]">
          PETA BANTUAN
        </p>
        <p className="text-[11px] text-[#93C5FD] mt-0.5">
          SOS {shipName} · {coordinates}
        </p>
      </div>

      {/* Bottom-left Tim SAR note */}
      <div className="absolute bottom-3 left-3 rounded-[9px] bg-[#061538]/88 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-[10.5px] text-[#CBD5E1] flex items-center gap-2 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
        <span>Tim SAR dihubungi lewat telepon pos (tanpa posisi di peta)</span>
      </div>

      {/* Bottom-right Legend */}
      <div className="absolute bottom-3 right-3 rounded-[9px] bg-[#061538]/88 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-[10.5px] text-[#CBD5E1] flex items-center gap-3 pointer-events-none">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t-2 border-dashed border-[#38BDF8]" />
          Dipilih
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t border-dotted border-[#94A3B8]" />
          Tidak dipilih
        </span>
      </div>
    </div>
  );
}
