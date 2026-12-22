"use client";

import React from "react";

interface FuelSpbnMapProps {
  selectedStation?: string;
  onSelectStation?: (stationName: string) => void;
  onSelectVessel?: (vesselName: string) => void;
}

export function FuelSpbnMap({
  selectedStation,
  onSelectStation,
  onSelectVessel,
}: FuelSpbnMapProps) {
  const isCilacap = selectedStation === "SPBN PPS Cilacap";
  const isLogending = selectedStation === "SPBN Logending";
  const isPangandaran = selectedStation === "SPBN Pangandaran";

  return (
    <div className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFF] overflow-hidden">
      <div className="relative w-full aspect-[16/7.4] min-h-[210px]">
        <svg
          viewBox="0 0 820 340"
          className="w-full h-full block"
          role="img"
          aria-label="Peta skematik Pelabuhan Cilacap, SPBN terdekat, dan posisi kapal di laut"
        >
          <defs>
            <linearGradient id="seaGradFuel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EFF5FF" />
              <stop offset="100%" stopColor="#DCEBFF" />
            </linearGradient>
          </defs>

          {/* Sea background */}
          <rect x="0" y="0" width="820" height="340" fill="url(#seaGradFuel)" />

          {/* Subtle nautical grid */}
          {[70, 140, 210, 280].map((y) => (
            <line
              key={`gy-${y}`}
              x1="0"
              y1={y}
              x2="820"
              y2={y}
              stroke="#C9DCFA"
              strokeWidth="1"
              strokeOpacity="0.6"
            />
          ))}
          {[120, 240, 360, 480, 600, 720].map((x) => (
            <line
              key={`gx-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="340"
              stroke="#C9DCFA"
              strokeWidth="1"
              strokeOpacity="0.6"
            />
          ))}

          {/* Coastline Pulau Jawa */}
          <path
            d="M 0 0 L 820 0 L 820 112 C 740 100 660 72 575 68 C 510 65 480 86 410 74 C 340 62 290 78 235 64 C 175 48 120 74 60 80 C 30 83 12 88 0 92 Z"
            fill="#F3F6FB"
            stroke="#D6E2F5"
            strokeWidth="1.5"
          />
          <text
            x="38"
            y="38"
            fill="#64748B"
            fontSize="12"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            PULAU JAWA
          </text>

          {/* Dashed distance paths */}
          <path
            d="M 235 64 C 245 145 270 185 375 182"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="1.4"
            strokeDasharray="5 5"
            strokeOpacity="0.7"
          />
          <path
            d="M 235 64 C 285 185 340 245 415 266"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="1.4"
            strokeDasharray="5 5"
            strokeOpacity="0.7"
          />
          <path
            d="M 592 68 C 540 108 500 130 480 144"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="1.4"
            strokeDasharray="5 5"
            strokeOpacity="0.7"
          />

          {/* Distance pills */}
          <g transform="translate(226, 128)">
            <rect width="48" height="20" rx="5" fill="#FFFFFF" stroke="#DCE5F2" />
            <text x="24" y="13.5" textAnchor="middle" fill="#1668E3" fontSize="10.5" fontWeight="700">
              32 mil
            </text>
          </g>
          <g transform="translate(328, 222)">
            <rect width="48" height="20" rx="5" fill="#FFFFFF" stroke="#DCE5F2" />
            <text x="24" y="13.5" textAnchor="middle" fill="#1668E3" fontSize="10.5" fontWeight="700">
              28 mil
            </text>
          </g>
          <g transform="translate(495, 114)">
            <rect width="48" height="20" rx="5" fill="#FFFFFF" stroke="#DCE5F2" />
            <text x="24" y="13.5" textAnchor="middle" fill="#1668E3" fontSize="10.5" fontWeight="700">
              41 mil
            </text>
          </g>

          {/* Station: Pangandaran */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectStation?.("SPBN Pangandaran")}
          >
            <circle
              cx="88"
              cy="75"
              r={isPangandaran ? 7 : 5}
              fill={isPangandaran ? "#1668E3" : "#475569"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="78" y="98" textAnchor="middle" fill="#0F172A" fontSize="11.5" fontWeight="700">
              Pangandaran
            </text>
            <text x="78" y="113" textAnchor="middle" fill="#64748B" fontSize="10.5">
              Rp 12.500/L
            </text>
          </g>

          {/* Station: PPS Cilacap (Primary) */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectStation?.("SPBN PPS Cilacap")}
          >
            <circle
              cx="235"
              cy="64"
              r={isCilacap ? 8 : 6.5}
              fill="#0B2D6B"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <rect
              x="252"
              y="50"
              width="174"
              height="26"
              rx="7"
              fill={isCilacap ? "#1668E3" : "#0B2D6B"}
            />
            <text
              x="339"
              y="67"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11"
              fontWeight="700"
            >
              PPS Cilacap · Rp 12.000/L
            </text>
          </g>

          {/* Station: Logending */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectStation?.("SPBN Logending")}
          >
            <circle
              cx="592"
              cy="68"
              r={isLogending ? 7 : 5}
              fill={isLogending ? "#1668E3" : "#475569"}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x="615" y="72" fill="#0F172A" fontSize="11.5" fontWeight="700">
              Logending
            </text>
            <text x="615" y="87" fill="#64748B" fontSize="10.5">
              Rp 12.300/L
            </text>
          </g>

          {/* Vessel: KM Samudra Jaya */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectVessel?.("KM Samudra Jaya")}
          >
            <circle cx="480" cy="146" r="6" fill="#1668E3" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="492" y="132" width="166" height="24" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
            <text x="502" y="148" fill="#0F172A" fontSize="11" fontWeight="700">
              KM Samudra Jaya · 45%
            </text>
          </g>

          {/* Vessel: KM Mutiara */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectVessel?.("KM Mutiara")}
          >
            <circle cx="378" cy="182" r="6" fill="#1668E3" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="390" y="169" width="128" height="24" rx="6" fill="#FFFFFF" stroke="#DCE5F2" />
            <text x="400" y="185" fill="#0F172A" fontSize="11" fontWeight="700">
              KM Mutiara · 38%
            </text>
          </g>

          {/* Vessel: KM Bahari 07 (Low fuel warning) */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectVessel?.("KM Bahari 07")}
          >
            <circle
              cx="415"
              cy="266"
              r="11"
              fill="#DC2626"
              fillOpacity="0.16"
              className="animate-beacon-ring"
            />
            <circle cx="415" cy="266" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="428" y="253" width="184" height="24" rx="6" fill="#FFFFFF" stroke="#FDE68A" />
            <text x="438" y="269" fill="#0F172A" fontSize="11" fontWeight="700">
              KM Bahari 07 · 22% (rendah)
            </text>
          </g>

          {/* Footer scale disclaimer */}
          <text x="16" y="324" fill="#64748B" fontSize="10.5">
            Skema peta, bukan skala navigasi
          </text>
        </svg>
      </div>
    </div>
  );
}
