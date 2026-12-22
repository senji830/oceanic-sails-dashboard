"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { LiveMapsCanvas } from "@/components/live-maps-canvas";
import {
  INITIAL_INCIDENTS,
  formatElapsed,
  type IncidentLogEntry,
  type IncidentStatus,
} from "@/components/sos-data";

const DEFAULT_LAYERS = {
  batasWilayah: true,
  zonaBahaya: true,
  rute: true,
  mercusuar: true,
  cuaca: false,
};

function IncidentDetailContent() {
  const params = useParams<{ id: string }>();
  const incidentId = decodeURIComponent(params?.id ?? "INS-0128");
  const baseIncident =
    INITIAL_INCIDENTS.find((i) => i.id === incidentId) ?? INITIAL_INCIDENTS[0];

  const [step, setStep] = useState<number>(baseIncident.currentStep);
  const [status, setStatus] = useState<IncidentStatus>(baseIncident.status);
  const [logs, setLogs] = useState<IncidentLogEntry[]>(baseIncident.logs);
  const [outcome, setOutcome] = useState<string>("");
  const [assignee, setAssignee] = useState<string>("Admin Sari");
  const [notes, setNotes] = useState<string>("");
  const [elapsedTick, setElapsedTick] = useState<number>(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (status === "Selesai") return;
    const timer = window.setInterval(() => {
      setElapsedTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  function nowShort(): string {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}.${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  }

  function appendLog(title: string, detail: string) {
    setLogs((prev) => [
      { time: nowShort(), title, detail, highlight: true },
      ...prev.map((l) => ({ ...l, highlight: false })),
    ]);
  }

  function handleConfirmSkipper() {
    if (step < 3) setStep(3);
    if (status === "Aktif") setStatus("Ditangani");
    appendLog(
      `Admin mengonfirmasi ke ${baseIncident.skipper}`,
      `Telepon ${baseIncident.skipperPhone} terhubung, kondisi kru aman`
    );
    setToast(`Konfirmasi ke ${baseIncident.skipper} berhasil dicatat di Log Insiden.`);
  }

  function handleBroadcastWarning() {
    appendLog(
      "Peringatan zona bahaya dikirim ke kapal lain",
      "Disiarkan ke 3 kapal berlayar di Perairan Selatan Cilacap"
    );
    setToast("Peringatan zona bahaya 2,4 m disiarkan ke 3 kapal berlayar lain.");
  }

  function handleRequestHelper(helperName: string) {
    if (step < 3) setStep(3);
    if (status === "Aktif") setStatus("Ditangani");
    appendLog(
      `Permintaan bantuan dikirim ke ${helperName}`,
      `Koordinat ${baseIncident.coordinates} diteruskan`
    );
    setToast(`Permintaan bantuan telah dikirim ke ${helperName}.`);
  }

  function handleSaveNotes() {
    appendLog(
      `Catatan penanganan disimpan oleh ${assignee}`,
      notes.trim() || "Catatan kronologi diperbarui"
    );
    setToast("Catatan penanganan berhasil disimpan.");
  }

  function handleCloseIncident() {
    setStep(4);
    setStatus("Selesai");
    appendLog(
      `Insiden ditutup oleh ${assignee}`,
      outcome ? `Hasil: ${outcome}` : "Penanganan dinyatakan selesai"
    );
    setToast(`Insiden ${baseIncident.id} berhasil ditutup dan diarsipkan.`);
  }

  const progressPct = ((Math.min(4, Math.max(1, step)) - 1) / 3) * 94;

  return (
    <AdminShell
      title="SOS dan Insiden"
      activeHref="/sos-insiden"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Animated Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-3">
            <Link
              href="/sos-insiden"
              title="Kembali ke SOS dan Insiden"
              className="w-8 h-8 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#334155] flex items-center justify-center transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <p className="text-[11px] text-[#94A3B8] font-medium">
                SOS dan Insiden / {baseIncident.id}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  {baseIncident.type} · {baseIncident.shipName}
                </h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    status === "Aktif"
                      ? "bg-[#FEE2E2] text-[#DC2626]"
                      : status === "Ditangani"
                        ? "bg-[#EEF4FF] text-[#1D4ED8]"
                        : "bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {status}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[12px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
          >
            Cetak Laporan
          </button>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)] gap-4 items-start">
          {/* LEFT COLUMN */}
          <div className="space-y-4">
            {/* 1. Status Penanganan */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "50ms" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Status Penanganan
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums ${
                    status === "Selesai"
                      ? "bg-[#F1F5F9] text-[#475569]"
                      : "bg-[#FEE2E2] text-[#DC2626]"
                  }`}
                >
                  {status === "Selesai"
                    ? "Selesai ditangani"
                    : `Berjalan ${formatElapsed(
                        baseIncident.elapsedSeconds + elapsedTick
                      )}`}
                </span>
              </div>

              <div className="relative flex items-start justify-between px-2">
                <div className="absolute left-6 right-6 top-2.5 h-[2px] bg-[#E2E8F0]" />
                <div
                  className="absolute left-6 top-2.5 h-[2px] bg-[#1463FF] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
                {baseIncident.stepLabels.map((label, idx) => {
                  const stepNum = idx + 1;
                  const completed = stepNum < step || status === "Selesai";
                  const active = stepNum === step && status !== "Selesai";
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStep(stepNum)}
                      className="relative z-10 flex flex-col items-center text-center gap-1 cursor-pointer group"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all duration-300 ${
                          completed
                            ? "bg-[#1463FF] border-[#1463FF] text-white"
                            : active
                              ? "bg-white border-[#1463FF] text-[#1463FF] ring-4 ring-[#1463FF]/15"
                              : "bg-white border-[#CBD5E1] text-transparent group-hover:border-[#94A3B8]"
                        }`}
                      >
                        {completed ? "✓" : active ? "•" : ""}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          completed || active ? "text-[#0F172A]" : "text-[#94A3B8]"
                        }`}
                      >
                        {label}
                      </span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {baseIncident.stepSubtitles[idx]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11.5px] text-[#64748B] mt-4 pt-3 border-t border-[#F1F5F9]">
                {baseIncident.nextStepHint}
              </p>
            </section>

            {/* 2. Aksi Penanganan */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "90ms" }}
            >
              <h2 className="text-[14px] font-bold text-[#0F172A]">
                Aksi Penanganan
              </h2>
              <p className="text-[11.5px] text-[#64748B] mb-3.5">
                Pilih tindakan. Semua aksi tercatat di log insiden.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Action 1 */}
                <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="w-7 h-7 rounded-[8px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center mb-2.5">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-3.5 h-3.5"
                      >
                        <rect x="6" y="3" width="12" height="18" rx="2" />
                        <path d="M12 17h.01" />
                      </svg>
                    </div>
                    <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                      Konfirmasi ke Nahkoda
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                      Hubungi {baseIncident.skipper} ({baseIncident.skipperPhone})
                      dan catat kondisi kapal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmSkipper}
                    className="self-start px-3.5 py-1.5 rounded-[8px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[11.5px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Hubungi Nahkoda
                  </button>
                </div>

                {/* Action 2 */}
                <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="w-7 h-7 rounded-[8px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center mb-2.5">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-3.5 h-3.5"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 20c1.4-3.4 4.2-5 7-5s5.6 1.6 7 5" />
                      </svg>
                    </div>
                    <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                      Kirim Bantuan
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                      Tim SAR atau kapal terdekat: KM Bahari 07 berjarak 14 km.
                    </p>
                  </div>
                  <Link
                    href={`/sos-insiden/${baseIncident.id}/kirim-bantuan`}
                    className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-all active:scale-[0.98]"
                  >
                    Pilih Bantuan
                  </Link>
                </div>

                {/* Action 3 */}
                <div className="card-interactive rounded-[12px] bg-[#F8FAFC] border border-[#E5EAF2] p-3.5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="w-7 h-7 rounded-[8px] bg-[#EEF4FF] text-[#1463FF] flex items-center justify-center mb-2.5">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-3.5 h-3.5"
                      >
                        <path d="M10.3 3.9 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                        <path d="M12 9v4" />
                        <path d="M12 17h.01" />
                      </svg>
                    </div>
                    <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                      Peringatan ke Kapal Lain
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                      Siarkan zona bahaya 2,4 m ke 3 kapal berlayar lain.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleBroadcastWarning}
                    className="self-start px-3.5 py-1.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Kirim Peringatan
                  </button>
                </div>
              </div>
            </section>

            {/* 3. Catatan dan Penutupan */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "130ms" }}
            >
              <h2 className="text-[14px] font-bold text-[#0F172A]">
                Catatan dan Penutupan
              </h2>
              <p className="text-[11.5px] text-[#64748B] mb-3.5">
                Insiden bisa ditutup setelah bantuan selesai.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1">
                    Hasil penanganan
                  </label>
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="w-full px-3 py-2 rounded-[9px] bg-white border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  >
                    <option value="">Pilih hasil</option>
                    <option value="Kapal aman dan kembali ke rute">
                      Kapal aman dan kembali ke rute
                    </option>
                    <option value="Dievakuasi oleh Tim SAR / kapal terdekat">
                      Dievakuasi oleh Tim SAR / kapal terdekat
                    </option>
                    <option value="Dikawal menuju Pelabuhan Cilacap">
                      Dikawal menuju Pelabuhan Cilacap
                    </option>
                    <option value="Sinyal palsu / terkonfirmasi aman">
                      Sinyal palsu / terkonfirmasi aman
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1">
                    Penanggung jawab
                  </label>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full px-3 py-2 rounded-[9px] bg-[#F8FAFC] border border-[#DCE4F0] text-[12px] text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#334155] mb-1">
                  Catatan penanganan
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tulis kronologi, tindakan yang dilakukan, dan hasilnya..."
                  className="w-full px-3 py-2 rounded-[9px] bg-[#F8FAFC] border border-[#DCE4F0] text-[12px] text-[#0F172A] placeholder:text-[#94A3B8] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[12px] font-semibold transition-all cursor-pointer"
                >
                  Simpan Catatan
                </button>
                <button
                  type="button"
                  onClick={handleCloseIncident}
                  disabled={status === "Selesai"}
                  className={`px-3.5 py-2 rounded-[9px] text-[12px] font-semibold transition-all ${
                    status === "Selesai"
                      ? "bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed"
                      : "bg-[#EEF4FF] hover:bg-[#1463FF] text-[#1D4ED8] hover:text-white cursor-pointer"
                  }`}
                >
                  Tutup Insiden
                </button>
              </div>
            </section>

            {/* 4. Bantuan Terdekat */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "170ms" }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[14px] font-bold text-[#0F172A]">
                  Bantuan Terdekat
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Berdasarkan posisi terakhir
                </span>
              </div>
              <div className="divide-y divide-[#F1F5F9]">
                {[
                  {
                    name: "KM Bahari 07",
                    meta: "Nahkoda Hadi · 14 km · via MA-01",
                    btn: "Minta Bantuan",
                  },
                  {
                    name: "KM Mutiara",
                    meta: "Nahkoda Rizal · 31 km · via MA-03",
                    btn: "Minta Bantuan",
                  },
                  {
                    name: "Pos Patroli Pelabuhan",
                    meta: "Pelabuhan Cilacap · 38 km",
                    btn: "Hubungi",
                  },
                ].map((h) => (
                  <div
                    key={h.name}
                    className="py-2.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-[#1463FF] shrink-0" />
                      <span className="text-[12.5px] font-bold text-[#0F172A]">
                        {h.name}
                      </span>
                      <span className="text-[11.5px] text-[#64748B] truncate">
                        {h.meta}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRequestHelper(h.name)}
                      className="px-3 py-1 rounded-[7px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] text-[#1D4ED8] text-[11.5px] font-semibold transition-colors cursor-pointer"
                    >
                      {h.btn}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-4">
            {/* 1. Posisi Kapal */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "70ms" }}
            >
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Posisi Kapal
                </h2>
                <span className="text-[11px] text-[#94A3B8]">
                  Update 19.18 WIB
                </span>
              </div>

              <div className="relative h-[160px] rounded-[10px] overflow-hidden bg-[#061840] border border-[#0F2A66] mb-3">
                <LiveMapsCanvas
                  mode="mini"
                  layers={DEFAULT_LAYERS}
                  focusShipId={baseIncident.focusShipId}
                  focusBuoyId={baseIncident.focusBuoyId}
                />
                <Link
                  href="/live-maps"
                  title="Buka di Live Maps"
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-[7px] bg-[#061538]/85 border border-white/20 text-white hover:bg-[#1463FF] flex items-center justify-center transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5"
                  >
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#F1F5F9]">
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Posisi</p>
                  <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.coordinates}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Diterima via</p>
                  <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.buoyShort}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Kecepatan</p>
                  <p className="text-[11.5px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.speed}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 text-[11.5px] font-semibold text-[#1D4ED8]">
                <Link href="/live-maps" className="hover:underline">
                  Lihat di Live Maps
                </Link>
                <Link href="/radar-kapal" className="hover:underline">
                  Lihat di Radar
                </Link>
              </div>
            </section>

            {/* 2. Kapal dan Kondisi Lokasi */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "110ms" }}
            >
              <h2 className="text-[13.5px] font-bold text-[#0F172A] mb-3">
                Kapal dan Kondisi Lokasi
              </h2>
              <div className="grid grid-cols-2 gap-y-3 gap-x-3">
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Kapal</p>
                  <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.shipName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Nahkoda</p>
                  <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.skipperCode}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Kru</p>
                  <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.crew} orang
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Kontak</p>
                  <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.skipperPhone}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Gelombang</p>
                  <p
                    className={`text-[12px] font-bold mt-0.5 ${
                      baseIncident.waveDanger ? "text-[#DC2626]" : "text-[#0F172A]"
                    }`}
                  >
                    {baseIncident.wave}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#94A3B8]">Angin</p>
                  <p className="text-[12px] font-bold text-[#0F172A] mt-0.5">
                    {baseIncident.wind}
                  </p>
                </div>
              </div>
            </section>

            {/* 3. Log Insiden */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "150ms" }}
            >
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                  Log Insiden
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1D4ED8] text-[10.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1463FF] animate-pulse" />
                  Live
                </span>
              </div>

              <div className="relative space-y-3.5 pl-4">
                <div className="absolute left-[4.5px] top-1.5 bottom-1.5 w-[1.5px] bg-[#E2E8F0]" />
                {logs.map((entry, idx) => (
                  <div
                    key={`${entry.time}-${entry.title}-${idx}`}
                    className="relative flex items-start gap-2.5 animate-slide-in-right"
                  >
                    <span
                      className={`absolute -left-4 top-1 w-2.5 h-2.5 rounded-full border-2 ${
                        idx === 0
                          ? "bg-[#DC2626] border-[#FEE2E2] ring-4 ring-[#DC2626]/15"
                          : "bg-white border-[#CBD5E1]"
                      }`}
                    />
                    <span className="text-[11px] font-bold text-[#0F172A] tabular-nums shrink-0 w-9">
                      {entry.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-bold text-[#0F172A] leading-snug">
                        {entry.title}
                      </p>
                      <p className="text-[10.5px] text-[#64748B] mt-0.5">
                        {entry.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function SosIncidentDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center text-[13px] text-[#64748B]">
          Memuat detail insiden...
        </div>
      }
    >
      <IncidentDetailContent />
    </Suspense>
  );
}
