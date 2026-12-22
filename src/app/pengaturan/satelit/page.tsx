"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import {
  getSettingsServerSnapshot,
  getSettingsSnapshot,
  recordSatellitePing,
  subscribeSettings,
  updateSatelliteConfig,
} from "@/components/settings-data";
import {
  SettingsSubpageBar,
  SettingsToast,
  SettingsToggle,
} from "@/components/settings-ui";

const SATELLITE_VESSELS = [
  {
    name: "KM Bahari 07",
    transponder: "SAT-OS-0107",
    status: "Aktif",
  },
  {
    name: "KM Mutiara",
    transponder: "SAT-OS-0112",
    status: "Aktif",
  },
  {
    name: "KM Samudra Jaya",
    transponder: "SAT-OS-0115 · Prioritas SOS",
    status: "Aktif",
  },
  {
    name: "KM Tirta Kencana",
    transponder: "SAT-OS-0119",
    status: "Standby",
  },
  {
    name: "KM Sinar Samudra",
    transponder: "SAT-OS-0124",
    status: "Standby",
  },
];

export default function PengaturanSatelitPage() {
  const state = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );

  const [draft, setDraft] = useState(state.satellite);
  const [tokenRenewCount, setTokenRenewCount] = useState(0);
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
      title={`Pengaturan · Konfigurasi Satelit Wilayah (${draft.satelliteId})`}
      activeHref="/pengaturan"
    >
      <div className="space-y-4">
        <SettingsToast message={toast} />
        <SettingsSubpageBar active="satelit" />

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4 min-w-0">
            {/* 1. Identitas & Autentikasi Satelit Wilayah */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  1. Identitas &amp; Autentikasi Satelit Wilayah
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Konfigurasi jalur komunikasi satelit perusahaan untuk cakupan
                  anti blank-spot di laut lepas.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>ID Satelit Wilayah</label>
                  <input
                    type="text"
                    value={draft.satelliteId}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, satelliteId: e.target.value }))
                    }
                    className={`${inputCls} text-[#1463FF] font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Wilayah Cakupan Aktif</label>
                  <input
                    type="text"
                    value={draft.coverageArea}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, coverageArea: e.target.value }))
                    }
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Endpoint Gateway Satelit</label>
                <input
                  type="text"
                  value={draft.endpointUrl}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, endpointUrl: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Token Akses Gateway Satelit</label>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <input
                    type="text"
                    value={draft.accessToken}
                    readOnly
                    className={`${inputCls} bg-[#FAFBFD] text-[#64748B] font-mono text-[12px]`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextCount = tokenRenewCount + 1;
                      setTokenRenewCount(nextCount);
                      setDraft((p) => ({
                        ...p,
                        accessToken: `sat_live_r${nextCount}_••••••••••••••••`,
                      }));
                      showToast(
                        "Token akses gateway satelit berhasil diperbarui (simulasi)."
                      );
                    }}
                    className="h-[38px] px-4 rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold shrink-0 cursor-pointer transition-colors"
                  >
                    Perbarui Token
                  </button>
                </div>
              </div>
            </section>

            {/* 2. Interval Transmisi & Pengalihan Anti Blank-Spot */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  2. Interval Transmisi &amp; Pengalihan Anti Blank-Spot
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Atur frekuensi pengiriman koordinat dan prioritas sinyal saat
                  jaringan mercusuar terganggu.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>Interval Kirim Koordinat GPS</label>
                  <select
                    value={draft.gpsInterval}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, gpsInterval: e.target.value }))
                    }
                    className={inputCls}
                  >
                    <option value="Setiap 30 detik (Mode Presisi)">
                      Setiap 30 detik (Mode Presisi)
                    </option>
                    <option value="Setiap 60 detik (Mode Hemat Kuota)">
                      Setiap 60 detik (Mode Hemat Kuota)
                    </option>
                    <option value="Setiap 5 menit (Mode Siaga)">
                      Setiap 5 menit (Mode Siaga)
                    </option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Prioritas Jalur Sinyal SOS</label>
                  <input
                    type="text"
                    value={draft.sosPriority}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, sosPriority: e.target.value }))
                    }
                    className={`${inputCls} bg-[#F0F6FF] border-[#CFE0FF] text-[#1463FF] font-semibold`}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Pengalihan otomatis saat unit Mercusuar Apung offline
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Kapal di radius unit terputus langsung terhubung ke
                      satelit {draft.satelliteId}
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.autoFailoverBuoyOffline}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, autoFailoverBuoyOffline: next }))
                    }
                    label="Pengalihan otomatis saat mercusuar offline"
                  />
                </div>

                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Sinkronisasi antrean offline dari aplikasi Kru &amp;
                      Nahkoda
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Menerima log tangkapan sementara secara terkompresi di
                      tengah laut
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.syncOfflineQueue}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, syncOfflineQueue: next }))
                    }
                    label="Sinkronisasi antrean offline aplikasi Kru dan Nahkoda"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11.5px] text-[#94A3B8]">
                  Perubahan konfigurasi langsung tercatat di Log Aktivitas.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(state.satellite);
                      showToast("Perubahan konfigurasi satelit dibatalkan.");
                    }}
                    className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSatelliteConfig(draft);
                      showToast(
                        `Konfigurasi Satelit Wilayah (${draft.satelliteId}) disimpan.`
                      );
                    }}
                    className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_2px_8px_rgba(20,99,255,0.24)] cursor-pointer"
                  >
                    Simpan Konfigurasi Satelit
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-4">
            {/* Status Koneksi Satelit */}
            <section className={`${cardCls} space-y-3.5`}>
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Status Koneksi Satelit
              </h2>

              <div className="rounded-[11px] bg-[#F5F9FF] border border-[#DCE8FF] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1463FF]">
                    <span className="w-2 h-2 rounded-full bg-[#1463FF]" />
                    <span>Terhubung · Stabil</span>
                  </span>
                  <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                    {state.lastSatPing}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Latensi Rata-rata</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      420 ms
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Beban Jalur Backup</span>
                    <span className="font-bold text-[#0F172A]">
                      1 Sektor (Pengganti MA-04)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Kuota Data Bulan Ini</span>
                    <span className="font-bold text-[#0F172A] tabular-nums">
                      18,4 GB / 50 GB
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  recordSatellitePing();
                  showToast(
                    `Uji koneksi Satelit ${draft.satelliteId} sukses (420 ms).`
                  );
                }}
                className="w-full h-[36px] rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Uji Koneksi Satelit Sekarang
              </button>
            </section>

            {/* Kapal Terdaftar ID Satelit */}
            <section className={`${cardCls} space-y-3`}>
              <div>
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Kapal Terdaftar ID Satelit ({SATELLITE_VESSELS.length})
                </h2>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  Hanya kapal dengan ID terdaftar yang dapat mengakses sinyal
                </p>
              </div>

              <div className="space-y-2">
                {SATELLITE_VESSELS.map((v) => (
                  <div
                    key={v.transponder}
                    className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-[#0F172A] truncate">
                        {v.name}
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8] truncate mt-0.5">
                        ID Transponder: {v.transponder}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${
                        v.status === "Aktif"
                          ? "bg-[#EEF4FF] text-[#1463FF]"
                          : "bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]"
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[10.5px] text-[#94A3B8] text-center pt-1">
                Data contoh prototipe ·{" "}
                <Link
                  href="/data-kapal"
                  className="text-[#1463FF] font-semibold hover:underline"
                >
                  Registrasi ID baru di Data Kapal
                </Link>
              </p>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
