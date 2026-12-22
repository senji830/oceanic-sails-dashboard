"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  getSettingsServerSnapshot,
  getSettingsSnapshot,
  pingAllBuoyGateways,
  subscribeSettings,
  syncScannerDevice,
  updateGatewayConfig,
} from "@/components/settings-data";
import {
  SettingsSubpageBar,
  SettingsToast,
  SettingsToggle,
} from "@/components/settings-ui";

export default function PengaturanPerangkatPage() {
  const state = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );

  const [draft, setDraft] = useState(state.gateway);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  const inputCls =
    "w-full h-[38px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12.5px] font-medium text-[#0F172A] focus:outline-none focus:border-[#1463FF] transition-colors";
  const labelCls = "block text-[11.5px] font-semibold text-[#334155] mb-1.5";
  const cardCls =
    "rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]";

  return (
    <AdminShell
      title="Pengaturan · Konfigurasi Mercusuar Apung & AI Fish Scanner"
      activeHref="/pengaturan"
    >
      <div className="space-y-4">
        <SettingsToast message={toast} />
        <SettingsSubpageBar active="perangkat" />

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4 min-w-0">
            {/* 1. Gateway Jaringan Mercusuar Apung */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  1. Gateway Jaringan Mercusuar Apung (Kerucut 50 cm)
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Parameter stasiun relay nirkabel terapung untuk memantau
                  sinyal antar-titik zona tangkap.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>
                    Protokol &amp; Frekuensi Relay
                  </label>
                  <input
                    type="text"
                    value={draft.protocolFreq}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, protocolFreq: e.target.value }))
                    }
                    className={`${inputCls} text-[#1463FF] font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    Radius Cakupan Standar per Unit
                  </label>
                  <input
                    type="text"
                    value={draft.defaultRadiusKm}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        defaultRadiusKm: e.target.value,
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Batas Waktu Status Offline</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={draft.offlineTimeoutMin}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          offlineTimeoutMin: e.target.value,
                        }))
                      }
                      className={`${inputCls} pr-28 font-bold`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                      Tanpa sinyal ping
                    </span>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>
                    Ambang Peringatan Baterai Rendah
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={draft.lowBatteryPct}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          lowBatteryPct: e.target.value,
                        }))
                      }
                      className={`${inputCls} pr-32 font-bold`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                      Jadwalkan perawatan
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-bold text-[#0F172A]">
                    Tandai radius sinyal terputus otomatis pada Radar Kapal
                    &amp; Live Maps
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    Langsung memicu notifikasi pemeliharaan unit pada Log
                    Aktivitas
                  </p>
                </div>
                <SettingsToggle
                  checked={draft.autoMarkOfflineRadius}
                  onChange={(next) =>
                    setDraft((p) => ({ ...p, autoMarkOfflineRadius: next }))
                  }
                  label="Tandai radius sinyal terputus otomatis"
                />
              </div>
            </section>

            {/* 2. Kalibrasi Model AI Fish Scanner */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  2. Kalibrasi Model AI Fish Scanner (Aplikasi Kru)
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Aturan deteksi spesies, estimasi berat bersih tangki, dan
                  perlindungan spesies dilindungi.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>
                    Versi Model Deteksi (Offline-First)
                  </label>
                  <input
                    type="text"
                    value={draft.modelVersion}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, modelVersion: e.target.value }))
                    }
                    className={`${inputCls} text-[#1463FF] font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    Ambang Kepercayaan Minimum AI
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={draft.minAiConfidencePct}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          minAiConfidencePct: e.target.value,
                        }))
                      }
                      className={`${inputCls} pr-36 font-bold`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                      Di bawah batas: cek manual
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Kalibrasi pengurang debit air palka &amp; berat es batu
                      otomatis
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Menghitung estimasi berat ikan bersih pada tangki
                      penangkapan
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.autoSubtractWaterIce}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, autoSubtractWaterIce: next }))
                    }
                    label="Kalibrasi pengurang debit air dan es otomatis"
                  />
                </div>

                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Peringatan instan &amp; log pelepasan untuk spesies ikan
                      dilindungi
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Menandai spesies dilindungi secara otomatis pada audit
                      bongkar muat
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.protectedSpeciesAlert}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, protectedSpeciesAlert: next }))
                    }
                    label="Peringatan instan spesies ikan dilindungi"
                  />
                </div>

                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Izinkan input manual cadangan di aplikasi Kru saat cahaya
                      dek minim
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Tetap memerlukan pengesahan PIN Nahkoda sebelum dikunci ke
                      TPI
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.allowManualFallback}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, allowManualFallback: next }))
                    }
                    label="Izinkan input manual cadangan di aplikasi Kru"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(state.gateway);
                    showToast("Perubahan konfigurasi perangkat dibatalkan.");
                  }}
                  className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateGatewayConfig(draft);
                    showToast(
                      "Konfigurasi Mercusuar Apung & AI Fish Scanner disimpan."
                    );
                  }}
                  className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_2px_8px_rgba(20,99,255,0.24)] cursor-pointer"
                >
                  Simpan Konfigurasi Perangkat
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-4">
            {/* Kesehatan Gateway Mercusuar */}
            <section className={`${cardCls} space-y-3.5`}>
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Kesehatan Gateway Mercusuar
              </h2>

              <div className="rounded-[11px] bg-[#F5F9FF] border border-[#DCE8FF] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1463FF]">
                    <span className="w-2 h-2 rounded-full bg-[#1463FF]" />
                    <span>5 dari 6 Unit Terhubung</span>
                  </span>
                  <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                    {state.lastGatewayPing}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Unit Online</span>
                    <span className="font-bold text-[#1463FF]">
                      MA-01, 02, 03, 05, 06
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Unit Tanpa Update</span>
                    <Link
                      href="/mercusuar-apung/MA-04"
                      className="font-bold text-[#DC2626] hover:underline"
                    >
                      MA-04 (Baterai 18%)
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">
                      Rata-rata Kekuatan Sinyal
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      -64 dBm (Kuat)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Jalur Pengganti MA-04</span>
                    <Link
                      href="/pengaturan/satelit"
                      className="font-bold text-[#1463FF] hover:underline"
                    >
                      Satelit {state.satellite.satelliteId}
                    </Link>
                  </div>
                </div>

                <p className="text-[10.5px] text-[#94A3B8] pt-1.5 border-t border-[#DCE8FF]">
                  Stasiun Penerima: Basis Admin Cilacap
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  pingAllBuoyGateways();
                  showToast(
                    "Ping selesai: 5 unit merespons normal, MA-04 dialihkan ke Satelit."
                  );
                }}
                className="w-full h-[36px] rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Ping Semua Unit Mercusuar
              </button>
            </section>

            {/* Sinkronisasi AI Fish Scanner */}
            <section className={`${cardCls} space-y-3`}>
              <div>
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Sinkronisasi AI Fish Scanner
                </h2>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Status versi model offline pada perangkat kru kapal
                </p>
              </div>

              <div className="space-y-2">
                {state.scannerDevices.map((dev) => (
                  <div
                    key={dev.id}
                    className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-[#0F172A] truncate">
                        {dev.vesselName} · {dev.label}
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8] truncate mt-0.5">
                        {dev.detail}
                      </p>
                    </div>
                    {dev.synced ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold shrink-0">
                        Tersinkron
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          syncScannerDevice(dev.id);
                          showToast(
                            `Model v2.4 dikirim ke ${dev.vesselName} (simulasi).`
                          );
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] hover:bg-[#EEF4FF] hover:text-[#1463FF] border border-[#DCE4F0] text-[#334155] text-[10.5px] font-semibold shrink-0 cursor-pointer transition-colors"
                      >
                        Perlu Update
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <p className="text-[10.5px] text-[#94A3B8] text-center pt-1">
                Pembaruan model otomatis dikirim saat perangkat di dermaga.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
