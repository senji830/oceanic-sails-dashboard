"use client";

import React, { useState, useSyncExternalStore } from "react";
import { AdminShell } from "@/components/admin-shell";
import {
  getSettingsServerSnapshot,
  getSettingsSnapshot,
  recordWeatherTestSync,
  subscribeSettings,
  updateWeatherConfig,
} from "@/components/settings-data";
import {
  SettingsSubpageBar,
  SettingsToast,
  SettingsToggle,
} from "@/components/settings-ui";

export default function PengaturanCuacaPage() {
  const state = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );

  const [draft, setDraft] = useState(state.weather);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  const inputCls =
    "w-full h-[38px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12.5px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF] transition-colors";
  const labelCls = "block text-[11.5px] font-semibold text-[#334155] mb-1.5";
  const cardCls =
    "rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]";

  return (
    <AdminShell
      title="Pengaturan · Konfigurasi API Cuaca Maritim (BMKG)"
      activeHref="/pengaturan"
    >
      <div className="space-y-4">
        <SettingsToast message={toast} />
        <SettingsSubpageBar active="cuaca" />

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4 min-w-0">
            {/* 1. Koneksi Endpoint API Cuaca Maritim */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  1. Koneksi Endpoint API Cuaca Maritim
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Sumber data tinggi gelombang 12 jam, kecepatan angin, suhu
                  laut, dan visibilitas perairan.
                </p>
              </div>

              <div>
                <label className={labelCls}>
                  URL Endpoint Prakiraan Maritim
                </label>
                <input
                  type="url"
                  value={draft.endpointUrl}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, endpointUrl: e.target.value }))
                  }
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className={labelCls}>Kode Wilayah Perairan</label>
                  <input
                    type="text"
                    value={draft.areaCode}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, areaCode: e.target.value }))
                    }
                    className={`${inputCls} text-[#1463FF] font-semibold`}
                  />
                </div>
                <div>
                  <label className={labelCls}>
                    Interval Tarik Data Otomatis
                  </label>
                  <select
                    value={draft.fetchInterval}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, fetchInterval: e.target.value }))
                    }
                    className={inputCls}
                  >
                    <option value="Setiap 15 menit">Setiap 15 menit</option>
                    <option value="Setiap 30 menit">Setiap 30 menit</option>
                    <option value="Setiap 60 menit">Setiap 60 menit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  API Key Layanan (Opsional untuk Feed Publik)
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, apiKey: e.target.value }))
                  }
                  placeholder="Masukkan API key jika menggunakan endpoint mitra khusus..."
                  className={inputCls}
                />
              </div>
            </section>

            {/* 2. Ambang Batas Peringatan Cuaca & Broadcast */}
            <section className={`${cardCls} space-y-4`}>
              <div>
                <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                  2. Ambang Batas Peringatan Cuaca &amp; Broadcast
                </h2>
                <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                  Menentukan batas otomatis peringatan cuaca ekstrem pada
                  Dashboard, Radar, dan Izin Berlayar.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={labelCls}>Batas Gelombang Waspada</label>
                  <input
                    type="text"
                    value={draft.cautionWaveM}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, cautionWaveM: e.target.value }))
                    }
                    className={`${inputCls} font-bold tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Batas Gelombang Bahaya</label>
                  <input
                    type="text"
                    value={draft.dangerWaveM}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, dangerWaveM: e.target.value }))
                    }
                    className={`${inputCls} font-bold tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Batas Kecepatan Angin</label>
                  <input
                    type="text"
                    value={draft.maxWindKn}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, maxWindKn: e.target.value }))
                    }
                    className={`${inputCls} font-bold tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Visibilitas Minimum</label>
                  <input
                    type="text"
                    value={draft.minVisibilityKm}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        minVisibilityKm: e.target.value,
                      }))
                    }
                    className={`${inputCls} font-bold tabular-nums`}
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Sinkronkan grafik prakiraan gelombang 12 jam ke Dashboard
                      utama
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Menampilkan puncak gelombang harian secara otomatis pada
                      kartu cuaca
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.syncWaveChartDashboard}
                    onChange={(next) =>
                      setDraft((p) => ({ ...p, syncWaveChartDashboard: next }))
                    }
                    label="Sinkronkan grafik prakiraan gelombang 12 jam ke Dashboard"
                  />
                </div>

                <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      Tampilkan saran Broadcast Peringatan saat prakiraan
                      melewati batas waspada
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Memudahkan admin mengirim peringatan ke seluruh armada
                      aktif di laut
                    </p>
                  </div>
                  <SettingsToggle
                    checked={draft.suggestBroadcastOnCaution}
                    onChange={(next) =>
                      setDraft((p) => ({
                        ...p,
                        suggestBroadcastOnCaution: next,
                      }))
                    }
                    label="Tampilkan saran Broadcast Peringatan"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11.5px] text-[#94A3B8]">
                  Ambang batas berlaku langsung pada pengecekan cuaca Izin
                  Berlayar.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(state.weather);
                      showToast("Perubahan konfigurasi cuaca dibatalkan.");
                    }}
                    className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateWeatherConfig(draft);
                      showToast(
                        "Konfigurasi API Cuaca Maritim (BMKG) berhasil disimpan."
                      );
                    }}
                    className="h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold shadow-[0_2px_8px_rgba(20,99,255,0.24)] cursor-pointer"
                  >
                    Simpan Konfigurasi Cuaca
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="space-y-4">
            {/* Data Cuaca Terakhir Diterima */}
            <section className={`${cardCls} space-y-3.5`}>
              <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                Data Cuaca Terakhir Diterima
              </h2>

              <div className="rounded-[11px] bg-[#F5F9FF] border border-[#DCE8FF] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1463FF]">
                    <span className="w-2 h-2 rounded-full bg-[#1463FF]" />
                    <span>HTTP 200 OK · Tersinkron</span>
                  </span>
                  <span className="text-[10.5px] text-[#94A3B8] tabular-nums">
                    {state.lastWeatherSyncTime}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Gelombang Saat Ini</span>
                    <span className="font-bold text-[#0F172A]">
                      1,8 m (Sedang)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Puncak 12 Jam</span>
                    <span className="font-bold text-[#1463FF]">
                      2,4 m pada 01.00 WIB
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Kecepatan Angin</span>
                    <span className="font-bold text-[#0F172A]">12 kn</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">
                      Visibilitas &amp; Suhu Laut
                    </span>
                    <span className="font-bold text-[#0F172A]">
                      8 km · 29°C
                    </span>
                  </div>
                </div>

                <p className="text-[10.5px] text-[#94A3B8] pt-1.5 border-t border-[#DCE8FF]">
                  Sumber: Feed Maritim Cilacap (M.18)
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  recordWeatherTestSync();
                  showToast(
                    "Uji tarik data cuaca BMKG berhasil (HTTP 200 OK)."
                  );
                }}
                className="w-full h-[36px] rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Uji Tarik Data Cuaca Sekarang
              </button>
            </section>

            {/* Riwayat Sinkronisasi API */}
            <section className={`${cardCls} space-y-3`}>
              <div>
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Riwayat Sinkronisasi API
                </h2>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">
                  {Math.min(4, state.weatherSyncLogs.length)} penarikan data
                  otomatis terakhir
                </p>
              </div>

              <div className="space-y-2">
                {state.weatherSyncLogs.slice(0, 4).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-[#0F172A] truncate">
                        {log.timestamp}
                      </p>
                      <p className="text-[10.5px] text-[#94A3B8] truncate mt-0.5">
                        {log.summary}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[10.5px] font-semibold shrink-0">
                      {log.statusCode}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[10.5px] text-[#94A3B8] text-center pt-1">
                Jika API gagal 3x berturut-turut, sistem memakai data cache.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
