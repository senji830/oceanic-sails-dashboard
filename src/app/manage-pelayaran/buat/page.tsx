"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  CREW_OPTIONS,
  SKIPPER_OPTIONS,
  VESSEL_OPTIONS,
  ZONE_OPTIONS,
  formatRupiah,
} from "@/components/schedule-data";
import {
  ScheduleRouteMap,
  TrawlerBoatSvg,
} from "@/components/schedule-route-map";

interface SupplyLine {
  id: string;
  group: "kru" | "kapal";
  category: string;
  label: string;
  qty: string;
  price: number;
}

const INITIAL_SUPPLIES: SupplyLine[] = [
  // PERBEKALAN KRU (Subtotal Rp 906.000)
  { id: "beras", group: "kru", category: "Bahan pokok makanan", label: "Beras", qty: "12 kg", price: 196000 },
  { id: "lauk", group: "kru", category: "Bahan pokok makanan", label: "Lauk & bumbu", qty: "1 pkt", price: 240000 },
  { id: "air-minum", group: "kru", category: "Air tawar", label: "Air minum", qty: "60 L", price: 90000 },
  { id: "air-cadangan", group: "kru", category: "Air tawar", label: "Cadangan air", qty: "40 L", price: 60000 },
  { id: "p3k", group: "kru", category: "Kesehatan", label: "P3K dan obat", qty: "1 paket", price: 85000 },
  { id: "sanitasi", group: "kru", category: "Kesehatan", label: "Sanitasi", qty: "1 paket", price: 45000 },
  { id: "perlengkapan-kerja", group: "kru", category: "Perbekalan kru lainnya", label: "Perlengkapan kerja", qty: "1 set", price: 140000 },
  { id: "kebutuhan-lain", group: "kru", category: "Perbekalan kru lainnya", label: "Kebutuhan lain", qty: "1 paket", price: 50000 },
  // PERBEKALAN KAPAL (Subtotal Rp 1.732.000)
  { id: "bbm-solar", group: "kapal", category: "BBM kapal", label: "BBM solar", qty: "120 L", price: 816000 },
  { id: "bbm-cadangan", group: "kapal", category: "BBM kapal", label: "BBM cadangan", qty: "20 L", price: 136000 },
  { id: "es-balok", group: "kapal", category: "Es yang di bawa", label: "Es balok", qty: "200 kg", price: 300000 },
  { id: "es-curai", group: "kapal", category: "Es yang di bawa", label: "Es curai", qty: "100 kg", price: 120000 },
  { id: "oli", group: "kapal", category: "Peralatan kapal lainnya", label: "Oli dan pelumas", qty: "4 L", price: 210000 },
  { id: "suku-cadang", group: "kapal", category: "Peralatan kapal lainnya", label: "Suku cadang", qty: "1 paket", price: 150000 },
];

export default function BuatJadwalPage() {
  const [selectedVesselId, setSelectedVesselId] = useState<string>("km-cahaya-timur");
  const [departDate, setDepartDate] = useState<string>("Rab, 16 Des 2026");
  const [departTime, setDepartTime] = useState<string>("05.00");
  const [returnDate, setReturnDate] = useState<string>("Kam, 17 Des 2026");
  const [returnTime, setReturnTime] = useState<string>("14.00");
  const [voyageType, setVoyageType] = useState<string>("Penangkapan");

  const [selectedZoneKey, setSelectedZoneKey] = useState<"Zona A" | "Zona B" | "Zona C">("Zona A");
  const [waypointCount, setWaypointCount] = useState<number>(4);

  const [selectedSkipperId, setSelectedSkipperId] = useState<string>("joko-prasetyo");
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>([
    "agus-setiawan",
    "bayu-saputra",
    "candra-wijaya",
    "dimas-pratama",
    "eko-susanto",
    "fikri-ramadhan",
  ]);

  const [supplies, setSupplies] = useState<SupplyLine[]>(INITIAL_SUPPLIES);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const selectedVessel =
    VESSEL_OPTIONS.find((v) => v.id === selectedVesselId) ?? VESSEL_OPTIONS[0];
  const selectedZone =
    ZONE_OPTIONS.find((z) => z.key === selectedZoneKey) ?? ZONE_OPTIONS[0];
  const selectedSkipper =
    SKIPPER_OPTIONS.find((s) => s.id === selectedSkipperId) ?? SKIPPER_OPTIONS[0];

  function toggleCrew(id: string) {
    setSelectedCrewIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function updateSupplyPrice(id: string, raw: string) {
    const num = Number(raw.replace(/[^0-9]/g, "")) || 0;
    setSupplies((prev) =>
      prev.map((item) => (item.id === id ? { ...item, price: num } : item))
    );
  }

  const crewSubtotal = useMemo(
    () => supplies.filter((s) => s.group === "kru").reduce((sum, s) => sum + s.price, 0),
    [supplies]
  );
  const shipSubtotal = useMemo(
    () => supplies.filter((s) => s.group === "kapal").reduce((sum, s) => sum + s.price, 0),
    [supplies]
  );
  const totalBudget = crewSubtotal + shipSubtotal;
  const breakEvenKg = Math.max(1, Math.round(totalBudget / 29310));

  const roleCounts = useMemo(() => {
    const chosen = CREW_OPTIONS.filter((c) => selectedCrewIds.includes(c.id));
    return {
      mesin: chosen.filter((c) => c.role === "Juru Mesin").length,
      mudi: chosen.filter((c) => c.role === "Juru Mudi").length,
      abk: chosen.filter((c) => c.role === "ABK").length,
    };
  }, [selectedCrewIds]);

  const kruCategories = [
    "Bahan pokok makanan",
    "Air tawar",
    "Kesehatan",
    "Perbekalan kru lainnya",
  ];
  const kapalCategories = [
    "BBM kapal",
    "Es yang di bawa",
    "Peralatan kapal lainnya",
  ];

  return (
    <AdminShell
      title="Manajemen Jadwal"
      activeHref="/manage-pelayaran"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Top Header + 5-Step Progress + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/manage-pelayaran"
              title="Kembali ke Manajemen Pelayaran"
              className="w-8 h-8 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#334155] flex items-center justify-center transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="w-4 h-4"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <p className="text-[11px] text-[#94A3B8] font-medium">
                Manajemen Jadwal / Buat Jadwal Baru
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Buat Jadwal Baru
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] text-[10.5px] font-semibold">
                  Draf
                </span>
              </div>
            </div>
          </div>

          {/* 5-Step Progress */}
          <div className="hidden 2xl:flex items-center gap-2 text-[11px]">
            {[
              { n: 1, label: "Kapal dan waktu", active: true },
              { n: 2, label: "Zona dan rute", active: true },
              { n: 3, label: "Penugasan", active: true },
              { n: 4, label: "Perbekalan", active: true },
              { n: 5, label: "Kirim", active: false },
            ].map((s, idx) => (
              <div key={s.n} className="flex items-center gap-1.5">
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    s.active
                      ? "bg-[#1463FF] text-white"
                      : "bg-white border border-[#CBD5E1] text-[#94A3B8]"
                  }`}
                >
                  {s.n}
                </span>
                <span
                  className={
                    s.active ? "font-semibold text-[#0F172A]" : "text-[#94A3B8]"
                  }
                >
                  {s.label}
                </span>
                {idx < 4 && <span className="w-4 h-[1px] bg-[#CBD5E1] mx-0.5" />}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/manage-pelayaran"
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Batal
            </Link>
            <button
              type="button"
              onClick={() =>
                setToast(
                  `Draf jadwal ${selectedVessel.name} (${formatRupiah(totalBudget)}) berhasil disimpan.`
                )
              }
              className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
            >
              Simpan Draf
            </button>
            <Link
              href="/manage-pelayaran/JDW-0046/kirim"
              className="px-4 py-2 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98]"
            >
              Lanjut ke Pengiriman →
            </Link>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_315px] gap-4 items-start">
          {/* LEFT COLUMN: 4 Numbered Sections */}
          <div className="space-y-4">
            {/* 1. Kapal dan Waktu */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-[7px] bg-[#EEF4FF] text-[#1463FF] text-[12px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Kapal dan Waktu
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Pilih kapal yang tersedia di dermaga dan tentukan waktu keberangkatan.
                    </p>
                  </div>
                </div>
                <span className="text-[11.5px] font-semibold text-[#1463FF]">
                  1 kapal dipilih
                </span>
              </div>

              {/* 4 Vessel Cards */}
              <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {VESSEL_OPTIONS.map((v) => {
                  const selected = v.id === selectedVesselId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={!v.available}
                      onClick={() => v.available && setSelectedVesselId(v.id)}
                      className={`text-left rounded-[12px] border p-3 transition-all ${
                        selected
                          ? "bg-[#F5F9FF] border-[#1463FF] ring-2 ring-[#1463FF]/15 cursor-pointer"
                          : v.available
                            ? "bg-white border-[#E5EAF2] hover:border-[#BFD6FF] cursor-pointer"
                            : "bg-[#FAFBFD] border-[#EDF2F7] opacity-75 cursor-not-allowed"
                      }`}
                    >
                      <div className="relative h-14 rounded-[8px] bg-[#EEF4FF]/70 flex items-center justify-center mb-2.5">
                        <TrawlerBoatSvg muted={!v.available} className="w-20 h-10" />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#1463FF] text-white text-[9.5px] font-bold flex items-center justify-center">
                            ✓
                          </span>
                        )}
                      </div>
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        {v.name}
                      </p>
                      <p className="text-[10.5px] text-[#64748B]">
                        {v.gtNumber} · {v.pier}
                      </p>
                      <span
                        className={`inline-flex mt-2 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          v.available
                            ? "bg-[#DBEAFE] text-[#1D4ED8]"
                            : "bg-[#F1F5F9] text-[#64748B]"
                        }`}
                      >
                        {v.availability}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Date/Time Inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div>
                  <label className="block text-[10.5px] font-semibold text-[#64748B] mb-1">
                    Tanggal berangkat
                  </label>
                  <select
                    value={departDate}
                    onChange={(e) => setDepartDate(e.target.value)}
                    className="w-full h-[36px] px-2.5 rounded-[8px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option>Rab, 16 Des 2026</option>
                    <option>Kam, 17 Des 2026</option>
                    <option>Jum, 18 Des 2026</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-semibold text-[#64748B] mb-1">
                    Jam
                  </label>
                  <select
                    value={departTime}
                    onChange={(e) => setDepartTime(e.target.value)}
                    className="w-full h-[36px] px-2.5 rounded-[8px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option>04.00</option>
                    <option>05.00</option>
                    <option>06.00</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-semibold text-[#64748B] mb-1">
                    Perkiraan kembali
                  </label>
                  <select
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full h-[36px] px-2.5 rounded-[8px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option>Kam, 17 Des 2026</option>
                    <option>Jum, 18 Des 2026</option>
                    <option>Sab, 19 Des 2026</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-semibold text-[#64748B] mb-1">
                    Jam
                  </label>
                  <select
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="w-full h-[36px] px-2.5 rounded-[8px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option>14.00</option>
                    <option>16.00</option>
                    <option>18.00</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10.5px] font-semibold text-[#64748B] mb-1">
                    Jenis pelayaran
                  </label>
                  <select
                    value={voyageType}
                    onChange={(e) => setVoyageType(e.target.value)}
                    className="w-full h-[36px] px-2.5 rounded-[8px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option>Penangkapan</option>
                    <option>Logistik</option>
                    <option>Uji Coba</option>
                  </select>
                </div>
              </div>

              {/* Weather Forecast Bar */}
              <div className="rounded-[9px] bg-[#F1F6FF] border border-[#DCE8FF] px-3.5 py-2 flex items-center justify-between gap-2 text-[11.5px]">
                <span className="text-[#1E40AF] font-medium">
                  Prakiraan 16 Des: gelombang 1,2 m · angin 10 knot · visibilitas 10 km
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1463FF] text-[10.5px] font-bold border border-[#C7DCFF]">
                  Layak
                </span>
              </div>
            </section>

            {/* 2. Zona Tangkap dan Rute */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-[7px] bg-[#EEF4FF] text-[#1463FF] text-[12px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Zona Tangkap dan Rute
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Pilih zona tujuan lalu sesuaikan titik rute pada peta maritim.
                    </p>
                  </div>
                </div>
                <span className="text-[11.5px] font-semibold text-[#1463FF]">
                  {selectedZoneKey} · {waypointCount} titik
                </span>
              </div>

              {/* 3 Zone Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ZONE_OPTIONS.map((z) => {
                  const active = z.key === selectedZoneKey;
                  return (
                    <button
                      key={z.key}
                      type="button"
                      onClick={() => setSelectedZoneKey(z.key)}
                      className={`text-left rounded-[10px] border px-3 py-2.5 transition-all cursor-pointer ${
                        active
                          ? "bg-[#F1F6FF] border-[#1463FF]"
                          : "bg-white border-[#E5EAF2] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold text-[#0F172A]">
                          {z.title}
                        </span>
                        {active && (
                          <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[9.5px] font-bold">
                            Dipilih
                          </span>
                        )}
                      </div>
                      <p className="text-[10.5px] text-[#64748B] mt-0.5">
                        {z.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Interactive PETA RUTE TANGKAP */}
              <div className="relative h-[250px] sm:h-[280px] rounded-[12px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
                <ScheduleRouteMap
                  zoneKey={selectedZoneKey}
                  waypointCount={waypointCount}
                />

                <div className="absolute top-3 left-3 rounded-[9px] bg-[#061538]/88 backdrop-blur-sm border border-[#3B82F6]/30 px-3 py-1.5 text-white pointer-events-none">
                  <p className="text-[9.5px] font-bold tracking-wider uppercase text-[#E2E8F0]">
                    PETA RUTE TANGKAP
                  </p>
                  <p className="text-[10.5px] text-[#93C5FD]">
                    {selectedZone.title} · {waypointCount} titik
                  </p>
                </div>

                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setWaypointCount((c) => Math.min(5, c + 1))}
                    className="px-2.5 py-1 rounded-[7px] bg-[#061538]/90 hover:bg-[#1463FF] border border-white/20 text-white text-[10.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Tambah titik
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaypointCount((c) => Math.max(2, c - 1))}
                    className="px-2.5 py-1 rounded-[7px] bg-[#061538]/90 hover:bg-[#1463FF] border border-white/20 text-white text-[10.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Hapus titik
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaypointCount(4)}
                    className="px-2.5 py-1 rounded-[7px] bg-[#061538]/90 hover:bg-[#1463FF] border border-white/20 text-white text-[10.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <div className="absolute bottom-2.5 left-3 rounded-[8px] bg-[#061538]/88 border border-white/15 px-3 py-1 text-[10.5px] text-white font-semibold pointer-events-none">
                  {selectedZone.roundTripKm} km · PP
                </div>
              </div>

              {/* 4 Route KPI Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3 py-2">
                  <p className="text-[10px] text-[#94A3B8]">Jarak ke titik tangkap</p>
                  <p className="text-[14px] font-bold text-[#0F172A] mt-0.5">
                    {selectedZone.distanceKm} km
                  </p>
                </div>
                <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3 py-2">
                  <p className="text-[10px] text-[#94A3B8]">Pulang pergi</p>
                  <p className="text-[14px] font-bold text-[#0F172A] mt-0.5">
                    {selectedZone.roundTripKm} km
                  </p>
                </div>
                <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3 py-2">
                  <p className="text-[10px] text-[#94A3B8]">Estimasi waktu tempuh</p>
                  <p className="text-[14px] font-bold text-[#0F172A] mt-0.5">
                    {selectedZone.etaText}
                  </p>
                </div>
                <div className="rounded-[9px] bg-[#F8FAFC] border border-[#EDF2F7] px-3 py-2">
                  <p className="text-[10px] text-[#94A3B8]">Jangkauan mercusuar</p>
                  <p className="text-[14px] font-bold text-[#0F172A] mt-0.5">
                    {selectedZone.buoyCoverage}
                  </p>
                </div>
              </div>

              <div className="rounded-[9px] bg-[#F8FAFC] border border-[#E5EAF2] px-3.5 py-2 text-[11px] text-[#475569]">
                Zona A tumpang tindih sebagian dengan zona bahaya hari ini (gelombang 2,4 m). Prakiraan 16 Des membaik; pantau kembali sebelum keberangkatan.
              </div>
            </section>

            {/* 3. Penugasan Personel */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-[7px] bg-[#EEF4FF] text-[#1463FF] text-[12px] font-bold flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Penugasan Personel
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Pilih 1 Nahkoda dan 6 Kru terdaftar yang siap berangkat.
                    </p>
                  </div>
                </div>
                <span className="text-[11.5px] font-semibold text-[#1463FF]">
                  1 Nahkoda · {selectedCrewIds.length} Kru dipilih
                </span>
              </div>

              {/* Skipper Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SKIPPER_OPTIONS.map((sk) => {
                  const selected = sk.id === selectedSkipperId;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      disabled={!sk.available}
                      onClick={() => sk.available && setSelectedSkipperId(sk.id)}
                      className={`text-left rounded-[12px] border overflow-hidden transition-all ${
                        selected
                          ? "border-[#1463FF] ring-2 ring-[#1463FF]/15 bg-white cursor-pointer"
                          : "border-[#E5EAF2] bg-[#FAFBFD] opacity-75 cursor-not-allowed"
                      }`}
                    >
                      <div
                        className={`px-3.5 py-2.5 flex items-center justify-between ${
                          selected
                            ? "bg-gradient-to-r from-[#0F4CD6] to-[#1D6BFF] text-white"
                            : "bg-[#E2E8F0] text-[#475569]"
                        }`}
                      >
                        <span className="w-7 h-7 rounded-full bg-white text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                          {sk.initials}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${
                            selected
                              ? "bg-white/20 text-white"
                              : "bg-white text-[#64748B]"
                          }`}
                        >
                          {sk.availability}
                        </span>
                      </div>
                      <div className="p-3.5 space-y-2.5">
                        <div>
                          <p className="text-[13px] font-bold text-[#0F172A]">
                            {sk.name}
                          </p>
                          <p className="text-[10.5px] text-[#64748B]">{sk.code}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-[#F1F5F9] text-[10px]">
                          <div>
                            <p className="text-[#94A3B8]">Pelayaran</p>
                            <p className="font-bold text-[#0F172A]">{sk.voyages}</p>
                          </div>
                          <div>
                            <p className="text-[#94A3B8]">Pengalaman</p>
                            <p className="font-bold text-[#0F172A]">{sk.experience}</p>
                          </div>
                          <div>
                            <p className="text-[#94A3B8]">Terakhir</p>
                            <p className="font-bold text-[#0F172A]">{sk.lastTrip}</p>
                          </div>
                        </div>
                        {sk.badges.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sk.badges.map((b) => (
                              <span
                                key={b}
                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1463FF]"
                              >
                                <span className="w-3.5 h-3.5 rounded-full bg-[#1463FF] text-white text-[8px] flex items-center justify-center">
                                  ✓
                                </span>
                                {b}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-[10px] text-[#64748B] pt-1">
                            {sk.note}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pilih Kru */}
              <div className="space-y-3 pt-2 border-t border-[#F1F5F9]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[13px] font-bold text-[#0F172A]">
                      Pilih Kru
                    </h3>
                    <p className="text-[10.5px] text-[#64748B]">
                      Minimum 6 kru sesuai kapasitas kapal. Klik kartu untuk memilih.
                    </p>
                  </div>
                  <span className="text-[11.5px] font-bold text-[#1463FF]">
                    {selectedCrewIds.length} dari 6 dipilih
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-36 h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1463FF] transition-all"
                      style={{
                        width: `${Math.min(100, (selectedCrewIds.length / 6) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[10.5px] font-semibold">
                    Juru Mesin · {roleCounts.mesin}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[10.5px] font-semibold">
                    Juru Mudi · {roleCounts.mudi}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[10.5px] font-semibold">
                    ABK · {roleCounts.abk}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {CREW_OPTIONS.map((crew) => {
                    const checked = selectedCrewIds.includes(crew.id);
                    return (
                      <button
                        key={crew.id}
                        type="button"
                        disabled={!crew.available}
                        onClick={() => crew.available && toggleCrew(crew.id)}
                        className={`text-left rounded-[11px] border p-3 transition-all ${
                          checked
                            ? "bg-[#F5F9FF] border-[#93C5FD] cursor-pointer"
                            : crew.available
                              ? "bg-white border-[#E5EAF2] hover:bg-[#F8FAFC] cursor-pointer"
                              : "bg-[#FAFBFD] border-[#EDF2F7] opacity-65 cursor-not-allowed"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="w-7 h-7 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center">
                            {crew.initials}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-[4px] border flex items-center justify-center text-[9.5px] font-bold ${
                              checked
                                ? "bg-[#1463FF] border-[#1463FF] text-white"
                                : "bg-white border-[#CBD5E1] text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </div>
                        <p className="text-[12px] font-bold text-[#0F172A] truncate">
                          {crew.name}
                        </p>
                        <p className="text-[10px] text-[#64748B] truncate">
                          {crew.code}
                        </p>
                        <span
                          className={`inline-flex mt-2 px-2 py-0.5 rounded-full text-[9.5px] font-semibold ${
                            crew.warning
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : crew.available
                                ? "bg-[#EEF4FF] text-[#1D4ED8]"
                                : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          {crew.warning ?? crew.availability}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4. Perbekalan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-[7px] bg-[#EEF4FF] text-[#1463FF] text-[12px] font-bold flex items-center justify-center">
                    4
                  </span>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#0F172A]">
                      Perbekalan
                    </h2>
                    <p className="text-[11px] text-[#64748B]">
                      Rencana modal logistik kru dan kapal. Bisa diubah sesuai kebutuhan trip.
                    </p>
                  </div>
                </div>
                <span className="text-[12.5px] font-bold text-[#1463FF] tabular-nums">
                  Total {formatRupiah(totalBudget)}
                </span>
              </div>

              {/* PERBEKALAN KRU */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider uppercase text-[#1463FF]">
                  <span>PERBEKALAN KRU</span>
                  <span className="text-[#0F172A] normal-case tracking-normal">
                    Subtotal {formatRupiah(crewSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {kruCategories.map((cat) => {
                    const items = supplies.filter((s) => s.category === cat);
                    const catTotal = items.reduce((a, b) => a + b.price, 0);
                    return (
                      <div
                        key={cat}
                        className="rounded-[11px] bg-[#FAFBFD] border border-[#E5EAF2] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-[12px] font-bold text-[#0F172A]">
                            {cat}
                          </h3>
                          <span className="text-[11.5px] font-bold text-[#1463FF] tabular-nums">
                            {formatRupiah(catTotal)}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {items.map((item) => (
                            <div
                              key={item.id}
                              className="grid grid-cols-[1fr_64px_92px] gap-2 items-center text-[11.5px]"
                            >
                              <span className="text-[#334155] truncate">
                                {item.label}
                              </span>
                              <span className="px-2 py-1 rounded bg-white border border-[#E2E8F0] text-center text-[11px] text-[#475569]">
                                {item.qty}
                              </span>
                              <input
                                type="text"
                                value={item.price.toLocaleString("id-ID")}
                                onChange={(e) =>
                                  updateSupplyPrice(item.id, e.target.value)
                                }
                                aria-label={`Biaya ${item.label}`}
                                className="px-2 py-1 rounded bg-white border border-[#E2E8F0] text-right font-semibold text-[#0F172A] tabular-nums"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PERBEKALAN KAPAL */}
              <div className="space-y-2.5 pt-2 border-t border-[#F1F5F9]">
                <div className="flex items-center justify-between text-[10.5px] font-bold tracking-wider uppercase text-[#1463FF]">
                  <span>PERBEKALAN KAPAL</span>
                  <span className="text-[#0F172A] normal-case tracking-normal">
                    Subtotal {formatRupiah(shipSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {kapalCategories.map((cat) => {
                    const items = supplies.filter((s) => s.category === cat);
                    const catTotal = items.reduce((a, b) => a + b.price, 0);
                    return (
                      <div
                        key={cat}
                        className="rounded-[11px] bg-[#FAFBFD] border border-[#E5EAF2] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-[12px] font-bold text-[#0F172A]">
                            {cat}
                          </h3>
                          <span className="text-[11.5px] font-bold text-[#1463FF] tabular-nums">
                            {formatRupiah(catTotal)}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {items.map((item) => (
                            <div
                              key={item.id}
                              className="grid grid-cols-[1fr_56px_80px] gap-1.5 items-center text-[11px]"
                            >
                              <span className="text-[#334155] truncate">
                                {item.label}
                              </span>
                              <span className="px-1.5 py-1 rounded bg-white border border-[#E2E8F0] text-center text-[10.5px] text-[#475569]">
                                {item.qty}
                              </span>
                              <input
                                type="text"
                                value={item.price.toLocaleString("id-ID")}
                                onChange={(e) =>
                                  updateSupplyPrice(item.id, e.target.value)
                                }
                                aria-label={`Biaya ${item.label}`}
                                className="px-1.5 py-1 rounded bg-white border border-[#E2E8F0] text-right font-semibold text-[#0F172A] tabular-nums"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT STICKY SUMMARY: Ringkasan Penugasan */}
          <aside className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-3.5 xl:sticky xl:top-[68px]">
            <h2 className="text-[14px] font-bold text-[#0F172A]">
              Ringkasan Penugasan
            </h2>

            {/* Vessel Card */}
            <div className="rounded-[11px] bg-[#EEF4FF] border border-[#D8E7FF] p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-[12.5px] font-bold text-[#0F172A]">
                  {selectedVessel.name}
                </p>
                <p className="text-[10.5px] text-[#64748B]">
                  {selectedVessel.gtNumber}
                </p>
              </div>
              <TrawlerBoatSvg className="w-20 h-10 shrink-0" />
            </div>

            {/* Mini Route Map */}
            <div className="h-[108px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66]">
              <ScheduleRouteMap
                zoneKey={selectedZoneKey}
                waypointCount={waypointCount}
                compact
              />
            </div>

            {/* Schedule Details */}
            <div className="space-y-1.5 text-[11.5px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Berangkat</span>
                <span className="font-bold text-[#0F172A]">
                  {departDate.replace(" 2026", "")} · {departTime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Kembali</span>
                <span className="font-bold text-[#0F172A]">
                  {returnDate.replace(" 2026", "")} · {returnTime}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Zona</span>
                <span className="font-bold text-[#0F172A]">
                  {selectedZone.title}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Rute</span>
                <span className="font-bold text-[#0F172A]">
                  {waypointCount} titik · {selectedZone.roundTripKm} km
                </span>
              </div>
            </div>

            {/* Dark Navy Total Modal Card */}
            <div className="rounded-[12px] bg-gradient-to-br from-[#0A2563] to-[#123B94] text-white p-3.5 space-y-2">
              <p className="text-[9.5px] font-bold tracking-wider uppercase text-[#93C5FD]">
                TOTAL MODAL PERBEKALAN
              </p>
              <p className="text-[22px] font-bold leading-tight tabular-nums">
                {formatRupiah(totalBudget)}
              </p>
              <p className="text-[10.5px] text-[#BFDBFE]">
                2 hari · {selectedCrewIds.length + 1} orang · {selectedVessel.name}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15 text-[10.5px]">
                <div>
                  <span className="text-[#93C5FD]">Kru</span>
                  <p className="font-bold tabular-nums">{formatRupiah(crewSubtotal)}</p>
                </div>
                <div className="text-right">
                  <span className="text-[#93C5FD]">Kapal</span>
                  <p className="font-bold tabular-nums">{formatRupiah(shipSubtotal)}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[10.5px]">
                <span className="text-[#BFDBFE]">Titik balik modal</span>
                <span className="font-bold text-[#7DD3FC]">
                  ≈ {breakEvenKg} kg bersih
                </span>
              </div>
            </div>

            {/* Personel */}
            <div className="space-y-1.5 text-[11.5px] pt-1 border-t border-[#F1F5F9]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Nahkoda</span>
                <span className="font-bold text-[#0F172A]">
                  {selectedSkipper.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Kru</span>
                <span className="font-bold text-[#0F172A]">
                  {selectedCrewIds.length} orang
                </span>
              </div>
            </div>

            {/* Syarat sebelum kirim */}
            <div className="space-y-1.5 pt-2 border-t border-[#F1F5F9]">
              <p className="text-[11px] font-bold text-[#0F172A] mb-1">
                Syarat sebelum kirim
              </p>
              {[
                "Kapal tersedia dan dokumen valid",
                "Nahkoda dipilih (1 dari 1)",
                `Kru lengkap (${selectedCrewIds.length} dari 6)`,
                "Rute berada di dalam batas wilayah",
                "Perbekalan tercatat lengkap",
                "Cuaca layak berlayar",
              ].map((req) => (
                <div key={req} className="flex items-center gap-2 text-[11px] text-[#334155]">
                  <span className="w-4 h-4 rounded-full bg-[#1463FF] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                    ✓
                  </span>
                  <span>{req}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
