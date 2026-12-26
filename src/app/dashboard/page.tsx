"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";

interface BuoyItem {
  id: string;
  location: string;
  active: boolean;
  time: string;
  bars: number;
  x: number;
  y: number;
}

const BUOYS: BuoyItem[] = [
  { id: "MA-01", location: "Pantai Selatan 1", active: true, time: "19.18", bars: 4, x: 438, y: 170 },
  { id: "MA-02", location: "Pantai Selatan 2", active: true, time: "19.18", bars: 4, x: 512, y: 108 },
  { id: "MA-03", location: "Lepas Pantai Timur", active: true, time: "19.18", bars: 3, x: 642, y: 274 },
  { id: "MA-04", location: "Lepas Pantai Barat", active: false, time: "18.30", bars: 1, x: 256, y: 318 },
  { id: "MA-05", location: "Teluk Selatan", active: true, time: "19.18", bars: 4, x: 422, y: 312 },
];

const RADAR_SHIPS = [
  { id: "KM Samudra Jaya", sub: "SOS · 2 mnt lalu", sos: true, x: 382, y: 344 },
  { id: "KM Bahari 07", sub: "Kapal · ke Selatan", sos: false, x: 294, y: 178 },
  { id: "KM Mutiara", sub: "Kapal · ke Timur", sos: false, x: 582, y: 156 },
];

interface IzinRow {
  id?: number;
  kapal: string;
  detail: string;
  diajukan: string;
  status: string;
}

interface TangkapanRow {
  id?: number;
  kapal: string;
  detail: string;
  dikirim: string;
  status: string;
}

interface BbmRow {
  id?: number;
  kapal: string;
  pelabuhan: string;
  volume: string;
  harga: string;
  bukti: string;
  tanggal: string;
  status: string;
}

interface ActivityLogRow {
  id?: number;
  waktu: string;
  aktor: string;
  aktivitas: string;
  kategori: string;
  color: string;
}

const IZIN_ROWS: IzinRow[] = [
  { id: 1, kapal: "KM Bahari 07", detail: "100 L · 6 kru", diajukan: "Hari ini 15.30", status: "Menunggu" },
  { id: 2, kapal: "KM Mutiara", detail: "150 L · 5 kru", diajukan: "Hari ini 15.10", status: "Menunggu" },
  { id: 3, kapal: "KM Nusantara", detail: "200 L · 7 kru", diajukan: "Hari ini 14.45", status: "Menunggu" },
  { id: 4, kapal: "KM Laut Biru", detail: "120 L · 5 kru", diajukan: "Hari ini 13.40", status: "Menunggu" },
];

const TANGKAPAN_ROWS: TangkapanRow[] = [
  { id: 1, kapal: "KM Samudra Jaya", detail: "124 kg · 3 tangki", dikirim: "Hari ini 18.20", status: "Tercatat" },
  { id: 2, kapal: "KM Bahari 07", detail: "96 kg · 2 tangki", dikirim: "Hari ini 17.50", status: "Tercatat" },
  { id: 3, kapal: "KM Mutiara", detail: "78 kg · 2 tangki", dikirim: "Hari ini 16.40", status: "Perlu koreksi" },
  { id: 4, kapal: "KM Laut Biru", detail: "84 kg · 2 tangki", dikirim: "Kemarin 21.15", status: "Tercatat" },
];

const BBM_ROWS: BbmRow[] = [
  {
    id: 1,
    kapal: "KM Nusantara",
    pelabuhan: "Pel. Pekalongan",
    volume: "500 L",
    harga: "Rp 3,4 jt",
    bukti: "Ada",
    tanggal: "Hari ini 14.20",
    status: "Perlu verifikasi",
  },
  {
    id: 2,
    kapal: "KM Laut Biru",
    pelabuhan: "Pel. Tegal",
    volume: "410 L",
    harga: "Rp 2,8 jt",
    bukti: "Ada",
    tanggal: "Kemarin 20.15",
    status: "Terverifikasi",
  },
  {
    id: 3,
    kapal: "KM Bahari 07",
    pelabuhan: "Pel. Tegal",
    volume: "320 L",
    harga: "Rp 2,2 jt",
    bukti: "Ada",
    tanggal: "Kemarin 16.40",
    status: "Terverifikasi",
  },
  {
    id: 4,
    kapal: "KM Mutiara",
    pelabuhan: "Pel. Pekalongan",
    volume: "300 L",
    harga: "Rp 2,0 jt",
    bukti: "Ada",
    tanggal: "2 hari lalu",
    status: "Terverifikasi",
  },
];

const LOG_ROWS: ActivityLogRow[] = [
  { waktu: "19.16", aktor: "Sistem", aktivitas: "SOS diterima dari KM Samudra Jaya via MA-02", kategori: "SOS", color: "text-[#DC2626]" },
  { waktu: "18.30", aktor: "Sistem", aktivitas: "Mercusuar MA-04 tidak terlaporkan", kategori: "Sinyal", color: "text-[#2563EB]" },
  { waktu: "16.20", aktor: "Nahkoda Hadi", aktivitas: "Laporan KM Bahari 07 dikirim dan dikunci", kategori: "Laporan", color: "text-[#2563EB]" },
  { waktu: "14.45", aktor: "Nahkoda Rizal", aktivitas: "Izin berlayar KM Mutiara diajukan", kategori: "Izin", color: "text-[#2563EB]" },
  { waktu: "12.15", aktor: "Kru KM Nusantara", aktivitas: "Isi BBM 500 L di Pelabuhan Pekalongan", kategori: "BBM", color: "text-[#2563EB]" },
  { waktu: "10.30", aktor: "Admin", aktivitas: "Izin berlayar KM Laut Biru disetujui", kategori: "Izin", color: "text-[#2563EB]" },
];

const CATCH_SERIES: Record<"7h" | "30h" | "3b", { labels: string[]; values: number[] }> = {
  "7h": {
    labels: ["2 Des", "3 Des", "4 Des", "5 Des", "6 Des", "7 Des", "8 Des"],
    values: [84, 98, 72, 124, 105, 96, 140],
  },
  "30h": {
    labels: ["M1", "M2", "M3", "M4", "M5", "M6", "M7"],
    values: [110, 125, 118, 134, 129, 142, 151],
  },
  "3b": {
    labels: ["Okt 1", "Okt 2", "Nov 1", "Nov 2", "Nov 3", "Des 1", "Des 2"],
    values: [95, 112, 104, 132, 121, 138, 145],
  },
};

const FINANCE_SERIES: Record<
  "bulanan" | "3bulan" | "tahunan",
  { labels: string[]; income: number[]; cost: number[] }
> = {
  bulanan: {
    labels: ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4"],
    income: [18.5, 21.2, 22.6, 23.9],
    cost: [15.1, 15.3, 15.2, 15.4],
  },
  "3bulan": {
    labels: ["Okt", "Nov", "Des", "Proy"],
    income: [68.4, 77.5, 86.2, 91.0],
    cost: [52.0, 56.4, 61.3, 62.0],
  },
  tahunan: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    income: [215, 240, 268, 290],
    cost: [175, 188, 196, 205],
  },
};

function SparklineSvg({ points, id }: { points: number[]; id: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points.map((v, i) => {
    const x = (i / (points.length - 1)) * 108 + 6;
    const y = 34 - ((v - min) / (max - min || 1)) * 22;
    return [x, y] as const;
  });
  const line = coords
    .map(([x, y], i) => (i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`))
    .join(" ");
  const area = `${line} L ${coords[coords.length - 1][0]} 42 L ${coords[0][0]} 42 Z`;
  const last = coords[coords.length - 1];

  return (
    <svg viewBox="0 0 120 44" className="w-[106px] h-[38px] shrink-0 overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1668E3" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#1668E3" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="#1668E3" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="2.8" fill="#FFFFFF" stroke="#1668E3" strokeWidth="1.8" />
    </svg>
  );
}

function ShipMiniIcon() {
  return (
    <svg
      className="w-3.5 h-3.5 text-[#1668E3] shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
      <path d="M12 4.5v11" />
      <path d="M12 5.5l6.5 7.5H12" />
    </svg>
  );
}

export default function DashboardPage() {
  const [buoys, setBuoys] = useState<BuoyItem[]>(BUOYS);
  const [izinRows, setIzinRows] = useState<IzinRow[]>(IZIN_ROWS);
  const [tangkapanRows, setTangkapanRows] = useState<TangkapanRow[]>(TANGKAPAN_ROWS);
  const [bbmRows, setBbmRows] = useState<BbmRow[]>(BBM_ROWS);
  const [logRows, setLogRows] = useState<ActivityLogRow[]>(LOG_ROWS);
  const [selectedRadarTarget, setSelectedRadarTarget] = useState("KM Samudra Jaya");
  const [selectedShip, setSelectedShip] = useState("KM Samudra Jaya");
  const [mapZoom, setMapZoom] = useState(1);
  const [layers, setLayers] = useState({
    kapal: true,
    rute: true,
    zona: true,
    cuaca: false,
  });
  const [catchRange, setCatchRange] = useState<"7h" | "30h" | "3b">("7h");
  const [financeRange, setFinanceRange] = useState<"bulanan" | "3bulan" | "tahunan">("bulanan");

  async function loadDashboard() {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        buoys?: BuoyItem[];
        izinRows?: IzinRow[];
        tangkapanRows?: TangkapanRow[];
        bbmRows?: BbmRow[];
        logRows?: ActivityLogRow[];
      };
      if (!data.ok) return;
      if (Array.isArray(data.buoys) && data.buoys.length > 0) setBuoys(data.buoys);
      if (Array.isArray(data.izinRows) && data.izinRows.length > 0) setIzinRows(data.izinRows);
      if (Array.isArray(data.tangkapanRows) && data.tangkapanRows.length > 0) {
        setTangkapanRows(data.tangkapanRows);
      }
      if (Array.isArray(data.bbmRows) && data.bbmRows.length > 0) setBbmRows(data.bbmRows);
      if (Array.isArray(data.logRows) && data.logRows.length > 0) setLogRows(data.logRows);
    } catch {
      // Keep fallback data if DB is unreachable
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            buoys?: BuoyItem[];
            izinRows?: IzinRow[];
            tangkapanRows?: TangkapanRow[];
            bbmRows?: BbmRow[];
            logRows?: ActivityLogRow[];
          } | null
        ) => {
          if (!active || !data?.ok) return;
          if (Array.isArray(data.buoys) && data.buoys.length > 0) setBuoys(data.buoys);
          if (Array.isArray(data.izinRows) && data.izinRows.length > 0) setIzinRows(data.izinRows);
          if (Array.isArray(data.tangkapanRows) && data.tangkapanRows.length > 0) {
            setTangkapanRows(data.tangkapanRows);
          }
          if (Array.isArray(data.bbmRows) && data.bbmRows.length > 0) setBbmRows(data.bbmRows);
          if (Array.isArray(data.logRows) && data.logRows.length > 0) setLogRows(data.logRows);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function updateDashboardItem(
    type: "permit" | "catch" | "fuel",
    id: number | undefined,
    status: string,
    vesselName: string
  ) {
    if (!id) return;
    const res = await fetch("/api/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, status, vesselName }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  }

  const waitingPermitsCount = izinRows.filter((r) => r.status === "Menunggu").length;
  const pendingFuelCount = bbmRows.filter((r) => r.status === "Perlu verifikasi").length;

  const catchData = CATCH_SERIES[catchRange];
  const catchMax = 160;
  const catchPts = catchData.values.map((v, i) => ({
    x: 42 + (i / (catchData.values.length - 1)) * 498,
    y: 122 - (v / catchMax) * 96,
    label: catchData.labels[i],
    value: v,
  }));
  const catchLinePath = catchPts
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");
  const catchAreaPath = `${catchLinePath} L ${catchPts[catchPts.length - 1].x} 122 L ${catchPts[0].x} 122 Z`;

  const finData = FINANCE_SERIES[financeRange];
  const finMax = financeRange === "bulanan" ? 30 : financeRange === "3bulan" ? 100 : 320;
  const finIncomePts = finData.income.map((v, i) => ({
    x: 52 + (i / (finData.income.length - 1)) * 484,
    y: 122 - (v / finMax) * 96,
    label: finData.labels[i],
    value: v,
  }));
  const finCostPts = finData.cost.map((v, i) => ({
    x: 52 + (i / (finData.cost.length - 1)) * 484,
    y: 122 - (v / finMax) * 96,
  }));
  const finIncomePath = finIncomePts
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");
  const finAreaPath = `${finIncomePath} L ${finIncomePts[finIncomePts.length - 1].x} 122 L ${finIncomePts[0].x} 122 Z`;
  const finCostPath = finCostPts
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");

  return (
    <AdminShell
      title="Dashboard"
      dateTimeText="Selasa, 8 Desember 2026 · 19.18"
      activeHref="/dashboard"
    >
      <div className="space-y-5">
        {/* Greeting Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
              Selamat datang, Admin
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Ringkasan aktivitas pelabuhan dan armada hari ini.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-[#1668E3] text-[10.5px] font-bold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#1668E3]" />
            <span>SISTEM ONLINE</span>
          </span>
        </div>

        {/* PERLU PERHATIAN SEGERA */}
        <section id="sos-insiden" aria-label="Perlu Perhatian Segera" className="space-y-2.5">
          <p className="text-[10px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
            PERLU PERHATIAN SEGERA
          </p>

          <div className="grid grid-cols-1 xl:grid-cols-[45fr_55fr] gap-4 items-stretch">
            {/* Left SOS Card */}
            <div className="card-interactive rounded-[14px] bg-[#FFF5F5] border border-[#FECACA] p-4 sm:p-5 flex items-center gap-4">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-[#FEE2E2] animate-sos-pulse" />
                <span className="relative w-11 h-11 rounded-full bg-[#DC2626] text-white text-[11px] font-extrabold tracking-wider flex items-center justify-center shadow-sm">
                  SOS
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[10px] font-bold tracking-wide">
                    SOS AKTIF · SINYAL
                  </span>
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Insiden 1 dari 1
                  </span>
                </div>

                <h3 className="text-[18px] font-bold text-[#0F172A] mt-1.5 leading-snug">
                  KM Samudra Jaya
                </h3>
                <p className="text-[12px] text-[#475569] mt-0.5">
                  Nahkoda Budi · 5 kru · Perairan Selatan Cilacap
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Posisi 7°48&apos; S, 109°02&apos; T · via Mercusuar Apung 02 · 2 menit lalu
                </p>

                <div className="flex flex-wrap items-center gap-2.5 mt-3.5">
                  <Link
                    href="/sos-insiden/INS-0128"
                    className="h-[34px] px-4 rounded-[8px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-semibold inline-flex items-center transition-all active:scale-[0.98]"
                  >
                    Tangani Insiden
                  </Link>
                  <Link
                    href="/radar-kapal"
                    className="h-[34px] px-4 rounded-[8px] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-[12px] font-semibold inline-flex items-center transition-all active:scale-[0.98]"
                  >
                    Lihat di Radar
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Weather & Wave Gradient Card */}
            <div className="rounded-[14px] bg-gradient-to-r from-[#07266B] via-[#1346AD] to-[#2B66D1] p-4 sm:p-5 text-white relative overflow-hidden flex flex-col justify-between">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center relative z-10">
                <div className="md:col-span-5 space-y-2.5">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.07em] uppercase text-white/75">
                      CUACA &amp; GELOMBANG
                    </p>
                    <p className="text-[12px] text-white/90 mt-0.5">
                      Perairan Selatan · Cilacap
                    </p>
                  </div>

                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[36px] font-bold leading-none tracking-tight">
                      1,8
                    </span>
                    <span className="text-[14px] font-semibold text-white/85">
                      m
                    </span>
                  </div>

                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/15 text-[11px] font-medium">
                      ● Gelombang sedang
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5">
                      <p className="text-[10px] text-white/70">Angin</p>
                      <p className="text-[12px] font-bold mt-0.5">12 kn</p>
                    </div>
                    <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5">
                      <p className="text-[10px] text-white/70">Jarak Pandang</p>
                      <p className="text-[12px] font-bold mt-0.5">8 km</p>
                    </div>
                    <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5">
                      <p className="text-[10px] text-white/70">Suhu Laut</p>
                      <p className="text-[12px] font-bold mt-0.5">28°C</p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col justify-between h-full">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.07em] uppercase text-white/75">
                        PERKIRAAN GELOMBANG 12 JAM
                      </p>
                      <span className="inline-flex items-center mt-1.5 px-3 py-1 rounded-full bg-white text-[#0D3B9E] text-[11px] font-bold shadow-sm">
                        Puncak 2,4 m pukul 01.00
                      </span>
                    </div>

                    <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <svg className="w-9 h-9 text-white/95" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6.5 19h11a4.5 4.5 0 0 0 .8-8.93A6.01 6.01 0 0 0 6.72 8.28 4 4 0 0 0 6.5 19Z" />
                      </svg>
                    </div>
                  </div>

                  {/* Smooth Wave Curve */}
                  <svg viewBox="0 0 360 112" className="w-full h-[108px] mt-2 overflow-visible">
                    <defs>
                      <linearGradient id="wave-curve-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 24 62 C 56 58, 72 48, 88 46 C 110 43, 128 28, 152 28 C 176 28, 192 50, 214 56 C 236 62, 256 68, 276 72 C 296 76, 316 78, 336 80 L 336 96 L 24 96 Z"
                      fill="url(#wave-curve-fill)"
                    />
                    <path
                      d="M 24 62 C 56 58, 72 48, 88 46 C 110 43, 128 28, 152 28 C 176 28, 192 50, 214 56 C 236 62, 256 68, 276 72 C 296 76, 316 78, 336 80"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {[
                      { x: 24, y: 62, val: "1,8 m", t: "19.00", peak: false },
                      { x: 88, y: 46, val: "2,1 m", t: "22.00", peak: false },
                      { x: 152, y: 28, val: "2,4 m", t: "01.00", peak: true },
                      { x: 214, y: 56, val: "1,9 m", t: "04.00", peak: false },
                      { x: 276, y: 72, val: "1,5 m", t: "07.00", peak: false },
                      { x: 336, y: 80, val: "1,4 m", t: "10.00", peak: false },
                    ].map((pt) => (
                      <g key={pt.t}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={pt.peak ? 4 : 2.8}
                          fill={pt.peak ? "#FFFFFF" : "#1B52BE"}
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 10}
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="9.5"
                          fontWeight={pt.peak ? "700" : "500"}
                        >
                          {pt.val}
                        </text>
                        <text
                          x={pt.x}
                          y="108"
                          textAnchor="middle"
                          fill="rgba(255,255,255,0.75)"
                          fontSize="9"
                        >
                          {pt.t}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* 4 KPI Sparkline Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pt-1.5">
            {[
              {
                label: "Kapal Berlayar",
                value: "3",
                sub: "dari 8 kapal terdaftar",
                pts: [18, 22, 22, 34, 24, 34, 34],
                id: "sp-1",
              },
              {
                label: "Menunggu Izin",
                value: "4",
                sub: "pengajuan hari ini",
                pts: [14, 24, 16, 26, 20, 34, 28],
                id: "sp-2",
              },
              {
                label: "Laporan Masuk",
                value: "7",
                sub: "tangkapan & bongkar hari ini",
                pts: [16, 26, 20, 30, 22, 31, 36],
                id: "sp-3",
              },
              {
                label: "Mercusuar Apung",
                value: "5/6",
                sub: "1 tidak terpantau",
                pts: [12, 34, 34, 34, 16, 34, 14],
                id: "sp-4",
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-[14px] bg-white border border-[#E8EDF5] px-4 py-3 flex items-center justify-between gap-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div>
                  <p className="text-[11.5px] font-medium text-[#64748B]">
                    {kpi.label}
                  </p>
                  <p className="text-[22px] font-bold text-[#0F172A] leading-tight mt-0.5">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">{kpi.sub}</p>
                </div>
                <SparklineSvg points={kpi.pts} id={kpi.id} />
              </div>
            ))}
          </div>
        </section>

        {/* MERCUSUAR APUNG */}
        <section id="mercusuar-apung" aria-label="Mercusuar Apung" className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
              MERCUSUAR APUNG
            </p>
            <Link
              href="/mercusuar-apung"
              className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
            >
              Kelola Mercusuar
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {buoys.map((buoy) => (
              <Link
                key={buoy.id}
                href={`/mercusuar-apung/${buoy.id}`}
                className="card-interactive block rounded-[12px] bg-white border border-[#E8EDF5] px-3.5 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-1 w-2.5 h-2.5 rotate-45 rounded-[2px] shrink-0 ${
                        buoy.active
                          ? "bg-[#1668E3]"
                          : "border-2 border-[#94A3B8] bg-white"
                      }`}
                    />
                    <div>
                      <p className="text-[13px] font-bold text-[#0F172A] leading-none">
                        {buoy.id}
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-1">
                        {buoy.location}
                      </p>
                    </div>
                  </div>

                  {/* Signal Strength Bars */}
                  <div className="flex items-end gap-[2px] h-3.5 pt-0.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className={`w-[2.5px] rounded-full ${
                          buoy.active && lvl <= buoy.bars
                            ? "bg-[#1668E3]"
                            : "bg-[#CBD5E1]"
                        }`}
                        style={{ height: `${lvl * 3 + 2}px` }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                      buoy.active
                        ? "bg-[#EFF6FF] text-[#1668E3]"
                        : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {buoy.active ? "Aktif" : "Tidak terpantau"}
                  </span>
                  <span className="text-[11px] text-[#94A3B8] tabular-nums">
                    {buoy.time}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* PEMANTAUAN HARIAN */}
        <section aria-label="Pemantauan Harian" className="space-y-4">
          <p className="text-[10.5px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
            PEMANTAUAN HARIAN
          </p>

          {/* Radar Kapal */}
          <div
            id="radar-kapal"
            className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  Radar Kapal
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1668E3]" />
                  <span>LIVE RADAR</span>
                </span>
              </div>
              <p className="text-[11.5px] text-[#64748B]">
                Pusat: Pelabuhan Cilacap · Jangkauan 80 km
              </p>
            </div>

            <div className="relative rounded-[14px] overflow-hidden bg-gradient-to-b from-[#041231] to-[#082258] border border-[#0F2C6B] h-[420px]">
              {/* Top-left floating label */}
              <div className="absolute top-3.5 left-3.5 z-20 rounded-xl bg-[#071D4B]/80 border border-white/10 px-3.5 py-2 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#93C5FD]">
                  RADAR KAPAL
                </p>
                <p className="text-[11px] text-white/85 mt-0.5">
                  Cilacap · Jangkauan 80 km · 6 mercusuar
                </p>
              </div>

              {/* Exact /ui/Radar.png background reticle + interactive SVG sweep and markers */}
              <div className="w-full h-full pr-0 lg:pr-[240px]">
                <div className="relative w-full h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/ui/Radar.png"
                    alt="Reticle Radar Kapal"
                    className="pointer-events-none select-none absolute inset-0 w-full h-full object-contain opacity-45"
                  />

                  <svg
                    viewBox="0 0 800 420"
                    className="w-full h-full relative z-10"
                    role="img"
                    aria-label="Radar pemantauan kapal dan mercusuar apung Cilacap"
                  >
                  <defs>
                    <linearGradient id="radar-cone" x1="50%" y1="50%" x2="80%" y2="0%">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  <g stroke="#38BDF8" strokeOpacity="0.22" fill="none">
                    <circle cx="400" cy="210" r="65" />
                    <circle cx="400" cy="210" r="125" />
                    <circle cx="400" cy="210" r="185" />
                    <circle cx="400" cy="210" r="245" />
                    <line x1="120" y1="210" x2="680" y2="210" />
                    <line x1="400" y1="10" x2="400" y2="410" />
                  </g>

                  {/* Rotating Sweep Cone */}
                  <g
                    className="animate-radar-sweep"
                    style={{ transformOrigin: "400px 210px" }}
                  >
                    <path
                      d="M400 210 L400 20 A190 190 0 0 1 535 76 Z"
                      fill="url(#radar-cone)"
                    />
                    <line
                      x1="400"
                      y1="210"
                      x2="400"
                      y2="20"
                      stroke="#7DD3FC"
                      strokeOpacity="0.7"
                      strokeWidth="1.4"
                    />
                  </g>

                  {/* Center Origin */}
                  <circle cx="400" cy="210" r="4" fill="#FFFFFF" />

                  {/* Buoy markers */}
                  {BUOYS.map((b) => {
                    const isSelected = selectedRadarTarget === b.id || selectedRadarTarget === b.location;
                    return (
                      <g
                        key={b.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedRadarTarget(b.id)}
                      >
                        <rect
                          x={b.x - 4}
                          y={b.y - 4}
                          width="8"
                          height="8"
                          transform={`rotate(45 ${b.x} ${b.y})`}
                          fill={b.active ? "#38BDF8" : "#64748B"}
                          stroke={isSelected ? "#FFFFFF" : "#071D4B"}
                          strokeWidth="1.5"
                        />
                        <text
                          x={b.x + 10}
                          y={b.y + 3}
                          fill="#CBD5E1"
                          fontSize="9.5"
                          fontWeight="600"
                        >
                          {b.id}
                        </text>
                      </g>
                    );
                  })}

                  {/* Ship markers */}
                  {RADAR_SHIPS.map((s) => {
                    const isSelected = selectedRadarTarget === s.id;
                    if (s.sos) {
                      return (
                        <g
                          key={s.id}
                          className="cursor-pointer"
                          onClick={() => setSelectedRadarTarget(s.id)}
                        >
                          <circle cx={s.x} cy={s.y} r="18" fill="#EF4444" fillOpacity="0.25" />
                          <circle cx={s.x} cy={s.y} r="10" fill="#EF4444" fillOpacity="0.45" />
                          <circle cx={s.x} cy={s.y} r="5.5" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
                          <rect
                            x={s.x + 12}
                            y={s.y - 10}
                            width="116"
                            height="20"
                            rx="10"
                            fill="#DC2626"
                          />
                          <text
                            x={s.x + 21}
                            y={s.y + 3.5}
                            fill="#FFFFFF"
                            fontSize="9.5"
                            fontWeight="700"
                          >
                            SOS · {s.id}
                          </text>
                        </g>
                      );
                    }
                    return (
                      <g
                        key={s.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedRadarTarget(s.id)}
                      >
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r="7"
                          fill="#38BDF8"
                          fillOpacity="0.25"
                        />
                        <circle
                          cx={s.x}
                          cy={s.y}
                          r="4.2"
                          fill="#FFFFFF"
                          stroke={isSelected ? "#FACC15" : "#38BDF8"}
                          strokeWidth="1.5"
                        />
                        <rect
                          x={s.x + 9}
                          y={s.y - 9}
                          width={s.id.length * 6.2 + 12}
                          height="18"
                          rx="9"
                          fill="#0B2457"
                          stroke="#38BDF8"
                          strokeOpacity="0.55"
                        />
                        <text
                          x={s.x + 15}
                          y={s.y + 3}
                          fill="#F8FAFC"
                          fontSize="9.5"
                          fontWeight="600"
                        >
                          {s.id}
                        </text>
                      </g>
                    );
                  })}
                  </svg>
                </div>
              </div>

              {/* Right DAFTAR TERPANTAU (8) overlay panel */}
              <div className="hidden lg:flex flex-col absolute top-3.5 right-3.5 bottom-3.5 w-[236px] rounded-xl bg-[#071B47]/85 border border-white/10 p-3.5 text-white backdrop-blur-sm z-20">
                <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.06em] uppercase text-[#93C5FD] pb-2.5 border-b border-white/10">
                  <span>DAFTAR TERPANTAU (8)</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[9px]">
                    8
                  </span>
                </div>

                <ul className="mt-2 space-y-1.5 overflow-y-auto flex-1 pr-1">
                  {[
                    { name: "KM Samudra Jaya", sub: "SOS · 2 mnt lalu", dot: "bg-[#EF4444]" },
                    { name: "KM Bahari 07", sub: "Kapal · ke Selatan", dot: "bg-[#38BDF8]" },
                    { name: "KM Mutiara", sub: "Kapal · ke Timur", dot: "bg-[#38BDF8]" },
                    { name: "Pantai Selatan 1", sub: "MA-01 · Aktif", dot: "bg-[#38BDF8]" },
                    { name: "Pantai Selatan 2", sub: "MA-02 · Aktif", dot: "bg-[#38BDF8]" },
                    { name: "Lepas Pantai Timur", sub: "MA-03 · Aktif", dot: "bg-[#38BDF8]" },
                    { name: "Lepas Pantai Barat", sub: "MA-04 · Tidak terpantau", dot: "bg-[#64748B]" },
                    { name: "Teluk Selatan", sub: "MA-05 · Aktif", dot: "bg-[#38BDF8]" },
                  ].map((item) => {
                    const active = selectedRadarTarget === item.name;
                    return (
                      <li key={item.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedRadarTarget(item.name)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg flex items-start gap-2 transition-colors ${
                            active ? "bg-white/15" : "hover:bg-white/10"
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.dot}`} />
                          <div className="min-w-0">
                            <p className="text-[11.5px] font-semibold text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-white/65 truncate">
                              {item.sub}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* 4 Radar Summary Strip Boxes */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "SOS aktif", val: "1", cls: "text-[#DC2626]" },
                { label: "Kapal terpantau", val: "3", cls: "text-[#0F172A]" },
                { label: "Mercusuar aktif", val: "5/6", cls: "text-[#0F172A]" },
                { label: "Update terakhir", val: "19.18", cls: "text-[#0F172A]" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3.5 py-2 flex items-center justify-between"
                >
                  <span className="text-[11px] text-[#64748B]">{s.label}</span>
                  <span className={`text-[13.5px] font-bold tabular-nums ${s.cls}`}>
                    {s.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Maps */}
          <div
            id="live-maps"
            className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-[15px] font-bold text-[#0F172A]">
                  Live Maps
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                  <span>LIVE</span>
                </span>
              </div>
              <p className="text-[11.5px] font-medium text-[#1668E3]">
                Seluruh kapal berlayar · klik kapal untuk detail
              </p>
            </div>

            <div className="relative rounded-[14px] overflow-hidden border border-[#DCE8F8] bg-gradient-to-b from-[#DCEAFB] via-[#E8F1FD] to-[#F3F8FE] h-[340px]">
              {/* Top-left layer chips */}
              <div className="absolute top-3.5 left-3.5 z-20 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: "kapal", label: "Kapal" },
                    { key: "rute", label: "Rute" },
                    { key: "zona", label: "Zona" },
                    { key: "cuaca", label: "Cuaca" },
                  ] as const
                ).map((chip) => {
                  const active = layers[chip.key];
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() =>
                        setLayers((prev) => ({
                          ...prev,
                          [chip.key]: !prev[chip.key],
                        }))
                      }
                      className={`h-[26px] px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                        active
                          ? "bg-white border-[#BFDBFE] text-[#1668E3] shadow-xs"
                          : "bg-white/75 border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          active ? "bg-[#1668E3]" : "bg-[#94A3B8]"
                        }`}
                      />
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom-left zoom controls */}
              <div className="absolute bottom-3.5 left-3.5 z-20 flex flex-col rounded-lg overflow-hidden border border-[#CBD5E1] bg-white shadow-xs">
                <button
                  type="button"
                  aria-label="Perbesar peta"
                  onClick={() => setMapZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                  className="w-7 h-7 text-[14px] font-bold text-[#334155] hover:bg-[#F8FAFC] border-b border-[#E2E8F0]"
                >
                  +
                </button>
                <button
                  type="button"
                  aria-label="Perkecil peta"
                  onClick={() => setMapZoom((z) => Math.max(0.9, Number((z - 0.1).toFixed(2))))}
                  className="w-7 h-7 text-[14px] font-bold text-[#334155] hover:bg-[#F8FAFC]"
                >
                  -
                </button>
              </div>

              {/* Map SVG */}
              <div className="w-full h-full pr-0 lg:pr-[260px]">
                <svg
                  viewBox="0 0 760 340"
                  className="w-full h-full"
                  role="img"
                  aria-label="Peta live sebaran kapal berlayar"
                >
                  {/* Subtle grid lines */}
                  <g stroke="#CBD5E1" strokeOpacity="0.35" strokeWidth="1">
                    {[95, 190, 285, 380, 475, 570, 665].map((vx) => (
                      <line key={vx} x1={vx} y1="0" x2={vx} y2="340" />
                    ))}
                  </g>

                  {/* Coastline Top Strip */}
                  <path
                    d="M0 0 L760 0 L760 74 Q640 50 510 56 Q370 62 240 44 Q110 30 0 48 Z"
                    fill="#D3E4F8"
                    stroke="#93C5FD"
                    strokeOpacity="0.6"
                  />

                  <g
                    style={{
                      transform: `scale(${mapZoom})`,
                      transformOrigin: "360px 170px",
                      transition: "transform 250ms ease",
                    }}
                  >
                    {/* Weather tint if toggled */}
                    {layers.cuaca && (
                      <ellipse
                        cx="430"
                        cy="230"
                        rx="190"
                        ry="85"
                        fill="#3B82F6"
                        fillOpacity="0.09"
                      />
                    )}

                    {/* Danger zone */}
                    {layers.zona && (
                      <g>
                        <ellipse
                          cx="615"
                          cy="132"
                          rx="85"
                          ry="44"
                          fill="#FCA5A5"
                          fillOpacity="0.22"
                          stroke="#EF4444"
                          strokeDasharray="4 3"
                          strokeWidth="1.2"
                        />
                        <text
                          x="615"
                          y="136"
                          textAnchor="middle"
                          fill="#DC2626"
                          fontSize="10"
                          fontWeight="600"
                        >
                          Zona Bahaya
                        </text>
                      </g>
                    )}

                    {/* Pelabuhan Cilacap Origin */}
                    <circle cx="290" cy="54" r="9" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="304" y="45" width="96" height="19" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                    <text x="312" y="58" fill="#0F172A" fontSize="9.5" fontWeight="700">
                      Pelabuhan Cilacap
                    </text>

                    {/* Routes */}
                    {layers.rute && (
                      <g fill="none" strokeWidth="1.4" strokeDasharray="4 4">
                        <path d="M290 54 L232 184" stroke="#3B82F6" />
                        <path d="M290 54 L434 252" stroke="#EF4444" />
                        <path d="M290 54 L592 152" stroke="#3B82F6" />
                      </g>
                    )}

                    {/* Perairan Selatan tag */}
                    <rect x="320" y="294" width="110" height="22" rx="11" fill="#FFFFFF" stroke="#E2E8F0" />
                    <text x="375" y="308" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">
                      Perairan Selatan
                    </text>

                    {/* Vessels */}
                    {layers.kapal && (
                      <>
                        {/* KM Bahari 07 */}
                        <g className="cursor-pointer" onClick={() => setSelectedShip("KM Bahari 07")}>
                          <circle cx="232" cy="184" r="6" fill="#1668E3" stroke="#FFFFFF" strokeWidth="2" />
                          <rect x="242" y="175" width="76" height="18" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                          <text x="249" y="187" fill="#0F172A" fontSize="9.5" fontWeight="700">
                            KM Bahari 07
                          </text>
                        </g>

                        {/* KM Mutiara */}
                        <g className="cursor-pointer" onClick={() => setSelectedShip("KM Mutiara")}>
                          <circle cx="592" cy="152" r="6" fill="#1668E3" stroke="#FFFFFF" strokeWidth="2" />
                          <rect x="602" y="143" width="66" height="18" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                          <text x="609" y="155" fill="#0F172A" fontSize="9.5" fontWeight="700">
                            KM Mutiara
                          </text>
                        </g>

                        {/* KM Samudra Jaya SOS */}
                        <g className="cursor-pointer" onClick={() => setSelectedShip("KM Samudra Jaya")}>
                          <circle cx="434" cy="252" r="18" fill="#EF4444" fillOpacity="0.18" />
                          <circle cx="434" cy="252" r="7.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
                          <rect x="446" y="242" width="108" height="20" rx="6" fill="#DC2626" />
                          <text x="454" y="255" fill="#FFFFFF" fontSize="9.5" fontWeight="700">
                            SOS · KM Samudra Jaya
                          </text>
                        </g>
                      </>
                    )}
                  </g>

                  {/* Bottom-right scale & compass inside map area */}
                  <g transform="translate(532, 294)">
                    <text x="30" y="0" textAnchor="middle" fill="#475569" fontSize="9" fontWeight="600">
                      50 km
                    </text>
                    <line x1="0" y1="6" x2="60" y2="6" stroke="#475569" strokeWidth="1.5" />
                    <line x1="0" y1="2" x2="0" y2="10" stroke="#475569" strokeWidth="1.5" />
                    <line x1="60" y1="2" x2="60" y2="10" stroke="#475569" strokeWidth="1.5" />
                  </g>
                  <g transform="translate(628, 296)">
                    <circle cx="0" cy="0" r="12" fill="#FFFFFF" stroke="#CBD5E1" />
                    <text x="0" y="-14" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="700">
                      U
                    </text>
                    <polygon points="0,-7 2.5,0 -2.5,0" fill="#DC2626" />
                    <polygon points="0,7 2.5,0 -2.5,0" fill="#94A3B8" />
                  </g>
                </svg>
              </div>

              {/* Right KAPAL BERLAYAR (3) floating list card */}
              <div className="hidden lg:flex flex-col absolute top-3.5 right-3.5 bottom-3.5 w-[244px] rounded-xl bg-white/95 border border-[#E2E8F0] p-3.5 shadow-sm z-20">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#F1F5F9]">
                  <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#64748B]">
                    KAPAL BERLAYAR (3)
                  </p>
                  <span className="text-[11px] font-bold text-[#94A3B8]">›</span>
                </div>

                <ul className="mt-2.5 space-y-2 overflow-y-auto flex-1">
                  {[
                    {
                      name: "KM Samudra Jaya",
                      sub: "SOS AKTIF",
                      time: "2 mnt lalu",
                      sos: true,
                    },
                    {
                      name: "KM Bahari 07",
                      sub: "Dalam jangkauan",
                      time: "19.15",
                      sos: false,
                    },
                    {
                      name: "KM Mutiara",
                      sub: "Dalam jangkauan",
                      time: "19.16",
                      sos: false,
                    },
                  ].map((ship) => {
                    const isSelected = selectedShip === ship.name;
                    return (
                      <li key={ship.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedShip(ship.name)}
                          className={`w-full text-left rounded-xl p-2.5 border transition-colors ${
                            ship.sos
                              ? "bg-[#FFF5F5] border-[#FECACA]"
                              : isSelected
                              ? "bg-[#EFF6FF] border-[#BFDBFE]"
                              : "bg-[#FAFBFD] border-[#F1F5F9] hover:border-[#CBD5E1]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#0F172A]">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  ship.sos ? "bg-[#DC2626]" : "bg-[#1668E3]"
                                }`}
                              />
                              <span>{ship.name}</span>
                            </span>
                            <span className="text-[10px] text-[#94A3B8]">
                              {ship.time}
                            </span>
                          </div>
                          <p
                            className={`text-[10.5px] font-semibold mt-0.5 pl-3.5 ${
                              ship.sos ? "text-[#DC2626]" : "text-[#64748B]"
                            }`}
                          >
                            {ship.sub}
                          </p>
                          <p className="text-[10.5px] font-semibold text-[#1668E3] mt-1 pl-3.5">
                            Lihat detail kapal ›
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* 4 Live Map Summary Strip Boxes */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Kapal berlayar", val: "3" },
                { label: "Dalam jangkauan mercusuar", val: "2 dari 3" },
                { label: "Rata-rata kecepatan", val: "6,4 knot" },
                { label: "Update posisi terakhir", val: "19.18" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3.5 py-2 flex items-center justify-between"
                >
                  <span className="text-[11.5px] text-[#64748B]">{s.label}</span>
                  <span className="text-[13.5px] font-bold text-[#0F172A] tabular-nums">
                    {s.val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PELAYARAN DAN LAPORAN */}
        <section id="pelayaran" aria-label="Pelayaran dan Laporan" className="space-y-4">
          <p className="text-[10.5px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
            PELAYARAN DAN LAPORAN
          </p>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {/* Izin Berlayar Menunggu */}
            <div
              id="izin-berlayar"
              className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Izin Berlayar Menunggu
                </h3>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                    {waitingPermitsCount} menunggu
                  </span>
                  <Link
                    href="/izin-berlayar"
                    className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Buka Izin Berlayar
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      <th className="py-2 px-3 rounded-l-lg">KAPAL</th>
                      <th className="py-2 px-2">BBM · KRU</th>
                      <th className="py-2 px-2">DIAJUKAN</th>
                      <th className="py-2 px-2">STATUS</th>
                      <th className="py-2 px-3 text-right rounded-r-lg">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {izinRows.map((row) => (
                      <tr key={row.kapal} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <ShipMiniIcon />
                            <span>{row.kapal}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-[#64748B] whitespace-nowrap">
                          {row.detail}
                        </td>
                        <td className="py-2.5 px-2 text-[#64748B] whitespace-nowrap">
                          {row.diajukan}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${
                              row.status === "Disetujui"
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {row.status === "Menunggu" ? (
                            <button
                              type="button"
                              onClick={() =>
                                void updateDashboardItem(
                                  "permit",
                                  row.id,
                                  "Disetujui",
                                  row.kapal
                                )
                              }
                              className="h-[28px] px-3.5 rounded-[7px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Setujui
                            </button>
                          ) : (
                            <Link
                              href="/izin-berlayar"
                              className="inline-flex items-center justify-center h-[28px] px-3.5 rounded-[7px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[11px] font-semibold transition-colors"
                            >
                              Detail
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Laporan Tangkapan Masuk */}
            <div
              id="laporan-tangkapan"
              className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Laporan Tangkapan Masuk
                </h3>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                    7 hari ini
                  </span>
                  <Link
                    href="/laporan-tangkapan"
                    className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Buka Laporan
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      <th className="py-2 px-3 rounded-l-lg">KAPAL</th>
                      <th className="py-2 px-2">TANGKAPAN</th>
                      <th className="py-2 px-2">DIKIRIM</th>
                      <th className="py-2 px-2">STATUS</th>
                      <th className="py-2 px-3 text-right rounded-r-lg">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {tangkapanRows.map((row) => (
                      <tr key={row.kapal} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <ShipMiniIcon />
                            <span>{row.kapal}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-[#64748B] whitespace-nowrap">
                          {row.detail}
                        </td>
                        <td className="py-2.5 px-2 text-[#64748B] whitespace-nowrap">
                          {row.dikirim}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${
                              row.status === "Tercatat" || row.status === "Terverifikasi"
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {row.status === "Perlu koreksi" ? (
                            <button
                              type="button"
                              onClick={() =>
                                void updateDashboardItem(
                                  "catch",
                                  row.id,
                                  "Terverifikasi",
                                  row.kapal
                                )
                              }
                              className="h-[28px] px-3.5 rounded-[7px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Verifikasi
                            </button>
                          ) : (
                            <Link
                              href="/laporan-tangkapan"
                              className="inline-flex items-center justify-center h-[28px] px-3.5 rounded-[7px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[11px] font-semibold transition-colors"
                            >
                              Lihat
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Isi BBM di Pelabuhan Lain */}
          <div
            id="isi-bbm"
            className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                Isi BBM di Pelabuhan Lain
              </h3>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                  {pendingFuelCount} perlu verifikasi
                </span>
                <Link
                  href="/isi-bbm"
                  className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                >
                  Buka Isi BBM
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2 px-3 rounded-l-lg">KAPAL</th>
                    <th className="py-2 px-3">PELABUHAN</th>
                    <th className="py-2 px-3">VOLUME</th>
                    <th className="py-2 px-3">HARGA</th>
                    <th className="py-2 px-3">BUKTI</th>
                    <th className="py-2 px-3">TANGGAL</th>
                    <th className="py-2 px-3">STATUS</th>
                    <th className="py-2 px-3 text-right rounded-r-lg">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                  {bbmRows.map((row) => {
                    const needsVerify = row.status === "Perlu verifikasi";
                    return (
                      <tr key={row.kapal} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <ShipMiniIcon />
                            <span>{row.kapal}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                          {row.pelabuhan}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          {row.volume}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          {row.harga}
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                          {row.bukti}
                        </td>
                        <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                          {row.tanggal}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${
                              needsVerify
                                ? "bg-[#F1F5F9] text-[#475569]"
                                : "bg-[#EFF6FF] text-[#1668E3]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {needsVerify ? (
                            <button
                              type="button"
                              onClick={() =>
                                void updateDashboardItem(
                                  "fuel",
                                  row.id,
                                  "Terverifikasi",
                                  row.kapal
                                )
                              }
                              className="h-[28px] px-3.5 rounded-[7px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[11px] font-semibold transition-colors"
                            >
                              Verifikasi
                            </button>
                          ) : (
                            <Link
                              href="/isi-bbm?tab=disetujui"
                              className="inline-flex items-center justify-center h-[28px] px-3.5 rounded-[7px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[11px] font-semibold transition-colors"
                            >
                              Detail
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* STATISTIK DAN KEUANGAN */}
        <section id="keuangan" aria-label="Statistik dan Keuangan" className="space-y-2.5">
          <p className="text-[10.5px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
            STATISTIK DAN KEUANGAN
          </p>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {/* Statistik Tangkapan */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Statistik Tangkapan
                </h3>
                <Link
                  href="/laporan-keuangan?tab=tangkapan"
                  className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                >
                  Detail Statistik
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: "Total tangkapan", value: "719 kg", delta: "▲ 12%", up: true },
                  { label: "Rata-rata per hari", value: "103 kg", delta: "▲ 8%", up: true },
                  { label: "Tertinggi", value: "140 kg", delta: "8 Des", up: false },
                  { label: "Jumlah laporan", value: "41", delta: "▲ 6", up: true },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="rounded-xl bg-[#FAFBFD] border border-[#F1F5F9] px-3 py-2.5"
                  >
                    <p className="text-[10.5px] text-[#64748B] truncate">{box.label}</p>
                    <div className="flex items-baseline justify-between gap-1 mt-1">
                      <span className="text-[14px] font-bold text-[#0F172A]">
                        {box.value}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          box.up ? "text-[#1668E3]" : "text-[#94A3B8]"
                        }`}
                      >
                        {box.delta}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11.5px] font-semibold text-[#334155]">
                  Tangkapan per hari (kg)
                </p>
                <div className="inline-flex items-center gap-1">
                  {(
                    [
                      { key: "7h", label: "7 hari" },
                      { key: "30h", label: "30 hari" },
                      { key: "3b", label: "3 bulan" },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setCatchRange(pill.key)}
                      className={`h-[24px] px-2.5 rounded-full text-[10.5px] font-semibold transition-colors ${
                        catchRange === pill.key
                          ? "bg-[#1668E3] text-white"
                          : "bg-white border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>

              <svg viewBox="0 0 560 150" className="w-full h-[145px]">
                <defs>
                  <linearGradient id="catch-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1668E3" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#1668E3" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[
                  { y: 26, label: String(catchMax) },
                  { y: 58, label: String(Math.round(catchMax * 0.67)) },
                  { y: 90, label: String(Math.round(catchMax * 0.33)) },
                  { y: 122, label: "0" },
                ].map((g) => (
                  <g key={g.y}>
                    <line x1="34" y1={g.y} x2="546" y2={g.y} stroke="#F1F5F9" />
                    <text x="26" y={g.y + 3} textAnchor="end" fill="#94A3B8" fontSize="9">
                      {g.label}
                    </text>
                  </g>
                ))}
                <path d={catchAreaPath} fill="url(#catch-area)" />
                <path d={catchLinePath} fill="none" stroke="#1668E3" strokeWidth="2" />
                {catchPts.map((pt, i) => {
                  const isLast = i === catchPts.length - 1;
                  return (
                    <g key={pt.label}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isLast ? 4.2 : 3.2}
                        fill={isLast ? "#1668E3" : "#FFFFFF"}
                        stroke="#1668E3"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 9}
                        textAnchor="middle"
                        fill={isLast ? "#1668E3" : "#64748B"}
                        fontSize="9.5"
                        fontWeight={isLast ? "700" : "500"}
                      >
                        {pt.value}
                      </text>
                      <text
                        x={pt.x}
                        y="142"
                        textAnchor="middle"
                        fill="#94A3B8"
                        fontSize="9.5"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Ringkasan Keuangan */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-4">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Ringkasan Keuangan
                  </h3>
                  <div className="flex items-center gap-3 text-[10.5px] text-[#64748B]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-[2px] bg-[#1668E3] inline-block" />
                      <span>Pendapatan</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 border-t-2 border-dashed border-[#94A3B8] inline-block" />
                      <span>Biaya</span>
                    </span>
                  </div>
                </div>
                <Link
                  href="/laporan-keuangan?tab=keuangan"
                  className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                >
                  Detail Keuangan
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: "Pendapatan", value: "Rp 86,2 jt", delta: "▲ 11%", cls: "text-[#1668E3]" },
                  { label: "Modal operasional", value: "Rp 48,5 jt", delta: "", cls: "text-[#94A3B8]" },
                  { label: "Biaya BBM", value: "Rp 12,8 jt", delta: "▼ 4%", cls: "text-[#64748B]" },
                  { label: "Laba bersih", value: "Rp 24,9 jt", delta: "▲ 15%", cls: "text-[#1668E3]" },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="rounded-xl bg-[#FAFBFD] border border-[#F1F5F9] px-3 py-2.5"
                  >
                    <p className="text-[10.5px] text-[#64748B] truncate">{box.label}</p>
                    <div className="flex items-baseline justify-between gap-1 mt-1">
                      <span className="text-[13.5px] font-bold text-[#0F172A]">
                        {box.value}
                      </span>
                      {box.delta && (
                        <span className={`text-[10px] font-bold ${box.cls}`}>
                          {box.delta}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11.5px] font-semibold text-[#334155]">
                  Pendapatan vs Biaya per minggu (jt)
                </p>
                <div className="inline-flex items-center gap-1">
                  {(
                    [
                      { key: "bulanan", label: "Bulanan" },
                      { key: "3bulan", label: "3 Bulan" },
                      { key: "tahunan", label: "Tahunan" },
                    ] as const
                  ).map((pill) => (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setFinanceRange(pill.key)}
                      className={`h-[24px] px-2.5 rounded-full text-[10.5px] font-semibold transition-colors ${
                        financeRange === pill.key
                          ? "bg-[#1668E3] text-white"
                          : "bg-white border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      {pill.label}
                    </button>
                  ))}
                </div>
              </div>

              <svg viewBox="0 0 560 150" className="w-full h-[145px]">
                <defs>
                  <linearGradient id="fin-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1668E3" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#1668E3" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[
                  { y: 26, label: String(finMax) },
                  { y: 58, label: String(Math.round(finMax * 0.67)) },
                  { y: 90, label: String(Math.round(finMax * 0.33)) },
                  { y: 122, label: "0" },
                ].map((g) => (
                  <g key={g.y}>
                    <line x1="38" y1={g.y} x2="546" y2={g.y} stroke="#F1F5F9" />
                    <text x="30" y={g.y + 3} textAnchor="end" fill="#94A3B8" fontSize="9">
                      {g.label}
                    </text>
                  </g>
                ))}
                <path d={finAreaPath} fill="url(#fin-area)" />
                <path
                  d={finCostPath}
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
                <path d={finIncomePath} fill="none" stroke="#1668E3" strokeWidth="2" />
                {finIncomePts.map((pt, i) => {
                  const isLast = i === finIncomePts.length - 1;
                  return (
                    <g key={pt.label}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isLast ? 4.2 : 3.2}
                        fill={isLast ? "#1668E3" : "#FFFFFF"}
                        stroke="#1668E3"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={pt.y - 9}
                        textAnchor="middle"
                        fill={isLast ? "#1668E3" : "#64748B"}
                        fontSize="9.5"
                        fontWeight={isLast ? "700" : "500"}
                      >
                        {String(pt.value).replace(".", ",")}
                      </text>
                      <text
                        x={pt.x}
                        y="142"
                        textAnchor="middle"
                        fill="#94A3B8"
                        fontSize="9.5"
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </section>

        {/* AKTIVITAS TERKINI */}
        <section id="aktivitas" aria-label="Aktivitas Terkini" className="space-y-2.5">
          <p className="text-[10.5px] font-bold tracking-[0.07em] uppercase text-[#94A3B8]">
            AKTIVITAS TERKINI
          </p>

          <div className="grid grid-cols-1 xl:grid-cols-[64fr_36fr] gap-4">
            {/* Log Aktivitas */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                  Log Aktivitas
                </h3>
                <Link
                  href="/sos-insiden"
                  className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] border-b border-[#F1F5F9]">
                      <th className="py-2 pr-3">WAKTU</th>
                      <th className="py-2 px-3">AKTOR</th>
                      <th className="py-2 px-3">AKTIVITAS</th>
                      <th className="py-2 pl-3 text-right">KATEGORI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {logRows.map((row) => (
                      <tr key={(row.id ?? "") + row.waktu + row.aktivitas} className="hover:bg-[#FAFBFD]">
                        <td className="py-2.5 pr-3 text-[#94A3B8] tabular-nums whitespace-nowrap">
                          {row.waktu}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                          {row.aktor}
                        </td>
                        <td className="py-2.5 px-3 text-[#475569]">
                          {row.aktivitas}
                        </td>
                        <td className={`py-2.5 pl-3 text-right font-semibold whitespace-nowrap ${row.color}`}>
                          {row.kategori}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pengguna Aktif */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[14.5px] font-bold text-[#0F172A]">
                    Pengguna Aktif
                  </h3>
                  <Link
                    href="/manajemen-akun"
                    className="text-[11.5px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Lihat Semua
                  </Link>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-1.5">
                      <span className="text-[#475569]">Nahkoda online</span>
                      <span className="font-bold text-[#0F172A]">5 dari 8</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFF4FB] overflow-hidden">
                      <div className="h-full rounded-full bg-[#1668E3] w-[62.5%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[12px] mb-1.5">
                      <span className="text-[#475569]">Kru online</span>
                      <span className="font-bold text-[#0F172A]">14 dari 22</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFF4FB] overflow-hidden">
                      <div className="h-full rounded-full bg-[#1668E3] w-[63.6%]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
                <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#94A3B8] mb-3">
                  LOGIN TERAKHIR
                </p>
                <ul className="space-y-2.5">
                  {[
                    { init: "BS", name: "Budi (555-001)", role: "Nahkoda · KM Samudra Jaya", time: "19.12" },
                    { init: "HP", name: "Hadi (555-002)", role: "Nahkoda · KM Bahari 07", time: "18.47" },
                    { init: "AS", name: "Agus (333-001)", role: "Kru · KM Samudra Jaya", time: "18.10" },
                  ].map((u) => (
                    <li key={u.name} className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                          {u.init}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-bold text-[#0F172A] truncate">
                            {u.name}
                          </p>
                          <p className="text-[10.5px] text-[#64748B] truncate">
                            {u.role}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#94A3B8] tabular-nums shrink-0">
                        {u.time}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
