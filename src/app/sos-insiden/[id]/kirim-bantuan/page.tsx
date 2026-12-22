"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { SosDispatchMap } from "@/components/sos-dispatch-map";
import { DISPATCH_RECIPIENTS, INITIAL_INCIDENTS } from "@/components/sos-data";

function KirimBantuanContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const incidentId = decodeURIComponent(params?.id ?? "INS-0128");
  const incident =
    INITIAL_INCIDENTS.find((i) => i.id === incidentId) ?? INITIAL_INCIDENTS[0];

  const [selectedIds, setSelectedIds] = useState<string[]>([
    "km-bahari-07",
    "tim-sar",
  ]);
  const [message, setMessage] = useState<string>(
    `SOS ${incident.shipName} di ${incident.coordinates}. Mohon bantuan menuju lokasi. Gelombang ${incident.wave}, angin ${incident.wind}. Kontak ${incident.skipper}: ${incident.skipperPhone}.`
  );
  const [includePosition, setIncludePosition] = useState<boolean>(true);
  const [includeWeather, setIncludeWeather] = useState<boolean>(true);
  const [includeContact, setIncludeContact] = useState<boolean>(true);
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!sentBanner) return;
    const t = window.setTimeout(() => setSentBanner(null), 3500);
    return () => window.clearTimeout(t);
  }, [sentBanner]);

  function toggleRecipient(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const selectedNames = useMemo(() => {
    return DISPATCH_RECIPIENTS.filter((r) => selectedIds.includes(r.id)).map(
      (r) => r.name
    );
  }, [selectedIds]);

  const summaryNamesText =
    selectedNames.length === 0
      ? "Belum ada penerima dipilih"
      : selectedNames.length === 1
        ? selectedNames[0]
        : `${selectedNames.slice(0, -1).join(", ")} dan ${
            selectedNames[selectedNames.length - 1]
          }`;

  function handleSendDispatch() {
    if (selectedIds.length === 0) {
      setSentBanner("Pilih minimal satu penerima bantuan terlebih dahulu.");
      return;
    }
    setSentBanner(
      `Permintaan bantuan dikirim ke ${summaryNamesText}. Mengarahkan kembali ke detail insiden...`
    );
    window.setTimeout(() => {
      router.push(`/sos-insiden/${incident.id}`);
    }, 1200);
  }

  return (
    <AdminShell
      title="SOS dan Insiden"
      activeHref="/sos-insiden"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
    >
      <div className="space-y-4">
        {/* Animated Toast */}
        {sentBanner && (
          <div className="fixed bottom-5 right-5 z-40 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
            <span>{sentBanner}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-3">
            <Link
              href={`/sos-insiden/${incident.id}`}
              title="Kembali ke Detail Insiden"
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
                SOS dan Insiden / {incident.id} / Kirim Bantuan
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <h1 className="text-[20px] font-bold text-[#0F172A] leading-tight">
                  Kirim Bantuan
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FEE2E2] text-[#DC2626] text-[11px] font-semibold">
                  SOS aktif · {incident.shipName}
                </span>
              </div>
            </div>
          </div>

          {/* 3-Step Horizontal Indicator */}
          <div className="flex items-center gap-2 text-[11.5px]">
            <div className="flex items-center gap-1.5 font-bold text-[#0F172A]">
              <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[10.5px] flex items-center justify-center">
                1
              </span>
              <span>Pilih penerima</span>
            </div>
            <span className="w-5 h-[1.5px] bg-[#CBD5E1]" />
            <div className="flex items-center gap-1.5 font-bold text-[#0F172A]">
              <span className="w-5 h-5 rounded-full bg-[#1463FF] text-white text-[10.5px] flex items-center justify-center">
                2
              </span>
              <span>Tulis pesan</span>
            </div>
            <span className="w-5 h-[1.5px] bg-[#CBD5E1]" />
            <div className="flex items-center gap-1.5 font-medium text-[#94A3B8]">
              <span className="w-5 h-5 rounded-full bg-white border border-[#CBD5E1] text-[#94A3B8] text-[10.5px] flex items-center justify-center">
                3
              </span>
              <span>Tinjau dan kirim</span>
            </div>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(310px,1fr)] gap-4 items-stretch">
          {/* Left: Interactive PETA BANTUAN */}
          <div
            className="animate-fade-up min-h-[380px] lg:min-h-[455px] flex"
            style={{ animationDelay: "50ms" }}
          >
            <SosDispatchMap
              selectedIds={selectedIds}
              onToggleRecipient={toggleRecipient}
              shipName={incident.shipName}
              coordinates={incident.coordinates}
              className="w-full h-full"
            />
          </div>

          {/* Right: 1 Pilih penerima + 2 Pesan ke penerima */}
          <div className="space-y-4 flex flex-col">
            {/* Step 1: Pilih penerima */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
              style={{ animationDelay: "90ms" }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                      Pilih penerima
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Bisa lebih dari satu
                    </p>
                  </div>
                </div>
                <span className="text-[11.5px] font-bold text-[#1463FF]">
                  {selectedIds.length} dipilih
                </span>
              </div>

              <div className="space-y-2">
                {DISPATCH_RECIPIENTS.map((item) => {
                  const checked = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleRecipient(item.id)}
                      className={`w-full text-left rounded-[11px] border px-3 py-2.5 flex items-center justify-between gap-2 transition-all duration-200 cursor-pointer ${
                        checked
                          ? "bg-[#F0F6FF] border-[#93C5FD] shadow-[0_2px_8px_rgba(20,99,255,0.08)]"
                          : "bg-white border-[#E5EAF2] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-4 h-4 rounded-[4px] flex items-center justify-center text-[10px] font-bold border transition-colors shrink-0 ${
                            checked
                              ? "bg-[#1463FF] border-[#1463FF] text-white"
                              : "bg-white border-[#CBD5E1] text-transparent"
                          }`}
                        >
                          ✓
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12.5px] font-bold text-[#0F172A] truncate">
                              {item.name}
                            </span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1D4ED8] text-[9.5px] font-semibold shrink-0">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[10.5px] text-[#64748B] truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[12px] font-bold text-[#0F172A]">
                          {item.distanceLabel}
                        </p>
                        <p className="text-[10px] text-[#64748B]">
                          {item.etaLabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Pesan ke penerima */}
            <section
              className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex-1 flex flex-col justify-between"
              style={{ animationDelay: "130ms" }}
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A] leading-tight">
                      Pesan ke penerima
                    </h2>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Terisi otomatis, bisa diubah
                    </p>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] text-[11.5px] text-[#334155] leading-relaxed resize-none"
                />

                {/* 3 Toggle Switches */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                  {[
                    {
                      label: "Sertakan posisi dan peta",
                      value: includePosition,
                      toggle: () => setIncludePosition((v) => !v),
                    },
                    {
                      label: "Sertakan kondisi cuaca",
                      value: includeWeather,
                      toggle: () => setIncludeWeather((v) => !v),
                    },
                    {
                      label: "Sertakan kontak Nahkoda",
                      value: includeContact,
                      toggle: () => setIncludeContact((v) => !v),
                    },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={opt.toggle}
                      className="flex items-center gap-2 text-left cursor-pointer"
                    >
                      <span
                        className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                          opt.value ? "bg-[#1463FF]" : "bg-[#CBD5E1]"
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform ${
                            opt.value ? "translate-x-3.5" : "translate-x-0"
                          }`}
                        />
                      </span>
                      <span className="text-[11px] text-[#334155] font-medium">
                        {opt.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Bottom Action Summary Bar */}
        <section
          className="animate-fade-up rounded-[14px] bg-white border border-[#E5EAF2] px-4 py-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-3"
          style={{ animationDelay: "160ms" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-[9px] bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4"
              >
                <path d="M10.3 3.9 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                <path d="M12 9v4" />
                <path d="M12 17h.01" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-[#0F172A] truncate">
                {selectedIds.length} penerima dipilih: {summaryNamesText}
              </p>
              <p className="text-[11px] text-[#64748B]">
                Setelah dikirim, status SOS menjadi Bantuan dan respons penerima
                tercatat di Log Insiden.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/sos-insiden/${incident.id}`}
              className="px-3.5 py-2 rounded-[9px] text-[12px] font-semibold text-[#1D4ED8] hover:bg-[#F1F6FF] transition-colors"
            >
              Batal
            </Link>
            <button
              type="button"
              onClick={() =>
                setSentBanner("Draf permintaan bantuan berhasil disimpan.")
              }
              className="px-3.5 py-2 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[12px] font-semibold transition-all cursor-pointer"
            >
              Simpan sebagai Draf
            </button>
            <button
              type="button"
              onClick={handleSendDispatch}
              className="px-4 py-2 rounded-[9px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[12px] font-semibold shadow-[0_4px_12px_rgba(220,38,38,0.3)] transition-all active:scale-[0.98] cursor-pointer"
            >
              Kirim Permintaan Bantuan
            </button>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}

export default function KirimBantuanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center text-[13px] text-[#64748B]">
          Memuat halaman kirim bantuan...
        </div>
      }
    >
      <KirimBantuanContent />
    </Suspense>
  );
}
