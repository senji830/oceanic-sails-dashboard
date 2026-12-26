"use client";

import React, {
  Suspense,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  DEFAULT_VOYAGE_STANDARDS,
  OperatorAccount,
  OperatorRole,
  SettingsTabKey,
  downloadCsvFile,
  formatRpId,
  getSettingsServerSnapshot,
  getSettingsSnapshot,
  recordBackupNow,
  subscribeSettings,
  updateAppIdentity,
  updateEligibilityRules,
  updateNotificationChannels,
  updatePermissions,
  updatePortInfo,
  updateVoyageStandards,
  upsertOperator,
} from "@/components/settings-data";
import { SettingsToast, SettingsToggle } from "@/components/settings-ui";

const TAB_META: Record<
  SettingsTabKey,
  { number: string; label: string; sub: string; topbarTitle: string }
> = {
  akses: {
    number: "1",
    label: "Akses & Aktivitas",
    sub: "Akun admin, role, log sistem",
    topbarTitle: "Pengaturan · Akses & Aktivitas",
  },
  pelabuhan: {
    number: "2",
    label: "Pelabuhan & Aplikasi",
    sub: "Info pangkalan & identitas",
    topbarTitle: "Pengaturan · Pelabuhan & Identitas Aplikasi",
  },
  aturan: {
    number: "3",
    label: "Aturan & Standar",
    sub: "Kelayakan & estimasi logistik",
    topbarTitle: "Pengaturan · Aturan Kelayakan & Standar Estimasi",
  },
  notifikasi: {
    number: "4",
    label: "Notifikasi & Integrasi",
    sub: "Kanal pesan, API, cadangan",
    topbarTitle: "Pengaturan · Notifikasi, Integrasi & Cadangan Data",
  },
};

function parseTab(raw: string | null): SettingsTabKey {
  if (
    raw === "pelabuhan" ||
    raw === "aturan" ||
    raw === "notifikasi" ||
    raw === "akses"
  ) {
    return raw;
  }
  return "akses";
}

function PengaturanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = parseTab(searchParams.get("tab"));

  const state = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsServerSnapshot
  );

  const [activeTab, setActiveTab] = useState<SettingsTabKey>(urlTab);
  const [toast, setToast] = useState<string | null>(null);

  // Local editable drafts synced on tab actions
  const [permissionsDraft, setPermissionsDraft] = useState(state.permissions);
  const [portDraft, setPortDraft] = useState(state.portInfo);
  const [identityDraft, setIdentityDraft] = useState(state.appIdentity);
  const [rulesDraft, setRulesDraft] = useState(state.eligibilityRules);
  const [standardsDraft, setStandardsDraft] = useState(state.voyageStandards);
  const [notifDraft, setNotifDraft] = useState(state.notificationChannels);

  // Operator modal state
  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [editingOperator, setEditingOperator] =
    useState<OperatorAccount | null>(null);
  const [opId, setOpId] = useState("");
  const [opName, setOpName] = useState("");
  const [opEmail, setOpEmail] = useState("");
  const [opRole, setOpRole] = useState<OperatorRole>("Operator Dermaga");
  const [opStatus, setOpStatus] = useState<"Aktif" | "Nonaktif">("Aktif");

  const logoInputRef = useRef<HTMLInputElement | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  function handleSelectTab(tab: SettingsTabKey) {
    setActiveTab(tab);
    router.replace(tab === "akses" ? "/pengaturan" : `/pengaturan?tab=${tab}`, {
      scroll: false,
    });
  }

  function openAddOperator() {
    const nextNum = String(state.operators.length + 1).padStart(2, "0");
    setEditingOperator(null);
    setOpId(`OPR-${nextNum}`);
    setOpName("");
    setOpEmail("");
    setOpRole("Operator Dermaga");
    setOpStatus("Aktif");
    setOperatorModalOpen(true);
  }

  function openEditOperator(op: OperatorAccount) {
    setEditingOperator(op);
    setOpId(op.id);
    setOpName(op.name);
    setOpEmail(op.email);
    setOpRole(op.role);
    setOpStatus(op.status);
    setOperatorModalOpen(true);
  }

  function handleSaveOperator(e: React.FormEvent) {
    e.preventDefault();
    if (!opId.trim() || !opName.trim() || !opEmail.trim()) {
      showToast("ID, nama, dan email operator wajib diisi.");
      return;
    }
    upsertOperator({
      id: opId.trim().toUpperCase(),
      name: opName.trim(),
      email: opEmail.trim(),
      role: opRole,
      lastLogin: editingOperator ? editingOperator.lastLogin : "Belum pernah login",
      status: opStatus,
    });
    setOperatorModalOpen(false);
    showToast(
      editingOperator
        ? `Data operator ${opName.trim()} diperbarui.`
        : `Operator ${opName.trim()} (${opId.trim().toUpperCase()}) ditambahkan.`
    );
  }

  function togglePermission(
    rowId: string,
    field: "superAdmin" | "operatorDermaga" | "petugasTpi"
  ) {
    setPermissionsDraft((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, [field]: !row[field] } : row
      )
    );
  }

  function handleLogoFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Pilih berkas gambar PNG, JPG, atau SVG.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("Ukuran logo maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setIdentityDraft((prev) => ({
          ...prev,
          logoPreviewUrl: reader.result as string,
          logoFileName: file.name,
        }));
        showToast(`Logo "${file.name}" dipilih. Klik Simpan untuk menerapkan.`);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handleExportLogsCsv() {
    const headers = ["Waktu", "Aktivitas", "Keterangan"];
    const lines = [
      headers.join(","),
      ...state.operatorLogs.map((l) =>
        [`"${l.time}"`, `"${l.title}"`, `"${l.meta}"`].join(",")
      ),
    ];
    downloadCsvFile("log-aktivitas-operator-oceanic-sails.csv", lines.join("\n"));
    showToast("Log aktivitas operator berhasil diekspor ke CSV.");
  }

  function handleDownloadArchive(kind: "csv" | "excel" | "zip") {
    if (kind === "csv") {
      downloadCsvFile(
        "data-kapal-dan-awak-oceanic-sails.csv",
        "ID,Nama,Peran,Status\nADM-01,Admin Utama,Super Admin,Aktif\nOPR-02,Raka Pratama,Operator Dermaga,Aktif\nOPR-03,Nadia Kusuma,Petugas TPI & Keuangan,Aktif"
      );
      showToast("Arsip Data Kapal & Awak (CSV) berhasil diunduh.");
      return;
    }
    if (kind === "excel") {
      downloadCsvFile(
        "tangkapan-dan-keuangan-oceanic-sails.csv",
        "Trip,Nilai Kotor,Modal Trip,Pajak & Retribusi,Nilai Bersih\nTR-2611,34240000,11800000,1369600,21070400\nTR-2609,28900000,10350000,1156000,17394000\nTR-2607,24300000,8545000,972000,14783000"
      );
      showToast("Rekap Tangkapan & Keuangan (Excel/CSV) berhasil diunduh.");
      return;
    }
    const payload = {
      exportedAt: new Date().toISOString(),
      portInfo: state.portInfo,
      appIdentity: {
        appName: state.appIdentity.appName,
        subtitle: state.appIdentity.subtitle,
        certificateFormat: state.appIdentity.certificateFormat,
        timezoneAndUnit: state.appIdentity.timezoneAndUnit,
      },
      operatorsCount: state.operators.length,
      eligibilityRules: state.eligibilityRules,
      voyageStandards: state.voyageStandards,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "arsip-pengaturan-oceanic-sails.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Arsip lengkap pengaturan (simulasi paket) berhasil diunduh.");
  }

  const activeOperatorsCount = state.operators.filter(
    (op) => op.status === "Aktif"
  ).length;

  // Live preview calculation for section 7 (8 awak x 4 hari)
  const previewWaterL = 8 * 4 * (Number(standardsDraft.freshWaterPerCrewL) || 0);
  const previewConsumptionRp =
    8 * 4 * (Number(standardsDraft.dailyConsumptionRp) || 0);

  const inputCls =
    "w-full h-[38px] px-3 rounded-[9px] bg-white border border-[#DCE4F0] text-[12.5px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1463FF] transition-colors";
  const labelCls = "block text-[11.5px] font-semibold text-[#334155] mb-1.5";
  const cardCls =
    "rounded-[14px] bg-white border border-[#E5EAF2] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]";
  const primaryBtnCls =
    "h-[36px] px-4 rounded-[9px] bg-[#1463FF] hover:bg-[#0F52D6] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(20,99,255,0.24)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap";
  const secondaryBtnCls =
    "h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap";

  return (
    <AdminShell
      title={TAB_META[activeTab].topbarTitle}
      activeHref="/pengaturan"
    >
      <div className="space-y-4">
        <SettingsToast message={toast} />

        {/* Page Header */}
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-bold text-[#0F172A] leading-tight">
            Pengaturan Sistem
          </h1>
          <p className="text-[12.5px] text-[#64748B] mt-0.5">
            Kelola akun operator, hak akses, profil pangkalan, standar
            kelayakan, notifikasi, dan pencadangan data.
          </p>
        </div>

        {/* 2-Column Layout: Left Sub-Nav + Right Content */}
        <div className="grid grid-cols-1 xl:grid-cols-[248px_minmax(0,1fr)] gap-4 items-start">
          {/* LEFT SUB-NAV & CONTEXTUAL STATUS */}
          <aside className="space-y-4 xl:sticky xl:top-[68px]">
            <nav
              aria-label="Kategori Pengaturan"
              className="rounded-[14px] bg-white border border-[#E5EAF2] p-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-1"
            >
              {(Object.keys(TAB_META) as SettingsTabKey[]).map((key) => {
                const item = TAB_META[key];
                const isActive = activeTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectTab(key)}
                    aria-current={isActive ? "true" : undefined}
                    className={`w-full text-left rounded-[10px] px-3 py-2.5 transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#EEF4FF] text-[#1463FF]"
                        : "hover:bg-[#F8FAFC] text-[#0F172A]"
                    }`}
                  >
                    <p
                      className={`text-[12.5px] font-bold leading-snug ${
                        isActive ? "text-[#1463FF]" : "text-[#0F172A]"
                      }`}
                    >
                      {item.number}. {item.label}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        isActive ? "text-[#3B82F6]" : "text-[#94A3B8]"
                      }`}
                    >
                      {item.sub}
                    </p>
                  </button>
                );
              })}
            </nav>

            {/* Contextual Sidebar Info Card */}
            {activeTab === "akses" && (
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                <h2 className="text-[12.5px] font-bold text-[#0F172A]">
                  Status Sistem
                </h2>
                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Pangkalan Aktif</span>
                    <span className="font-bold text-[#0F172A]">
                      Cilacap (CLP)
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Operator Terdaftar</span>
                    <span className="font-bold text-[#1463FF]">
                      {activeOperatorsCount} Akun Aktif
                    </span>
                  </div>
                </div>
                <p className="text-[10.5px] text-[#94A3B8] pt-1 border-t border-[#F1F5F9]">
                  Data contoh prototipe · v1.0
                </p>
              </div>
            )}

            {activeTab === "pelabuhan" && (
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2">
                <h2 className="text-[12.5px] font-bold text-[#1463FF]">
                  Kegunaan Profil Pangkalan
                </h2>
                <p className="text-[11.5px] leading-relaxed text-[#64748B]">
                  Titik pusat Radar Kapal, kop E-Sertifikat Laik Laut, dan
                  dokumen SKAI pelabuhan.
                </p>
              </div>
            )}

            {activeTab === "aturan" && (
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2">
                <h2 className="text-[12.5px] font-bold text-[#1463FF]">
                  Dampak Aturan Ini
                </h2>
                <p className="text-[11.5px] leading-relaxed text-[#64748B]">
                  Dipakai otomatis saat pengecekan Izin Berlayar, Isi BBM, dan
                  Modal Trip.
                </p>
              </div>
            )}

            {activeTab === "notifikasi" && (
              <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)] space-y-2.5">
                <h2 className="text-[12.5px] font-bold text-[#0F172A]">
                  Status Koneksi Eksternal
                </h2>
                <div className="space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Satelit Wilayah</span>
                    <span className="font-bold text-[#1463FF]">
                      {state.satellite.satelliteId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">API Cuaca BMKG</span>
                    <span className="font-bold text-[#1463FF]">Terhubung</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#94A3B8]">Backup Otomatis</span>
                    <span className="font-bold text-[#0F172A]">Harian</span>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* RIGHT PANEL CONTENT */}
          <div className="min-w-0 space-y-4">
            {/* ================= TAB 1: AKSES & AKTIVITAS ================= */}
            {activeTab === "akses" && (
              <div key="tab-akses" className="animate-tab-switch space-y-4">
                {/* 1. Daftar Akun Admin & Operator */}
                <section className={cardCls}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                    <div>
                      <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                        1. Daftar Akun Admin &amp; Operator
                      </h2>
                      <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                        Operator yang memiliki akses ke panel web administrasi
                        pelabuhan
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openAddOperator}
                      className={primaryBtnCls}
                    >
                      <span>+ Tambah Operator</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                          <th className="py-2.5 px-3 rounded-l-lg">
                            NAMA &amp; ID OPERATOR
                          </th>
                          <th className="py-2.5 px-3">PERAN (ROLE)</th>
                          <th className="py-2.5 px-3">LOGIN TERAKHIR</th>
                          <th className="py-2.5 px-3">STATUS</th>
                          <th className="py-2.5 px-3 text-right rounded-r-lg">
                            AKSI
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                        {state.operators.map((op) => (
                          <tr
                            key={op.id}
                            className="hover:bg-[#FAFBFD] transition-colors"
                          >
                            <td className="py-3 px-3">
                              <p className="font-bold text-[#0F172A] leading-tight">
                                {op.name} ({op.id})
                              </p>
                              <p className="text-[11px] text-[#94A3B8] mt-0.5">
                                {op.email}
                              </p>
                            </td>
                            <td className="py-3 px-3 font-semibold text-[#0F172A] whitespace-nowrap">
                              {op.role}
                            </td>
                            <td className="py-3 px-3 text-[#64748B] whitespace-nowrap">
                              {op.lastLogin}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  op.status === "Aktif"
                                    ? "bg-[#EEF4FF] text-[#1463FF]"
                                    : "bg-[#F1F5F9] text-[#64748B]"
                                }`}
                              >
                                {op.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openEditOperator(op)}
                                className="text-[12px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                              >
                                Ubah
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* 2. Role & Permission */}
                <section className={cardCls}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
                    <div>
                      <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                        2. Role &amp; Permission
                      </h2>
                      <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                        Matriks hak akses modul untuk setiap peran operator
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updatePermissions(permissionsDraft);
                        showToast("Matriks Role & Permission berhasil disimpan.");
                      }}
                      className="h-[36px] px-4 rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      Simpan Hak Akses
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                          <th className="py-2.5 px-3 rounded-l-lg">
                            MODUL &amp; KEWENANGAN
                          </th>
                          <th className="py-2.5 px-3 text-center">
                            SUPER ADMIN
                          </th>
                          <th className="py-2.5 px-3 text-center">
                            OPERATOR DERMAGA
                          </th>
                          <th className="py-2.5 px-3 text-center rounded-r-lg">
                            PETUGAS TPI
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                        {permissionsDraft.map((row) => (
                          <tr
                            key={row.id}
                            className="hover:bg-[#FAFBFD] transition-colors"
                          >
                            <td className="py-3 px-3 font-semibold text-[#0F172A]">
                              {row.label}
                            </td>
                            {(
                              [
                                "superAdmin",
                                "operatorDermaga",
                                "petugasTpi",
                              ] as const
                            ).map((field) => {
                              const checked = row[field];
                              return (
                                <td
                                  key={field}
                                  className="py-3 px-3 text-center"
                                >
                                  <button
                                    type="button"
                                    aria-label={`${row.label} - ${field}`}
                                    onClick={() =>
                                      togglePermission(row.id, field)
                                    }
                                    className={`w-6 h-6 rounded-[6px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                                      checked
                                        ? "bg-[#EEF4FF] border border-[#93C5FD] text-[#1463FF]"
                                        : "bg-transparent text-[#94A3B8] hover:bg-[#F1F5F9]"
                                    }`}
                                  >
                                    {checked ? (
                                      <svg
                                        className="w-3.5 h-3.5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      >
                                        <path d="m5 12 4 4L19 6" />
                                      </svg>
                                    ) : (
                                      <span className="text-[12px]">-</span>
                                    )}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* 3. Log Aktivitas Operator */}
                <section className={cardCls}>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      3. Log Aktivitas Operator
                    </h2>
                    <button
                      type="button"
                      onClick={handleExportLogsCsv}
                      className="text-[12px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                    >
                      Ekspor Log (CSV)
                    </button>
                  </div>

                  <ul className="space-y-2.5">
                    {state.operatorLogs.map((log) => (
                      <li
                        key={log.id}
                        className="rounded-[10px] border border-[#E8EDF5] bg-[#FAFBFD] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#0F172A]">
                            {log.title}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] mt-0.5">
                            {log.meta}
                          </p>
                        </div>
                        <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                          {log.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}

            {/* ================= TAB 2: PELABUHAN & APLIKASI ================= */}
            {activeTab === "pelabuhan" && (
              <div key="tab-pelabuhan" className="animate-tab-switch space-y-4">
                {/* 4. Informasi Pelabuhan / Pangkalan */}
                <section className={`${cardCls} space-y-4`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      4. Informasi Pelabuhan / Pangkalan
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Data acuan titik pusat pemantauan radar, batas wilayah
                      tangkap, dan kontak pos jaga.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelCls}>
                        Nama Pelabuhan / Pangkalan Utama
                      </label>
                      <input
                        type="text"
                        value={portDraft.name}
                        onChange={(e) =>
                          setPortDraft((p) => ({ ...p, name: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Kode Pangkalan &amp; Wilayah Tangkap
                      </label>
                      <input
                        type="text"
                        value={portDraft.codeAndWpp}
                        onChange={(e) =>
                          setPortDraft((p) => ({
                            ...p,
                            codeAndWpp: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Koordinat Pusat Radar &amp; Live Maps
                      </label>
                      <input
                        type="text"
                        value={portDraft.centerCoords}
                        onChange={(e) =>
                          setPortDraft((p) => ({
                            ...p,
                            centerCoords: e.target.value,
                          }))
                        }
                        className={`${inputCls} text-[#1463FF] font-semibold`}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Radius Jangkauan Pantau Default
                      </label>
                      <input
                        type="text"
                        value={portDraft.defaultRadius}
                        onChange={(e) =>
                          setPortDraft((p) => ({
                            ...p,
                            defaultRadius: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Alamat Pangkalan</label>
                      <input
                        type="text"
                        value={portDraft.address}
                        onChange={(e) =>
                          setPortDraft((p) => ({
                            ...p,
                            address: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Saluran Radio VHF &amp; Kontak Pos SAR
                      </label>
                      <input
                        type="text"
                        value={portDraft.vhfAndSar}
                        onChange={(e) =>
                          setPortDraft((p) => ({
                            ...p,
                            vhfAndSar: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11.5px] text-[#94A3B8]">
                      Perubahan koordinat otomatis memusatkan ulang tampilan
                      Radar Kapal &amp; Live Maps.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPortDraft(state.portInfo);
                          showToast("Perubahan informasi pelabuhan dibatalkan.");
                        }}
                        className={secondaryBtnCls}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updatePortInfo(portDraft);
                          showToast("Informasi pelabuhan berhasil disimpan.");
                        }}
                        className={primaryBtnCls}
                      >
                        Simpan Info Pelabuhan
                      </button>
                    </div>
                  </div>
                </section>

                {/* 5. Identitas Aplikasi */}
                <section className={`${cardCls} space-y-4`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      5. Identitas Aplikasi
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Pengaturan nama sistem, logo kop dokumen digital, format
                      penomoran sertifikat, dan zona waktu.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[11px] border border-[#E8EDF5] bg-[#FAFBFD] p-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-[144px] h-[44px] rounded-[9px] border border-dashed border-[#CBD5E1] bg-white flex items-center justify-center overflow-hidden shrink-0 px-2">
                        {identityDraft.logoPreviewUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={identityDraft.logoPreviewUrl}
                            alt="Logo utama"
                            className="max-h-8 w-auto object-contain"
                          />
                        ) : (
                          <span className="text-[10.5px] text-[#94A3B8]">
                            Tempel Logo Utama
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          Logo Sidebar &amp; Kop E-Sertifikat
                        </p>
                        <p className="text-[11px] text-[#94A3B8] truncate">
                          {identityDraft.logoFileName
                            ? `Terpilih: ${identityDraft.logoFileName}`
                            : "Format PNG transparan atau SVG · Rasio horizontal 4:1"}
                        </p>
                      </div>
                    </div>

                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml"
                      onChange={handleLogoFileSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="h-[34px] px-3.5 rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      Ganti Logo
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelCls}>Nama Aplikasi</label>
                      <input
                        type="text"
                        value={identityDraft.appName}
                        onChange={(e) =>
                          setIdentityDraft((p) => ({
                            ...p,
                            appName: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Subjudul Panel Administrasi
                      </label>
                      <input
                        type="text"
                        value={identityDraft.subtitle}
                        onChange={(e) =>
                          setIdentityDraft((p) => ({
                            ...p,
                            subtitle: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Format Nomor E-Sertifikat Laik Laut
                      </label>
                      <input
                        type="text"
                        value={identityDraft.certificateFormat}
                        onChange={(e) =>
                          setIdentityDraft((p) => ({
                            ...p,
                            certificateFormat: e.target.value,
                          }))
                        }
                        className={`${inputCls} text-[#1463FF] font-semibold`}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>
                        Zona Waktu &amp; Satuan Jarak
                      </label>
                      <input
                        type="text"
                        value={identityDraft.timezoneAndUnit}
                        onChange={(e) =>
                          setIdentityDraft((p) => ({
                            ...p,
                            timezoneAndUnit: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        updateAppIdentity(identityDraft);
                        showToast("Identitas aplikasi berhasil disimpan.");
                      }}
                      className={primaryBtnCls}
                    >
                      Simpan Identitas Aplikasi
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB 3: ATURAN & STANDAR ================= */}
            {activeTab === "aturan" && (
              <div key="tab-aturan" className="animate-tab-switch space-y-4">
                {/* 6. Aturan Kelayakan Kru & Kapal */}
                <section className={`${cardCls} space-y-4`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      6. Aturan Kelayakan Kru &amp; Kapal
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Batas pengingat masa berlaku dokumen dan aturan penguncian
                      izin otomatis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelCls}>
                        Batas Pengingat Izin SIPI Kapal
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={1}
                          value={rulesDraft.sipiReminderDays}
                          onChange={(e) =>
                            setRulesDraft((p) => ({
                              ...p,
                              sipiReminderDays: Math.max(
                                1,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-28 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          Hari sebelum habis
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Batas Pengingat 4 Dokumen Wajib Kru
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={1}
                          value={rulesDraft.crewDocsReminderDays}
                          onChange={(e) =>
                            setRulesDraft((p) => ({
                              ...p,
                              crewDocsReminderDays: Math.max(
                                1,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-28 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          Hari sebelum habis
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          Kunci penjadwalan kapal jika sisa masa SIPI di bawah
                          batas aman
                        </p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          Kapal otomatis masuk tab Perlu Perpanjang di Data
                          Kapal
                        </p>
                      </div>
                      <SettingsToggle
                        checked={rulesDraft.lockScheduleOnExpiringSipi}
                        onChange={(next) =>
                          setRulesDraft((p) => ({
                            ...p,
                            lockScheduleOnExpiringSipi: next,
                          }))
                        }
                        label="Kunci penjadwalan kapal jika SIPI di bawah batas aman"
                      />
                    </div>

                    <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          Kunci manifestasi awak jika Sertifikat, BPJS, atau
                          Surat Sehat kedaluwarsa
                        </p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          Mencegah awak tanpa dokumen aktif dimasukkan ke kru
                          pelayaran
                        </p>
                      </div>
                      <SettingsToggle
                        checked={rulesDraft.lockManifestOnExpiredDocs}
                        onChange={(next) =>
                          setRulesDraft((p) => ({
                            ...p,
                            lockManifestOnExpiredDocs: next,
                          }))
                        }
                        label="Kunci manifestasi awak jika dokumen kedaluwarsa"
                      />
                    </div>

                    <div className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12.5px] font-bold text-[#0F172A]">
                          Tampilkan peringatan cuaca di Izin Berlayar saat
                          gelombang melebihi 2,0 m
                        </p>
                        <p className="text-[11px] text-[#94A3B8] mt-0.5">
                          Sinkron langsung dengan prakiraan gelombang 12 jam di
                          Dashboard
                        </p>
                      </div>
                      <SettingsToggle
                        checked={rulesDraft.showWeatherWarningOver2m}
                        onChange={(next) =>
                          setRulesDraft((p) => ({
                            ...p,
                            showWeatherWarningOver2m: next,
                          }))
                        }
                        label="Tampilkan peringatan cuaca saat gelombang melebihi 2,0 m"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        updateEligibilityRules(rulesDraft);
                        showToast("Aturan kelayakan kru & kapal disimpan.");
                      }}
                      className={primaryBtnCls}
                    >
                      Simpan Aturan Kelayakan
                    </button>
                  </div>
                </section>

                {/* 7. Standar Estimasi Kebutuhan Pelayaran */}
                <section className={`${cardCls} space-y-4`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      7. Standar Estimasi Kebutuhan Pelayaran
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Rumus acuan otomatis untuk menghitung kebutuhan BBM, es
                      balok, air tawar, dan pagu modal trip.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelCls}>
                        Cadangan BBM Solar Minimum
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          value={standardsDraft.minFuelReservePct}
                          onChange={(e) =>
                            setStandardsDraft((p) => ({
                              ...p,
                              minFuelReservePct: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-36 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          % di atas tangki/jam × durasi
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Rasio Es Balok Pengawet
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.05"
                          min={0}
                          value={standardsDraft.iceRatioKg}
                          onChange={(e) =>
                            setStandardsDraft((p) => ({
                              ...p,
                              iceRatioKg: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-36 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          kg per 1 kg target tangkapan
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Kebutuhan Air Tawar per Awak
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          value={standardsDraft.freshWaterPerCrewL}
                          onChange={(e) =>
                            setStandardsDraft((p) => ({
                              ...p,
                              freshWaterPerCrewL: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-28 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          Liter / orang / hari
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>
                        Standar Pagu Konsumsi Harian
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="1000"
                          min={0}
                          value={standardsDraft.dailyConsumptionRp}
                          onChange={(e) =>
                            setStandardsDraft((p) => ({
                              ...p,
                              dailyConsumptionRp: Math.max(
                                0,
                                Number(e.target.value) || 0
                              ),
                            }))
                          }
                          className={`${inputCls} pr-28 tabular-nums font-bold`}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#94A3B8]">
                          Rp / orang / hari
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[10px] bg-[#F0F6FF] border border-[#CFE0FF] px-3.5 py-2.5">
                    <p className="text-[12px] font-bold text-[#1D4ED8]">
                      Pratinjau Kalkulasi Standar (Contoh: 8 Awak × 4 Hari ·
                      Tangki 38 L/jam)
                    </p>
                    <p className="text-[11.5px] text-[#334155] mt-0.5 tabular-nums">
                      Rekomendasi: Air Tawar{" "}
                      <strong>{previewWaterL} Liter</strong> · Pagu Konsumsi{" "}
                      <strong>{formatRpId(previewConsumptionRp)}</strong> ·
                      Cadangan BBM{" "}
                      <strong>+{standardsDraft.minFuelReservePct}%</strong> dari
                      estimasi rute.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStandardsDraft({ ...DEFAULT_VOYAGE_STANDARDS });
                        showToast("Standar estimasi dikembalikan ke nilai awal.");
                      }}
                      className={secondaryBtnCls}
                    >
                      Reset ke Standar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateVoyageStandards(standardsDraft);
                        showToast("Standar estimasi pelayaran disimpan.");
                      }}
                      className={primaryBtnCls}
                    >
                      Simpan Standar Estimasi
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB 4: NOTIFIKASI & INTEGRASI ================= */}
            {activeTab === "notifikasi" && (
              <div
                key="tab-notifikasi"
                className="animate-tab-switch space-y-4"
              >
                {/* 8. Kanal Pengiriman Notifikasi */}
                <section className={`${cardCls} space-y-3.5`}>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                        8. Kanal Pengiriman Notifikasi (Email &amp; Pesan
                        Instan)
                      </h2>
                    </div>
                    <div className="hidden sm:grid grid-cols-2 gap-6 text-center text-[10px] font-bold uppercase tracking-wider text-[#64748B] pr-1">
                      <span className="w-[62px]">EMAIL</span>
                      <span className="w-[82px]">PESAN INSTAN</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {notifDraft.map((row) => (
                      <div
                        key={row.id}
                        className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#0F172A]">
                            {row.title}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] mt-0.5">
                            {row.desc}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-6 shrink-0 items-center">
                          <div className="w-[62px] flex justify-center">
                            <SettingsToggle
                              checked={row.email}
                              onChange={(next) => {
                                const updated = notifDraft.map((item) =>
                                  item.id === row.id
                                    ? { ...item, email: next }
                                    : item
                                );
                                setNotifDraft(updated);
                                updateNotificationChannels(updated);
                              }}
                              label={`Email untuk ${row.title}`}
                            />
                          </div>
                          <div className="w-[82px] flex justify-center">
                            <SettingsToggle
                              checked={row.instantMsg}
                              onChange={(next) => {
                                const updated = notifDraft.map((item) =>
                                  item.id === row.id
                                    ? { ...item, instantMsg: next }
                                    : item
                                );
                                setNotifDraft(updated);
                                updateNotificationChannels(updated);
                              }}
                              label={`Pesan instan untuk ${row.title}`}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-[#94A3B8]">
                      Email pengirim: noreply@oceanicsails.id · Gateway Pesan
                      Instan: WhatsApp Business API
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          "Uji kirim pesan berhasil dikirim ke email & WhatsApp admin (simulasi)."
                        )
                      }
                      className="h-[34px] px-3.5 rounded-[9px] bg-white border border-[#1463FF]/35 hover:bg-[#EEF4FF] text-[#1463FF] text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      Uji Kirim Pesan
                    </button>
                  </div>
                </section>

                {/* 9. Integrasi API & Perangkat Eksternal */}
                <section className={`${cardCls} space-y-3.5`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      9. Integrasi API &amp; Perangkat Eksternal
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Hubungkan layanan cuaca maritim, satelit wilayah, dan
                      perangkat keras pemantauan laut.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      {
                        title: `Satelit Wilayah Perusahaan (${state.satellite.satelliteId})`,
                        desc: "Jalur cadangan anti blank-spot untuk sinyal SOS & koordinat GPS kapal",
                        badge: "Terhubung",
                        href: "/pengaturan/satelit",
                      },
                      {
                        title: "API Prakiraan Cuaca Maritim (BMKG)",
                        desc: "Pasokan data tinggi gelombang 12 jam, kecepatan angin, dan visibilitas",
                        badge: "Terhubung",
                        href: "/pengaturan/cuaca",
                      },
                      {
                        title: "Gateway Mercusuar Apung & AI Fish Scanner",
                        desc: "Sinkronisasi 6 stasiun relay apung & perangkat kamera pemindai palka kapal",
                        badge: "5/6 Unit",
                        href: "/pengaturan/perangkat",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[10px] border border-[#E5EAF2] bg-[#FAFBFD] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#0F172A]">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1463FF] text-[11px] font-semibold">
                            {item.badge}
                          </span>
                          <Link
                            href={item.href}
                            className="h-[32px] px-3.5 rounded-[8px] bg-white border border-[#DCE4F0] hover:bg-[#F1F6FF] hover:text-[#1463FF] text-[#334155] text-[11.5px] font-semibold inline-flex items-center transition-colors"
                          >
                            Konfigurasi
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 10. Cadangan Data & Ekspor */}
                <section className={`${cardCls} space-y-3.5`}>
                  <div>
                    <h2 className="text-[14.5px] font-bold text-[#0F172A]">
                      10. Cadangan Data &amp; Ekspor
                    </h2>
                    <p className="text-[11.5px] text-[#94A3B8] mt-0.5">
                      Pencadangan berkala Database Master serta ekspor arsip
                      operasional dan keuangan.
                    </p>
                  </div>

                  <div className="rounded-[11px] bg-[#F0F6FF] border border-[#CFE0FF] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        Cadangan Otomatis Harian (00.00 WIB)
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        Cadangan terakhir: {state.lastBackupText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        recordBackupNow();
                        showToast(
                          "Pencadangan manual selesai dan tercatat di Log Aktivitas."
                        );
                      }}
                      className={primaryBtnCls}
                    >
                      Cadangkan Sekarang
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      {
                        title: "Data Kapal & Awak",
                        desc: "SIPI, palka, dan manifest aktif",
                        action: "Unduh CSV",
                        kind: "csv" as const,
                      },
                      {
                        title: "Tangkapan & Keuangan",
                        desc: "Modal trip, SKAI, dan pajak",
                        action: "Unduh Excel",
                        kind: "excel" as const,
                      },
                      {
                        title: "Arsip Lengkap Sistem",
                        desc: "Database, log SOS, & sertifikat",
                        action: "Unduh ZIP",
                        kind: "zip" as const,
                      },
                    ].map((card) => (
                      <div
                        key={card.title}
                        className="rounded-[11px] border border-[#E5EAF2] bg-[#FAFBFD] p-3.5 flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <p className="text-[12.5px] font-bold text-[#0F172A]">
                            {card.title}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] mt-0.5">
                            {card.desc}
                          </p>
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleDownloadArchive(card.kind)}
                            className="text-[11.5px] font-semibold text-[#1463FF] hover:underline cursor-pointer"
                          >
                            {card.action}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>

        {/* MODAL TAMBAH / UBAH OPERATOR */}
        {operatorModalOpen && (
          <div
            className="animate-backdrop-in fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOperatorModalOpen(false);
            }}
          >
            <form
              onSubmit={handleSaveOperator}
              className="animate-modal-in w-full max-w-[440px] rounded-[16px] bg-white border border-[#E5EAF2] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15.5px] font-bold text-[#0F172A]">
                  {editingOperator
                    ? `Ubah Operator (${editingOperator.id})`
                    : "Tambah Operator Baru"}
                </h3>
                <button
                  type="button"
                  onClick={() => setOperatorModalOpen(false)}
                  className="text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>ID Operator</label>
                    <input
                      type="text"
                      value={opId}
                      onChange={(e) => setOpId(e.target.value)}
                      readOnly={Boolean(editingOperator)}
                      className={`${inputCls} ${
                        editingOperator ? "bg-[#F8FAFC] text-[#64748B]" : ""
                      }`}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Status</label>
                    <select
                      value={opStatus}
                      onChange={(e) =>
                        setOpStatus(e.target.value as "Aktif" | "Nonaktif")
                      }
                      className={inputCls}
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Nama Lengkap</label>
                  <input
                    type="text"
                    value={opName}
                    onChange={(e) => setOpName(e.target.value)}
                    placeholder="Contoh: Bima Saputra"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Email Operator</label>
                  <input
                    type="email"
                    value={opEmail}
                    onChange={(e) => setOpEmail(e.target.value)}
                    placeholder="nama@oceanicsails.id"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Peran (Role)</label>
                  <select
                    value={opRole}
                    onChange={(e) => setOpRole(e.target.value as OperatorRole)}
                    className={inputCls}
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Operator Dermaga">Operator Dermaga</option>
                    <option value="Petugas TPI & Keuangan">
                      Petugas TPI &amp; Keuangan
                    </option>
                  </select>
                </div>
                <div className="rounded-[10px] bg-[#EFF6FF] border border-[#DBEAFE] px-3.5 py-2.5">
                  <p className="text-[11.5px] font-bold text-[#1E40AF]">
                    Akses Peran: {opRole}
                  </p>
                  <p className="text-[11px] text-[#475569] mt-0.5">
                    {opRole === "Super Admin"
                      ? "Akses penuh seluruh modul, pengaturan sistem, integrasi, dan manajemen operator."
                      : opRole === "Operator Dermaga"
                        ? "Dapat memverifikasi izin berlayar, jadwal kapal, dan monitoring dermaga."
                        : "Dapat mengelola laporan tangkapan, perhitungan pajak, Isi BBM, dan modal operasional."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setOperatorModalOpen(false)}
                  className={secondaryBtnCls}
                >
                  Batal
                </button>
                <button type="submit" className={primaryBtnCls}>
                  Simpan Operator
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function PengaturanPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Pengaturan · Akses & Aktivitas"
          activeHref="/pengaturan"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-5 text-[12.5px] text-[#64748B]">
            Memuat pengaturan sistem...
          </div>
        </AdminShell>
      }
    >
      <PengaturanContent />
    </Suspense>
  );
}
