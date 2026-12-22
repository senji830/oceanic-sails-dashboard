"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { BuoyIllustration } from "@/components/buoy-illustration";
import {
  BuoyOperationalStatus,
  BuoyRecord,
  formatDecimalComma,
  upsertBuoyRecord,
} from "@/components/buoy-data";

interface BuoyFormProps {
  mode: "create" | "edit";
  initialBuoy?: BuoyRecord;
}

export function BuoyForm({ mode, initialBuoy }: BuoyFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialBuoy);

  // 1. Identitas Unit
  const [unitId, setUnitId] = useState(isEdit ? initialBuoy!.id : "MA-07");
  const [location, setLocation] = useState(
    isEdit ? initialBuoy!.location : "Pantai Timur"
  );
  const [serialNumber, setSerialNumber] = useState(
    isEdit ? initialBuoy!.serialNumber : "FL-2026-0007"
  );
  const [supplier, setSupplier] = useState(
    isEdit ? initialBuoy!.supplier : "PT Mitra Bahari Teknik"
  );
  const [installedDate, setInstalledDate] = useState(
    isEdit ? initialBuoy!.installedDate : ""
  );
  const [status, setStatus] = useState<string>(
    isEdit ? initialBuoy!.status : "Belum dipasang"
  );

  // 2. Lokasi dan Jangkauan
  const [zone, setZone] = useState(
    isEdit ? initialBuoy!.zone : "Zona C · Timur"
  );
  const [distanceKm, setDistanceKm] = useState(
    isEdit ? String(initialBuoy!.distanceFromCoastKm) : "22"
  );
  const [lat, setLat] = useState(isEdit ? initialBuoy!.lat : "7°52'S");
  const [lng, setLng] = useState(isEdit ? initialBuoy!.lng : "109°32'E");
  const [waterDepth, setWaterDepth] = useState(
    isEdit ? String(initialBuoy!.waterDepthM) : ""
  );
  const [rangeKm, setRangeKm] = useState(
    isEdit ? String(initialBuoy!.rangeKm) : "25"
  );
  const [mapPos, setMapPos] = useState(
    isEdit ? initialBuoy!.mapPos : { x: 64, y: 55 }
  );
  const mapBoxRef = useRef<HTMLDivElement | null>(null);

  // 3. Perangkat Komunikasi
  const [deviceType, setDeviceType] = useState(
    isEdit ? initialBuoy!.communication.deviceType : "Transceiver radio"
  );
  const [frequencyMhz, setFrequencyMhz] = useState(
    isEdit ? String(initialBuoy!.communication.frequencyMhz) : "433"
  );
  const [txPowerW, setTxPowerW] = useState(
    isEdit ? String(initialBuoy!.communication.txPowerW) : "5"
  );
  const [antenna, setAntenna] = useState(
    isEdit ? initialBuoy!.communication.antenna : ""
  );
  const [firmware, setFirmware] = useState(
    isEdit ? initialBuoy!.communication.firmware : "v2.4.1"
  );
  const [backhaul, setBackhaul] = useState(
    isEdit ? initialBuoy!.communication.backhaul : "Seluler 4G"
  );

  // 4. Daya dan Fisik
  const [solarPowerW, setSolarPowerW] = useState(
    isEdit
      ? String(
          initialBuoy!.powerAndPhysical.solarPanelW *
            initialBuoy!.powerAndPhysical.solarCount
        )
      : "100"
  );
  const [batteryAh, setBatteryAh] = useState(
    isEdit ? String(initialBuoy!.powerAndPhysical.batteryAh) : "100"
  );
  const [navLamp, setNavLamp] = useState(
    isEdit ? initialBuoy!.powerAndPhysical.navLamp : "LED 5 mil"
  );
  const [mastHeight, setMastHeight] = useState(
    isEdit ? formatDecimalComma(initialBuoy!.powerAndPhysical.mastHeightM) : "3,2"
  );
  const [buoyDiameter, setBuoyDiameter] = useState(
    isEdit
      ? formatDecimalComma(initialBuoy!.powerAndPhysical.buoyDiameterM)
      : "1,8"
  );
  const [material, setMaterial] = useState(
    isEdit ? initialBuoy!.powerAndPhysical.material : ""
  );
  const [anchor, setAnchor] = useState(
    isEdit ? initialBuoy!.powerAndPhysical.anchor : ""
  );
  const [weightKg, setWeightKg] = useState(
    isEdit ? String(initialBuoy!.powerAndPhysical.weightKg) : ""
  );

  // 5. Pemeliharaan
  const [interval, setInterval] = useState(
    isEdit ? initialBuoy!.maintenance.interval : "3 bulan"
  );
  const [lastInspection, setLastInspection] = useState(
    isEdit ? initialBuoy!.maintenance.lastInspection : ""
  );
  const [nextInspection, setNextInspection] = useState(
    isEdit ? initialBuoy!.maintenance.nextInspection : ""
  );
  const [technician, setTechnician] = useState(
    isEdit ? initialBuoy!.maintenance.technician : ""
  );
  const [note, setNote] = useState(
    isEdit ? initialBuoy!.maintenance.note : ""
  );

  const [deactivated, setDeactivated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  function handleMapPick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = mapBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = Math.max(
      10,
      Math.min(90, Math.round(((e.clientX - rect.left) / rect.width) * 100))
    );
    const yPct = Math.max(
      22,
      Math.min(86, Math.round(((e.clientY - rect.top) / rect.height) * 100))
    );
    setMapPos({ x: xPct, y: yPct });
    const latMin = 42 + Math.round((yPct / 100) * 28);
    const lngMin = Math.round((xPct / 100) * 45);
    setLat(latMin >= 60 ? `8°0${latMin - 60}'S` : `7°${latMin}'S`);
    setLng(
      lngMin < 10 ? `108°5${lngMin}'E` : `109°${String(lngMin - 10).padStart(2, "0")}'E`
    );
  }

  const sectionChecks = useMemo(() => {
    const s1 = Boolean(unitId.trim() && location.trim() && supplier.trim());
    const s2 = Boolean(
      zone &&
        lat.trim() &&
        lng.trim() &&
        rangeKm.trim() &&
        waterDepth.trim() &&
        distanceKm.trim()
    );
    const s3 = Boolean(deviceType && frequencyMhz.trim() && txPowerW.trim());
    const s4 = Boolean(solarPowerW.trim() && batteryAh.trim() && navLamp);
    const s5 = Boolean(
      interval && lastInspection.trim() && nextInspection.trim() && technician.trim()
    );
    return [
      { label: "Identitas unit", done: s1 },
      { label: "Lokasi dan jangkauan", done: s2 },
      { label: "Perangkat komunikasi", done: s3 },
      { label: "Daya dan fisik", done: s4 },
      { label: "Pemeliharaan", done: s5 },
    ];
  }, [
    unitId,
    location,
    supplier,
    zone,
    lat,
    lng,
    rangeKm,
    waterDepth,
    distanceKm,
    deviceType,
    frequencyMhz,
    txPowerW,
    solarPowerW,
    batteryAh,
    navLamp,
    interval,
    lastInspection,
    nextInspection,
    technician,
  ]);

  const completedCount = sectionChecks.filter((s) => s.done).length;

  function parseNum(raw: string, fallback: number): number {
    const cleaned = raw.trim().replace(",", ".");
    const num = Number(cleaned);
    return Number.isFinite(num) && cleaned.length > 0 ? num : fallback;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!unitId.trim() || !location.trim()) {
      showToast("ID unit dan Nama lokasi wajib diisi.");
      return;
    }

    const trimmedId = unitId.trim().toUpperCase();
    const resolvedStatus: BuoyOperationalStatus =
      status === "Aktif" ||
      status === "Tidak ada update" ||
      status === "Dalam perawatan"
        ? status
        : "Belum dipasang";
    const totalSolarW = parseNum(solarPowerW, 100);

    const record: BuoyRecord = isEdit
      ? {
          ...initialBuoy!,
          location: location.trim(),
          zone,
          distanceFromCoastKm: parseNum(
            distanceKm,
            initialBuoy!.distanceFromCoastKm
          ),
          serialNumber: serialNumber.trim() || initialBuoy!.serialNumber,
          coords: `${lat.trim()} ${lng.trim()}`,
          lat: lat.trim(),
          lng: lng.trim(),
          waterDepthM: parseNum(waterDepth, initialBuoy!.waterDepthM),
          installedDate: installedDate.trim() || initialBuoy!.installedDate,
          supplier: supplier.trim() || initialBuoy!.supplier,
          status: deactivated ? "Dalam perawatan" : resolvedStatus,
          rangeKm: parseNum(rangeKm, initialBuoy!.rangeKm),
          mapPos,
          communication: {
            ...initialBuoy!.communication,
            deviceType,
            frequencyMhz: parseNum(
              frequencyMhz,
              initialBuoy!.communication.frequencyMhz
            ),
            txPowerW: parseNum(txPowerW, initialBuoy!.communication.txPowerW),
            antenna: antenna || initialBuoy!.communication.antenna,
            firmware: firmware.trim() || initialBuoy!.communication.firmware,
            backhaul,
          },
          powerAndPhysical: {
            ...initialBuoy!.powerAndPhysical,
            solarPanelW: Math.round(totalSolarW / 2),
            solarCount: 2,
            batteryAh: parseNum(
              batteryAh,
              initialBuoy!.powerAndPhysical.batteryAh
            ),
            navLamp,
            mastHeightM: parseNum(
              mastHeight,
              initialBuoy!.powerAndPhysical.mastHeightM
            ),
            buoyDiameterM: parseNum(
              buoyDiameter,
              initialBuoy!.powerAndPhysical.buoyDiameterM
            ),
            material: material || initialBuoy!.powerAndPhysical.material,
            anchor: anchor || initialBuoy!.powerAndPhysical.anchor,
            weightKg: parseNum(
              weightKg,
              initialBuoy!.powerAndPhysical.weightKg
            ),
          },
          maintenance: {
            ...initialBuoy!.maintenance,
            interval,
            lastInspection:
              lastInspection.trim() || initialBuoy!.maintenance.lastInspection,
            nextInspection:
              nextInspection.trim() || initialBuoy!.maintenance.nextInspection,
            technician: technician || initialBuoy!.maintenance.technician,
            note: note.trim() || initialBuoy!.maintenance.note,
          },
          updatedMeta: "18 Des 2026 · Admin Sari",
        }
      : {
          id: trimmedId,
          location: location.trim(),
          zone,
          distanceFromCoastKm: parseNum(distanceKm, 22),
          serialNumber: serialNumber.trim() || "FL-2026-0007",
          coords: `${lat.trim()} ${lng.trim()}`,
          lat: lat.trim(),
          lng: lng.trim(),
          waterDepthM: parseNum(waterDepth, 35),
          installedDate: installedDate.trim() || "18 Des 2026",
          supplier: supplier.trim() || "PT Mitra Bahari Teknik",
          status: resolvedStatus,
          signalBadge:
            resolvedStatus === "Aktif" ? "Sinyal kuat" : "Siap dipasang",
          rangeKm: parseNum(rangeKm, 25),
          signalPct: resolvedStatus === "Aktif" ? 90 : null,
          batteryPct: 100,
          connectedShipsCount: 0,
          uptime30d: "100%",
          lastUpdate: resolvedStatus === "Aktif" ? "Baru aktif" : "-",
          mapPos,
          communication: {
            deviceType,
            frequencyMhz: parseNum(frequencyMhz, 433),
            txPowerW: parseNum(txPowerW, 5),
            antenna: antenna || "Omni 6 dBi",
            firmware: firmware.trim() || "v2.4.1",
            backhaul,
            queueLimit: "500 paket",
          },
          powerAndPhysical: {
            solarPanelW: Math.round(totalSolarW / 2),
            solarCount: 2,
            batteryAh: parseNum(batteryAh, 100),
            batteryVoltage: "12,8 V",
            solarChargingW: resolvedStatus === "Aktif" ? 48 : 0,
            unitTempC: 29,
            navLamp,
            mastHeightM: parseNum(mastHeight, 3.2),
            buoyDiameterM: parseNum(buoyDiameter, 1.8),
            material: material || "Baja dan fiberglass",
            anchor: anchor || "Rantai dan blok beton",
            weightKg: parseNum(weightKg, 420),
          },
          maintenance: {
            interval,
            lastInspection: lastInspection.trim() || "18 Des 2026",
            nextInspection: nextInspection.trim() || "18 Mar 2027",
            technician: technician || "Tim Teknis Pelabuhan",
            scheduleStatus: "Sesuai jadwal",
            note: note.trim() || "Unit baru terdaftar.",
          },
          connectedShips: [],
          signalHistory24h: [88, 90, 91, 89, 92, 90, 91, 90],
          signalHistory7d: [89, 90, 91, 90, 92, 91, 90],
          signalHistory30d: [90, 91, 89, 90, 91, 90],
          inspectionLogs: [
            {
              id: "insp-init",
              title: "Registrasi unit baru",
              note: `Pemasok ${supplier.trim() || "PT Mitra Bahari Teknik"}`,
              date: "18 Des 2026",
              tone: "primary",
            },
          ],
          createdMeta: "18 Des 2026 · Admin Sari",
          updatedMeta: "18 Des 2026 · Admin Sari",
        };

    upsertBuoyRecord(record);
    showToast(
      isEdit
        ? `Perubahan unit ${record.id} berhasil disimpan.`
        : `Mercusuar ${record.id} (${record.location}) berhasil ditambahkan.`
    );
    setTimeout(() => {
      router.push(`/mercusuar-apung/${encodeURIComponent(record.id)}`);
    }, 550);
  }

  const inputCls =
    "w-full h-[36px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF]";
  const labelCls = "block text-[11px] font-semibold text-[#334155] mb-1";

  return (
    <AdminShell
      title="Mercusuar Apung"
      activeHref="/mercusuar-apung"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={
                isEdit
                  ? `/mercusuar-apung/${initialBuoy!.id}`
                  : "/mercusuar-apung"
              }
              title="Kembali"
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
                {isEdit
                  ? `Mercusuar Apung / ${initialBuoy!.id} / Edit`
                  : "Mercusuar Apung / Tambah Mercusuar"}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {isEdit ? "Edit Mercusuar" : "Tambah Mercusuar Baru"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold">
                  {isEdit ? "Tersimpan" : "Draf"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={
                isEdit
                  ? `/mercusuar-apung/${initialBuoy!.id}`
                  : "/mercusuar-apung"
              }
              className="px-3 py-2 rounded-[9px] text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Batal
            </Link>
            {isEdit ? (
              <Link
                href={`/mercusuar-apung/${initialBuoy!.id}`}
                className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5"
              >
                <span>Lihat Detail</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() =>
                  showToast(`Draf mercusuar ${unitId} berhasil disimpan.`)
                }
                className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
              >
                Simpan Draf
              </button>
            )}
            <button
              type="submit"
              className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(20,99,255,0.28)] transition-all active:scale-[0.98] cursor-pointer"
            >
              {isEdit ? "Simpan Perubahan ✓" : "Simpan Mercusuar ✓"}
            </button>
          </div>
        </div>

        {/* 2-Column Body */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.8fr)_320px] gap-4 items-start">
          {/* LEFT: 5 NUMBERED SECTIONS */}
          <div className="space-y-4">
            {/* 1. Identitas Unit */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Identitas Unit
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Nama dan nomor resmi mercusuar apung
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {
                    [
                      unitId,
                      location,
                      serialNumber,
                      supplier,
                      installedDate,
                      status !== "Belum dipasang" ? status : "",
                    ].filter(Boolean).length
                  }{" "}
                  dari 6 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>ID unit *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={unitId}
                      onChange={(e) => setUnitId(e.target.value)}
                      readOnly={isEdit}
                      className={`${inputCls} ${
                        isEdit ? "bg-[#F8FAFC] text-[#64748B] pr-16" : ""
                      }`}
                      required
                    />
                    {isEdit && (
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-[#94A3B8]">
                        Terkunci
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Nama lokasi *</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Nomor seri</label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Pemasok</label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tanggal pasang</label>
                  <input
                    type="text"
                    value={installedDate}
                    onChange={(e) => setInstalledDate(e.target.value)}
                    placeholder="Pilih tanggal"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Belum dipasang">Belum dipasang</option>
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak ada update">Tidak ada update</option>
                    <option value="Dalam perawatan">Dalam perawatan</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 2. Lokasi dan Jangkauan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Lokasi dan Jangkauan
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Titik pemasangan dan radius sinyal
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {
                    [zone, distanceKm, lat, lng, waterDepth, rangeKm].filter(
                      Boolean
                    ).length
                  }{" "}
                  dari 6 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-stretch">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Zona *</label>
                    <select
                      value={zone}
                      onChange={(e) => setZone(e.target.value)}
                      className={inputCls}
                    >
                      <option value="Zona A · Selatan">Zona A · Selatan</option>
                      <option value="Zona B · Barat">Zona B · Barat</option>
                      <option value="Zona C · Timur">Zona C · Timur</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Jarak dari pantai</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={distanceKm}
                        onChange={(e) => setDistanceKm(e.target.value)}
                        className={`${inputCls} pr-10 tabular-nums`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                        km
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Latitude *</label>
                    <input
                      type="text"
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      className={`${inputCls} tabular-nums`}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Longitude *</label>
                    <input
                      type="text"
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      className={`${inputCls} tabular-nums`}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Kedalaman perairan</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={waterDepth}
                        onChange={(e) => setWaterDepth(e.target.value)}
                        placeholder="0"
                        className={`${inputCls} pr-9 tabular-nums`}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                        m
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Radius jangkauan *</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={rangeKm}
                        onChange={(e) => setRangeKm(e.target.value)}
                        className={`${inputCls} pr-10 tabular-nums`}
                        required
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                        km
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clickable Sea Coordinate Picker */}
                <div
                  ref={mapBoxRef}
                  onClick={handleMapPick}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setMapPos({ x: 50, y: 50 });
                    }
                  }}
                  className="relative rounded-[12px] overflow-hidden bg-[#071D52] border border-[#10307A] min-h-[156px] cursor-crosshair select-none"
                >
                  <svg
                    viewBox="0 0 280 165"
                    preserveAspectRatio="xMidYMid slice"
                    className="w-full h-full block"
                    aria-hidden="true"
                  >
                    <rect width="280" height="165" fill="#071D52" />
                    <path
                      d="M0 18 Q60 6 125 22 T240 16 L280 12 L280 0 L0 0 Z"
                      fill="#0D2F7A"
                    />
                    <text
                      x="170"
                      y="14"
                      fill="#93C5FD"
                      fontSize="8"
                      fontWeight="600"
                    >
                      Pel. Cilacap
                    </text>
                    <circle
                      cx={(mapPos.x / 100) * 280}
                      cy={(mapPos.y / 100) * 165}
                      r="36"
                      fill="#1463FF"
                      fillOpacity="0.2"
                      stroke="#60A5FA"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={(mapPos.x / 100) * 280}
                      cy={(mapPos.y / 100) * 165}
                      r="5.5"
                      fill="#1463FF"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  </svg>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[7px] bg-[#041132]/85 text-white text-[10px] font-semibold backdrop-blur-sm">
                    {isEdit
                      ? "Geser titik untuk mengubah lokasi"
                      : "Klik peta untuk memindahkan titik"}
                  </span>
                </div>
              </div>
            </section>

            {/* 3. Perangkat Komunikasi */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    3
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Perangkat Komunikasi
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Transceiver yang menerima sinyal dari kapal
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {
                    [
                      deviceType,
                      frequencyMhz,
                      txPowerW,
                      antenna,
                      firmware,
                      backhaul,
                    ].filter(Boolean).length
                  }{" "}
                  dari 6 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Jenis perangkat</label>
                  <select
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Transceiver radio">Transceiver radio</option>
                    <option value="AIS + Radio VHF">AIS + Radio VHF</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Frekuensi *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={frequencyMhz}
                      onChange={(e) => setFrequencyMhz(e.target.value)}
                      className={`${inputCls} pr-12 tabular-nums`}
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      MHz
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Daya pancar</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={txPowerW}
                      onChange={(e) => setTxPowerW(e.target.value)}
                      className={`${inputCls} pr-9 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      W
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Antena</label>
                  <select
                    value={antenna}
                    onChange={(e) => setAntenna(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Pilih antena</option>
                    <option value="Omni 6 dBi">Omni 6 dBi</option>
                    <option value="Omni 9 dBi">Omni 9 dBi</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Firmware</label>
                  <input
                    type="text"
                    value={firmware}
                    onChange={(e) => setFirmware(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Penerusan data</label>
                  <select
                    value={backhaul}
                    onChange={(e) => setBackhaul(e.target.value)}
                    className={inputCls}
                  >
                    <option value="Seluler 4G">Seluler 4G</option>
                    <option value="Satelit IoT">Satelit IoT</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 4. Daya dan Fisik */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    4
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Daya dan Fisik
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Sumber daya dan ukuran unit
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {
                    [
                      solarPowerW,
                      batteryAh,
                      navLamp,
                      mastHeight,
                      buoyDiameter,
                      material,
                      anchor,
                      weightKg,
                    ].filter(Boolean).length
                  }{" "}
                  dari 8 terisi
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Panel surya *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={solarPowerW}
                      onChange={(e) => setSolarPowerW(e.target.value)}
                      className={`${inputCls} pr-9 tabular-nums`}
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      W
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Baterai *</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={batteryAh}
                      onChange={(e) => setBatteryAh(e.target.value)}
                      className={`${inputCls} pr-10 tabular-nums`}
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      Ah
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Lampu navigasi</label>
                  <select
                    value={navLamp}
                    onChange={(e) => setNavLamp(e.target.value)}
                    className={inputCls}
                  >
                    <option value="LED 5 mil">LED 5 mil</option>
                    <option value="LED 3 mil">LED 3 mil</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Tinggi tiang</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={mastHeight}
                      onChange={(e) => setMastHeight(e.target.value)}
                      className={`${inputCls} pr-9 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      m
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Diameter pelampung</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={buoyDiameter}
                      onChange={(e) => setBuoyDiameter(e.target.value)}
                      className={`${inputCls} pr-9 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      m
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Material</label>
                  <select
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Pilih material</option>
                    <option value="Baja dan fiberglass">
                      Baja dan fiberglass
                    </option>
                    <option value="Polietilena marin">Polietilena marin</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Jangkar</label>
                  <select
                    value={anchor}
                    onChange={(e) => setAnchor(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Pilih jenis</option>
                    <option value="Rantai dan blok beton">
                      Rantai dan blok beton
                    </option>
                    <option value="Jangkar ulir laut">Jangkar ulir laut</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Berat</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      placeholder="0"
                      className={`${inputCls} pr-10 tabular-nums`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10.5px] font-semibold text-[#94A3B8]">
                      kg
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* 5. Pemeliharaan */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    5
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Pemeliharaan
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Jadwal inspeksi dan penanggung jawab
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[#1463FF]">
                  {
                    [
                      interval,
                      lastInspection,
                      nextInspection,
                      technician,
                      note,
                    ].filter(Boolean).length
                  }{" "}
                  dari 5 terisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Interval inspeksi *</label>
                  <select
                    value={interval}
                    onChange={(e) => setInterval(e.target.value)}
                    className={inputCls}
                  >
                    <option value="3 bulan">3 bulan</option>
                    <option value="6 bulan">6 bulan</option>
                    <option value="1 tahun">1 tahun</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Inspeksi terakhir</label>
                  <input
                    type="text"
                    value={lastInspection}
                    onChange={(e) => setLastInspection(e.target.value)}
                    placeholder="Pilih tanggal"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Inspeksi berikutnya</label>
                  <input
                    type="text"
                    value={nextInspection}
                    onChange={(e) => setNextInspection(e.target.value)}
                    placeholder="Otomatis dari interval"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Penanggung jawab</label>
                  <select
                    value={technician}
                    onChange={(e) => setTechnician(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">Pilih teknisi</option>
                    <option value="Tim Teknis Pelabuhan">
                      Tim Teknis Pelabuhan
                    </option>
                    <option value="PT Mitra Bahari Teknik">
                      PT Mitra Bahari Teknik
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>Catatan</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Catatan pemasangan (opsional)"
                  className={inputCls}
                />
              </div>
            </section>
          </div>

          {/* RIGHT STICKY COLUMN */}
          <div className="space-y-4 xl:sticky xl:top-4">
            {/* Pratinjau Kartu Mercusuar */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Pratinjau Kartu Mercusuar
              </h2>

              <div className="rounded-[12px] border border-[#E5EAF2] p-3 space-y-2.5 bg-[#FAFBFD]">
                <div className="relative rounded-[10px] overflow-hidden bg-gradient-to-b from-[#DCEBFE] to-[#EAF3FF] border border-[#D8E7FF] h-[112px] flex items-center justify-center">
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-[#1463FF] text-[10px] font-semibold">
                    {status}
                  </span>
                  <span className="absolute top-2 right-2.5 text-[10px] font-bold text-[#475569] tabular-nums">
                    {unitId || "MA-07"}
                  </span>
                  <div className="w-[140px]">
                    <BuoyIllustration active={status === "Aktif"} />
                  </div>
                </div>

                <div>
                  <p className="text-[14px] font-bold text-[#0F172A] leading-tight">
                    {unitId || "MA-07"} · {location || "Lokasi Baru"}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {zone} · {distanceKm || "0"} km dari pantai
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[#E5EAF2]">
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Jangkauan</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {rangeKm || "0"} km
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Panel surya</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {solarPowerW || "0"} W
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Baterai</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {batteryAh || "0"} Ah
                    </p>
                  </div>
                  <div>
                    <p className="text-[9.5px] text-[#94A3B8]">Tiang</p>
                    <p className="text-[11.5px] font-bold text-[#0F172A] tabular-nums">
                      {mastHeight || "0"} m
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[9px] bg-[#EEF4FF] border border-[#D8E7FF] px-3 py-2 text-[11px] font-semibold text-[#1D4ED8]">
                Kartu ini tampil di daftar Mercusuar Apung
              </div>
            </section>

            {/* Kelengkapan Data */}
            <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Kelengkapan Data
                </h2>
                <span className="text-[11px] font-bold text-[#1463FF] tabular-nums">
                  {completedCount} dari 5 bagian
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1463FF] transition-all duration-300"
                  style={{ width: `${(completedCount / 5) * 100}%` }}
                />
              </div>

              <ul className="space-y-2 text-[11.5px]">
                {sectionChecks.map((s) => (
                  <li key={s.label} className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold shrink-0 ${
                        s.done
                          ? "bg-[#1463FF] text-white"
                          : "border border-[#CBD5E1] text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span
                      className={
                        s.done ? "text-[#334155] font-medium" : "text-[#94A3B8]"
                      }
                    >
                      {s.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Conditional Bottom Card */}
            {!isEdit ? (
              <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-3">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Setelah Disimpan
                </h2>
                <div className="space-y-2.5 text-[11.5px]">
                  {[
                    {
                      num: "1",
                      title: "Mercusuar muncul di Data Master",
                      sub: "dan siap menerima sinyal kapal",
                    },
                    {
                      num: "2",
                      title: "Jangkauan digambar di peta",
                      sub: "tampil di Radar Kapal dan Live Maps",
                    },
                    {
                      num: "3",
                      title: "Pemantauan otomatis",
                      sub: "sinyal, baterai, dan update terakhir",
                    },
                  ].map((item) => (
                    <div key={item.num} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {item.num}
                      </span>
                      <div>
                        <p className="font-bold text-[#0F172A] leading-tight">
                          {item.title}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8]">
                          {item.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <>
                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Informasi Unit
                  </h2>
                  <div className="space-y-1.5 text-[11.5px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Dibuat</span>
                      <span className="font-bold text-[#0F172A]">
                        {initialBuoy!.createdMeta}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Terakhir diubah</span>
                      <span className="font-bold text-[#0F172A]">
                        {initialBuoy!.updatedMeta}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Status</span>
                      <span className="font-bold text-[#1463FF]">
                        {deactivated ? "Nonaktif" : status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#94A3B8]">Update terakhir</span>
                      <span className="font-bold text-[#0F172A]">
                        {initialBuoy!.lastUpdate}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Nonaktifkan Mercusuar
                  </h2>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    Unit nonaktif tidak tampil di Radar dan Live Maps. Data dan
                    riwayat sinyal tetap tersimpan.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeactivated((prev) => !prev);
                      showToast(
                        deactivated
                          ? `${unitId} diaktifkan kembali.`
                          : `${unitId} dinonaktifkan sementara.`
                      );
                    }}
                    className="w-full h-[34px] rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#334155] text-[12px] font-semibold transition-colors cursor-pointer"
                  >
                    {deactivated
                      ? "Aktifkan Kembali Mercusuar"
                      : "Nonaktifkan Mercusuar"}
                  </button>
                </section>
              </>
            )}
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
