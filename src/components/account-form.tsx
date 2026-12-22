"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { OceanicEmblem } from "@/components/brand-assets";
import {
  computeAccountCompleteness,
  DEFAULT_DOCUMENTS,
  generateInitialPassword,
  JOB_TITLES_BY_ROLE,
  makeInitials,
  type AccountDocumentItem,
  type FullAccountProfile,
} from "@/lib/account-types";

interface AccountFormProps {
  mode: "create" | "edit";
  initialAccount?: FullAccountProfile;
  initialVessels?: string[];
  nextCodes?: { Nahkoda: string; Kru: string };
}

const DEFAULT_VESSELS = [
  "KM Cahaya Timur",
  "KM Samudra Jaya",
  "KM Bahari 07",
  "KM Mutiara",
  "KM Nusantara",
  "KM Laut Biru",
  "KM Sinar Harapan",
  "KM Cakra Samudra",
  "KM Mina Jaya",
];

function SectionBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="w-8 h-8 rounded-[9px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
      {children}
    </span>
  );
}

function VerifiedCheckIcon() {
  return (
    <span
      title="Terbaca dari KTP"
      className="w-4 h-4 rounded-full border border-[#3B82F6] text-[#1668E3] inline-flex items-center justify-center shrink-0"
    >
      <svg
        className="w-2.5 h-2.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

export function AccountForm({
  mode,
  initialAccount,
  initialVessels,
  nextCodes,
}: AccountFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialAccount);

  const [vessels, setVessels] = useState<string[]>(
    initialVessels && initialVessels.length > 0 ? initialVessels : DEFAULT_VESSELS
  );
  const [autoCodes, setAutoCodes] = useState<{ Nahkoda: string; Kru: string }>(
    nextCodes ?? { Nahkoda: "555-009", Kru: "333-017" }
  );

  // Core account state
  const [role, setRole] = useState<"Nahkoda" | "Kru">(
    initialAccount?.role ?? "Nahkoda"
  );
  const [jobTitle, setJobTitle] = useState(
    initialAccount?.jobTitle ?? "Nahkoda (Kapten Kapal)"
  );

  // KTP & Identity
  const [nik, setNik] = useState(initialAccount?.nik ?? "");
  const [name, setName] = useState(initialAccount?.name ?? "");
  const [birthPlace, setBirthPlace] = useState(initialAccount?.birthPlace ?? "");
  const [birthDate, setBirthDate] = useState(initialAccount?.birthDate ?? "");
  const [gender, setGender] = useState(initialAccount?.gender ?? "Laki-laki");
  const [bloodType, setBloodType] = useState(initialAccount?.bloodType ?? "O");
  const [address, setAddress] = useState(initialAccount?.address ?? "");
  const [village, setVillage] = useState(initialAccount?.village ?? "");
  const [district, setDistrict] = useState(initialAccount?.district ?? "");
  const [ktpFileName, setKtpFileName] = useState(
    initialAccount?.ktpFileName ?? ""
  );
  const [addressNeedsCheck, setAddressNeedsCheck] = useState(!isEdit);

  // Contact & Emergency
  const [contact, setContact] = useState(initialAccount?.contact ?? "");
  const [email, setEmail] = useState(initialAccount?.email ?? "");
  const [emergencyName, setEmergencyName] = useState(
    initialAccount?.emergencyName ?? ""
  );
  const [emergencyRelation, setEmergencyRelation] = useState(
    initialAccount?.emergencyRelation ?? "Istri"
  );
  const [emergencyPhone, setEmergencyPhone] = useState(
    initialAccount?.emergencyPhone ?? ""
  );

  // Vessel assignment
  const [ship, setShip] = useState(
    initialAccount?.ship ?? "KM Cahaya Timur"
  );
  const [joinedDate, setJoinedDate] = useState(
    initialAccount?.joinedDate ?? "01 Des 2026"
  );
  const [workStatus, setWorkStatus] = useState(
    initialAccount?.workStatus ?? "Aktif"
  );

  // Documents & Certificates
  const [documents, setDocuments] = useState<AccountDocumentItem[]>(
    initialAccount?.documents && initialAccount.documents.length > 0
      ? initialAccount.documents
      : DEFAULT_DOCUMENTS.map((d) => ({ ...d }))
  );

  // Photo & Security
  const [photoUploaded, setPhotoUploaded] = useState(
    Boolean(initialAccount?.photoUploaded)
  );
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");
  const [initialPassword, setInitialPassword] = useState(
    initialAccount?.initialPassword ?? "Os7K-4mQ9-xR2"
  );
  const [isActive, setIsActive] = useState(
    initialAccount ? initialAccount.status === "Aktif" : true
  );

  // UI feedback states
  const [saving, setSaving] = useState(false);
  const [scanningOcr, setScanningOcr] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "info" | "error"; text: string } | null>(
    null
  );
  const [copiedPwd, setCopiedPwd] = useState(false);

  const ktpInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEdit) return;
    let active = true;
    fetch("/api/accounts")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            vessels?: string[];
            nextCodes?: { Nahkoda: string; Kru: string };
          } | null
        ) => {
          if (!active || !data?.ok) return;
          if (Array.isArray(data.vessels) && data.vessels.length > 0) {
            setVessels(data.vessels);
          }
          if (data.nextCodes) {
            setAutoCodes(data.nextCodes);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isEdit]);

  const accountCode = isEdit
    ? initialAccount!.id
    : role === "Nahkoda"
    ? autoCodes.Nahkoda
    : autoCodes.Kru;

  const initials = useMemo(
    () => makeInitials(name || (isEdit ? initialAccount!.name : "Akun Baru")),
    [name, isEdit, initialAccount]
  );

  const ocrFilledCount = useMemo(() => {
    const fields = [
      nik,
      name,
      birthPlace,
      birthDate,
      gender,
      bloodType,
      address,
      village,
      district,
      ktpFileName,
    ];
    return fields.filter((v) => v.trim().length > 0).length;
  }, [
    nik,
    name,
    birthPlace,
    birthDate,
    gender,
    bloodType,
    address,
    village,
    district,
    ktpFileName,
  ]);

  const completeness = useMemo(
    () =>
      computeAccountCompleteness({
        nik,
        name,
        emergencyName,
        emergencyPhone,
        ship,
        photoUploaded,
        documents,
      }),
    [nik, name, emergencyName, emergencyPhone, ship, photoUploaded, documents]
  );

  function showToast(type: "info" | "error", text: string) {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }

  function handleRoleChange(nextRole: "Nahkoda" | "Kru") {
    setRole(nextRole);
    const list = JOB_TITLES_BY_ROLE[nextRole];
    if (!list.includes(jobTitle)) {
      setJobTitle(list[0]);
    }
  }

  function handleKtpFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setKtpFileName(file.name);
    triggerOcrScan(file.name);
  }

  function triggerOcrScan(customFileName?: string) {
    setScanningOcr(true);
    setTimeout(() => {
      if (!nik) setNik("3301010505900005");
      if (!name) setName("Samsul Arifin");
      if (!birthPlace) setBirthPlace("Cilacap");
      if (!birthDate) setBirthDate("05 Mei 1990");
      if (!address) setAddress("Jl. Pelabuhan No. 12 RT 03 RW 05");
      if (!village) setVillage("Tegal Kamulyan");
      if (!district) setDistrict("Cilacap Selatan");
      if (!ktpFileName && !customFileName) setKtpFileName("ktp-terpindai.jpg");
      setAddressNeedsCheck(false);
      setScanningOcr(false);
      showToast("info", "Pemindaian OCR KTP selesai. Silakan periksa kembali seluruh kolom.");
    }, 350);
  }

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploaded(true);
    const url = URL.createObjectURL(file);
    setPhotoPreviewUrl(url);
  }

  function updateDocument(index: number, patch: Partial<AccountDocumentItem>) {
    setDocuments((prev) =>
      prev.map((doc, idx) => {
        if (idx !== index) return doc;
        const next = { ...doc, ...patch };
        if (next.fileName || next.docNumber) {
          if (next.status === "Menyusul" || next.status === "Opsional") {
            next.status = "Lengkap";
          }
        } else {
          next.status = next.requiredLabel === "Wajib" ? "Menyusul" : "Opsional";
        }
        return next;
      })
    );
  }

  function addCertificateRow() {
    setDocuments((prev) => [
      ...prev,
      {
        docName: `Sertifikat Tambahan ${prev.length - 4}`,
        requiredLabel: "Opsional",
        docNumber: "",
        validUntil: "",
        fileName: "",
        status: "Opsional",
      },
    ]);
  }

  async function handleCopyPassword() {
    try {
      await navigator.clipboard.writeText(initialPassword);
      setCopiedPwd(true);
      setTimeout(() => setCopiedPwd(false), 1800);
    } catch {
      showToast("info", `Kata sandi awal: ${initialPassword}`);
    }
  }

  async function handleSubmit(asDraft = false) {
    if (!name.trim() || !contact.trim()) {
      showToast("error", "Nama Lengkap dan No. Telepon wajib diisi terlebih dahulu.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        role,
        jobTitle,
        ship,
        contact: contact.trim(),
        email: email.trim(),
        accountCode,
        nik: nik.trim(),
        birthPlace: birthPlace.trim(),
        birthDate: birthDate.trim(),
        gender,
        bloodType,
        address: address.trim(),
        village: village.trim(),
        district: district.trim(),
        ktpFileName: ktpFileName.trim(),
        ktpVerified: ocrFilledCount >= 6,
        photoUploaded,
        emergencyName: emergencyName.trim(),
        emergencyRelation,
        emergencyPhone: emergencyPhone.trim(),
        joinedDate: joinedDate.trim(),
        workStatus,
        status: asDraft ? ("Nonaktif" as const) : isActive ? ("Aktif" as const) : ("Nonaktif" as const),
        initialPin: initialPassword,
        documents,
      };

      if (isEdit) {
        const res = await fetch(`/api/accounts/${encodeURIComponent(accountCode)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "edit", ...payload }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          showToast("error", data.error ?? "Gagal menyimpan perubahan.");
          return;
        }
        router.push(`/manajemen-akun/${encodeURIComponent(accountCode)}`);
        router.refresh();
      } else {
        const res = await fetch("/api/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          account?: { id: string };
          error?: string;
        };
        if (!res.ok || !data.ok || !data.account) {
          showToast("error", data.error ?? "Gagal menyimpan akun baru.");
          return;
        }
        if (asDraft) {
          router.push("/manajemen-akun");
        } else {
          router.push(`/manajemen-akun/${encodeURIComponent(data.account.id)}/berhasil`);
        }
        router.refresh();
      }
    } catch {
      showToast("error", "Tidak dapat terhubung ke server MySQL Laragon.");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditAction(action: "reset_password" | "send_email" | "toggle_status") {
    if (!isEdit) return;
    const res = await fetch(`/api/accounts/${encodeURIComponent(accountCode)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, email }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      account?: FullAccountProfile;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      showToast("error", data.error ?? "Aksi gagal dijalankan.");
      return;
    }
    if (action === "reset_password") {
      const nextPwd = data.account?.initialPassword ?? "";
      setInitialPassword(nextPwd);
      showToast("info", `Kata sandi baru (${nextPwd}) berhasil dibuat dan siap dikirim.`);
    } else if (action === "send_email") {
      showToast("info", `Email kredensial dikirim ulang ke ${email || "pengguna"}.`);
    } else if (action === "toggle_status") {
      const nextActive = data.account?.status === "Aktif";
      setIsActive(nextActive);
      showToast(
        "info",
        nextActive ? "Akun berhasil diaktifkan kembali." : "Akun berhasil dinonaktifkan."
      );
    }
  }

  const jobOptions = JOB_TITLES_BY_ROLE[role];
  const progressPct = Math.round((completeness.completed / completeness.total) * 100);

  return (
    <AdminShell
      title={isEdit ? "Edit Akun" : "Tambah Akun Baru"}
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
      activeHref="/manajemen-akun"
    >
      <div className="space-y-4">
        {/* Sub-Header Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href={isEdit ? `/manajemen-akun/${encodeURIComponent(accountCode)}` : "/manajemen-akun"}
              aria-label="Kembali"
              className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center transition-colors"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </Link>
            <p className="text-[12.5px] text-[#64748B] font-medium">
              {isEdit
                ? `Ubah data akun ${initialAccount!.name} · ${accountCode}`
                : "Buat akun Nahkoda atau Kru baru"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={isEdit ? `/manajemen-akun/${encodeURIComponent(accountCode)}` : "/manajemen-akun"}
              className="h-[34px] px-3 text-[12px] font-semibold text-[#64748B] hover:text-[#0F172A] inline-flex items-center"
            >
              Batal
            </Link>
            {isEdit ? (
              <Link
                href={`/manajemen-akun/${encodeURIComponent(accountCode)}`}
                className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center transition-colors"
              >
                Lihat Akun
              </Link>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSubmit(true)}
                className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-60 text-[#334155] text-[12px] font-semibold inline-flex items-center transition-colors"
              >
                Simpan Draf
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit(false)}
              className="h-[34px] px-4 rounded-[9px] bg-[#1668E3] hover:bg-[#1254B8] disabled:opacity-60 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              <span>
                {saving
                  ? "Menyimpan..."
                  : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Akun"}
              </span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-[10px] px-4 py-2.5 text-[12px] font-medium border ${
              feedback.type === "error"
                ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                : "bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Main Two-Column Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_276px] gap-4 items-start">
          {/* LEFT FORM COLUMN */}
          <div className="space-y-4 min-w-0">
            {/* 1. PERAN DAN AKUN */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-start gap-2.5">
                <SectionBadge>
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </SectionBadge>
                <div>
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Peran dan Akun
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Pilih peran terlebih dulu, ID dibuat otomatis.
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11.5px] font-semibold text-[#334155] mb-2">
                  Peran <span className="text-[#DC2626]">*</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      {
                        key: "Nahkoda" as const,
                        title: "Nahkoda",
                        desc: "Memimpin kapal, mengajukan izin, dan mengesahkan laporan",
                      },
                      {
                        key: "Kru" as const,
                        title: "Kru",
                        desc: "Mengisi ceklis, logistik, BBM, dan tangkapan",
                      },
                    ] as const
                  ).map((item) => {
                    const selected = role === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleRoleChange(item.key)}
                        className={`text-left rounded-[12px] p-3 border transition-colors flex items-center justify-between gap-3 ${
                          selected
                            ? "bg-[#EFF6FF] border-[#93C5FD]"
                            : "bg-white border-[#E2E8F0] hover:bg-[#FAFBFD]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-[9px] inline-flex items-center justify-center shrink-0 ${
                              selected
                                ? "bg-[#1668E3] text-white"
                                : "bg-[#F1F5F9] text-[#64748B]"
                            }`}
                          >
                            {item.key === "Nahkoda" ? (
                              <svg
                                className="w-4 h-4"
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
                            ) : (
                              <svg
                                className="w-4 h-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                              </svg>
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-bold text-[#0F172A]">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`w-4 h-4 rounded-full border-2 inline-flex items-center justify-center shrink-0 ${
                            selected ? "border-[#1668E3]" : "border-[#CBD5E1]"
                          }`}
                        >
                          {selected && (
                            <span className="w-2 h-2 rounded-full bg-[#1668E3]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1.5">
                    ID Akun
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      readOnly
                      value={accountCode}
                      className="w-full h-[38px] pl-3.5 pr-9 rounded-[9px] border border-[#E2E8F0] bg-[#F8FAFC] text-[12.5px] font-semibold text-[#334155] tabular-nums"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[#94A3B8] mt-1">
                    {isEdit
                      ? "ID akun tidak dapat diubah setelah akun dibuat."
                      : "Dibuat otomatis: 555 untuk Nahkoda, 333 untuk Kru."}
                  </p>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1.5">
                    Jabatan
                  </label>
                  <select
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="w-full h-[38px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                  >
                    {jobOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* 2. DATA KTP */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <SectionBadge>
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                      <line x1="7" y1="12" x2="17" y2="12" />
                    </svg>
                  </SectionBadge>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Data KTP
                    </h2>
                    <p className="text-[11px] text-[#94A3B8]">
                      Unggah foto KTP, data terisi otomatis lewat pemindaian OCR.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                    {isEdit
                      ? "KTP terverifikasi"
                      : `${ocrFilledCount} dari 10 kolom terbaca`}
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerOcrScan()}
                    className="h-[30px] px-3 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <svg
                      className="w-3 h-3"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                    </svg>
                    <span>{scanningOcr ? "Memindai..." : "Pindai Ulang"}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[216px_1fr] gap-4 items-start">
                {/* Left KTP OCR Scanner Preview */}
                <div className="space-y-2.5">
                  <div className="rounded-[12px] bg-[#EEF5FF] border border-[#DBEAFE] p-3.5 relative">
                    {/* Corner scan brackets */}
                    <div className="relative rounded-[8px] bg-white/90 border border-[#DBEAFE] p-3.5 aspect-[1.58/1] flex flex-col justify-between overflow-hidden">
                      <span className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#1668E3] rounded-tl-[2px]" />
                      <span className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#1668E3] rounded-tr-[2px]" />
                      <span className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#1668E3] rounded-bl-[2px]" />
                      <span className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#1668E3] rounded-br-[2px]" />

                      <div className="flex items-center justify-between gap-2 mt-1">
                        <div className="space-y-1.5 flex-1">
                          <div className="h-2 w-16 rounded-full bg-[#CBD5E1]" />
                          <div className="h-1.5 w-24 rounded-full bg-[#E2E8F0]" />
                          <div className="h-1.5 w-20 rounded-full bg-[#E2E8F0]" />
                          <div className="h-1.5 w-24 rounded-full bg-[#E2E8F0]" />
                        </div>
                        <div className="w-10 h-12 rounded-[6px] bg-[#DBEAFE] flex items-center justify-center shrink-0">
                          <div className="w-4 h-4 rounded-full bg-[#93C5FD]" />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="h-1.5 w-28 rounded-full bg-[#E2E8F0]" />
                        <div className="h-1.5 w-20 rounded-full bg-[#E2E8F0]" />
                      </div>
                      {/* Blue OCR horizontal beam */}
                      <div
                        aria-hidden="true"
                        className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-[2px] bg-[#3B82F6] shadow-[0_0_8px_rgba(37,99,235,0.6)]"
                      />
                    </div>
                  </div>

                  <input
                    ref={ktpInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleKtpFileSelect}
                    className="hidden"
                  />

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => ktpInputRef.current?.click()}
                      className="h-[30px] px-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <svg
                        className="w-3 h-3"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span>Ganti Foto KTP</span>
                    </button>
                    {ktpFileName && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] text-[#64748B] truncate max-w-[100px]">
                        <svg
                          className="w-3 h-3 text-[#94A3B8] shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                        >
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        </svg>
                        <span className="truncate">{ktpFileName}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-[10.5px] leading-[15px] text-[#94A3B8]">
                    Jika foto tidak terbaca dengan jelas, ketik manual. Semua kolom
                    tetap bisa diklik dan diubah.
                  </p>
                </div>

                {/* Right OCR Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      NIK
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={nik}
                        onChange={(e) => setNik(e.target.value)}
                        placeholder="330101xxxxxxxxxx"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] tabular-nums focus:border-[#1668E3] focus:outline-none"
                      />
                      {nik.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama sesuai KTP"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {name.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Tempat Lahir
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={birthPlace}
                        onChange={(e) => setBirthPlace(e.target.value)}
                        placeholder="Contoh: Cilacap"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {birthPlace.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Tanggal Lahir
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        placeholder="Contoh: 05 Mei 1990"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {birthDate.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Jenis Kelamin
                    </label>
                    <div className="relative">
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none appearance-none"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        <VerifiedCheckIcon />
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Golongan Darah
                    </label>
                    <div className="relative">
                      <select
                        value={bloodType}
                        onChange={(e) => setBloodType(e.target.value)}
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none appearance-none"
                      >
                        <option value="O">O</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="AB">AB</option>
                      </select>
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        <VerifiedCheckIcon />
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Alamat
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          setAddressNeedsCheck(false);
                        }}
                        placeholder="Jl. Pelabuhan No. 12 RT 03 RW 05"
                        className="w-full h-[36px] pl-3 pr-9 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {addressNeedsCheck && address.trim() && (
                        <span
                          title="Periksa nomor RT dan RW"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                        >
                          <svg
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                            <path d="M12 9v4" />
                            <path d="M12 17h.01" />
                          </svg>
                        </span>
                      )}
                    </div>
                    {!isEdit && (
                      <p className="text-[10.5px] text-[#94A3B8] mt-1">
                        Periksa alamat: hasil pindai kurang jelas pada nomor RT dan RW.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Kelurahan / Desa
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Contoh: Tegal Kamulyan"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {village.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Kecamatan
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="Contoh: Cilacap Selatan"
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                      />
                      {district.trim() && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                          <VerifiedCheckIcon />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. KONTAK */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-start gap-2.5">
                <SectionBadge>
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="2" width="14" height="20" rx="2" />
                    <line x1="12" y1="18" x2="12.01" y2="18" />
                  </svg>
                </SectionBadge>
                <div>
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Kontak
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Kontak pribadi dan kontak darurat.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1.5">
                    No. Telepon <span className="text-[#DC2626]">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                      >
                        <rect x="5" y="2" width="14" height="20" rx="2" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="0812-3456-7806"
                      className="w-full h-[38px] pl-9 pr-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] tabular-nums focus:border-[#1668E3] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-semibold text-[#334155] mb-1.5">
                    Email <span className="text-[#DC2626]">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full h-[38px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                  />
                  <p className="text-[10.5px] text-[#94A3B8] mt-1">
                    {isEdit
                      ? "Mengubah email akan mengirim ulang tautan akun."
                      : "ID dan kata sandi awal akan dikirim ke alamat email ini."}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9]">
                <p className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#94A3B8] mb-2.5">
                  KONTAK DARURAT
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Nama <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      placeholder="Nama keluarga / kerabat"
                      className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Hubungan <span className="text-[#DC2626]">*</span>
                    </label>
                    <select
                      value={emergencyRelation}
                      onChange={(e) => setEmergencyRelation(e.target.value)}
                      className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                    >
                      <option value="Istri">Istri</option>
                      <option value="Suami">Suami</option>
                      <option value="Orang Tua">Orang Tua</option>
                      <option value="Saudara">Saudara</option>
                      <option value="Kerabat">Kerabat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      No. Telepon <span className="text-[#DC2626]">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                        >
                          <rect x="5" y="2" width="14" height="20" rx="2" />
                          <line x1="12" y1="18" x2="12.01" y2="18" />
                        </svg>
                      </span>
                      <input
                        type="text"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        placeholder="0813-2200-4411"
                        className="w-full h-[36px] pl-9 pr-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] tabular-nums focus:border-[#1668E3] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. PENUGASAN KAPAL */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-start gap-2.5">
                <SectionBadge>
                  <svg
                    className="w-4 h-4"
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
                </SectionBadge>
                <div>
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    Penugasan Kapal
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    Boleh dikosongkan, dapat diatur saat penjadwalan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                    Kapal
                  </label>
                  <select
                    value={ship}
                    onChange={(e) => setShip(e.target.value)}
                    className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                  >
                    {vessels.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                {isEdit ? (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Jabatan di Kapal
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={
                          role === "Nahkoda"
                            ? "Nahkoda (memimpin kapal)"
                            : `${jobTitle} (di bawah Nahkoda)`
                        }
                        className="w-full h-[36px] pl-3 pr-8 rounded-[9px] border border-[#E2E8F0] bg-[#F8FAFC] text-[12px] text-[#475569]"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Tanggal Bergabung
                    </label>
                    <input
                      type="text"
                      value={joinedDate}
                      onChange={(e) => setJoinedDate(e.target.value)}
                      placeholder="01 Des 2026"
                      className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                    />
                  </div>
                )}

                {isEdit ? (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Tanggal Bergabung
                    </label>
                    <input
                      type="text"
                      value={joinedDate}
                      onChange={(e) => setJoinedDate(e.target.value)}
                      className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Status Kerja
                    </label>
                    <select
                      value={workStatus}
                      onChange={(e) => setWorkStatus(e.target.value)}
                      className="w-full h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white text-[12px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Cuti">Cuti</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                <svg
                  className="w-3.5 h-3.5 text-[#1668E3] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>
                  {isEdit
                    ? "Mengganti kapal akan memindahkan penugasan. Pelayaran yang sudah berjalan tidak berubah."
                    : "Satu kapal hanya memiliki satu Nahkoda. Kru otomatis berada di bawah Nahkoda kapalnya."}
                </span>
              </p>
            </section>

            {/* 5. DOKUMEN DAN SERTIFIKAT */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <SectionBadge>
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6M8 13h8M8 17h5" />
                    </svg>
                  </SectionBadge>
                  <div>
                    <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                      Dokumen dan Sertifikat
                    </h2>
                    <p className="text-[11px] text-[#94A3B8]">
                      Dapat diunggah sekarang atau dilengkapi kemudian.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={addCertificateRow}
                  className="h-[30px] px-3 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>+</span>
                  <span>Tambah Sertifikat</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                      <th className="py-2 pr-3">DOKUMEN</th>
                      <th className="py-2 px-2">NOMOR</th>
                      <th className="py-2 px-2">BERLAKU SAMPAI</th>
                      <th className="py-2 px-2">FILE</th>
                      <th className="py-2 pl-2 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                    {documents.map((doc, idx) => {
                      const isComplete = doc.status === "Lengkap";
                      const isExpiring = doc.status === "Berakhir 40 hari";
                      return (
                        <tr key={`${doc.docName}-${idx}`}>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`w-7 h-7 rounded-[7px] inline-flex items-center justify-center shrink-0 ${
                                  doc.requiredLabel === "Wajib"
                                    ? "bg-[#EFF6FF] text-[#1668E3]"
                                    : "bg-[#F1F5F9] text-[#64748B]"
                                }`}
                              >
                                <svg
                                  className="w-3.5 h-3.5"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                >
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                                  <path d="M14 2v6h6" />
                                </svg>
                              </span>
                              <div>
                                <p className="font-bold text-[#0F172A] leading-tight">
                                  {doc.docName}
                                </p>
                                <p
                                  className={`text-[10px] font-semibold mt-0.5 ${
                                    doc.requiredLabel === "Wajib"
                                      ? "text-[#1668E3]"
                                      : "text-[#94A3B8]"
                                  }`}
                                >
                                  {doc.requiredLabel}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2">
                            <input
                              type="text"
                              value={doc.docNumber}
                              onChange={(e) =>
                                updateDocument(idx, { docNumber: e.target.value })
                              }
                              placeholder="Nomor dokumen"
                              className="w-[130px] h-[32px] px-2.5 rounded-[7px] border border-[#E2E8F0] text-[11.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1668E3] focus:outline-none"
                            />
                          </td>
                          <td className="py-2.5 px-2">
                            <input
                              type="text"
                              value={doc.validUntil}
                              onChange={(e) =>
                                updateDocument(idx, { validUntil: e.target.value })
                              }
                              placeholder="Pilih tanggal"
                              className="w-[116px] h-[32px] px-2.5 rounded-[7px] border border-[#E2E8F0] text-[11.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1668E3] focus:outline-none"
                            />
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            {doc.fileName ? (
                              <span className="inline-flex items-center justify-between gap-2 h-[32px] px-2.5 rounded-[7px] border border-[#E2E8F0] bg-[#FAFBFD] text-[11px] text-[#334155] min-w-[140px]">
                                <span className="truncate max-w-[110px]">
                                  {doc.fileName}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Hapus file ${doc.docName}`}
                                  onClick={() => updateDocument(idx, { fileName: "" })}
                                  className="text-[#94A3B8] hover:text-[#DC2626]"
                                >
                                  <svg
                                    className="w-3.5 h-3.5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                  >
                                    <polyline points="3 6 5 6 21 6" />
                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                  </svg>
                                </button>
                              </span>
                            ) : (
                              <label className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-[7px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11px] font-semibold cursor-pointer">
                                <svg
                                  className="w-3 h-3"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                >
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="17 8 12 3 7 8" />
                                  <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                                <span>Unggah file</span>
                                <input
                                  type="file"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) updateDocument(idx, { fileName: file.name });
                                  }}
                                />
                              </label>
                            )}
                          </td>
                          <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                                isComplete
                                  ? "bg-[#EFF6FF] text-[#1668E3]"
                                  : isExpiring
                                  ? "bg-[#F1F5F9] text-[#334155]"
                                  : "bg-[#F8FAFC] text-[#64748B]"
                              }`}
                            >
                              {doc.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="text-[10.5px] text-[#94A3B8] flex items-center gap-1.5 pt-1">
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>
                  Dokumen wajib dan jangka waktu pengingat masih menunggu konfirmasi
                  pelabuhan.
                </span>
              </p>
            </section>

            {/* 6. KEAMANAN LOGIN (Create) / AKSES DAN KEAMANAN (Edit) */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-start gap-2.5">
                <SectionBadge>
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </SectionBadge>
                <div>
                  <h2 className="text-[13.5px] font-bold text-[#0F172A]">
                    {isEdit ? "Akses dan Keamanan" : "Keamanan Login"}
                  </h2>
                  <p className="text-[11px] text-[#94A3B8]">
                    {isEdit
                      ? "Kata sandi dan status akun."
                      : "Kata sandi awal dan pengaturan akun."}
                  </p>
                </div>
              </div>

              {isEdit ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <p className="text-[11px] text-[#64748B]">
                        Kata sandi terakhir diganti
                      </p>
                      <p className="text-[12.5px] font-bold text-[#0F172A] mt-0.5">
                        {initialAccount?.passwordChangedAt || "Belum diganti"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#64748B]">Email akun</p>
                      <p className="text-[12.5px] font-semibold text-[#0F172A] mt-0.5">
                        {email || "-"}
                        {initialAccount?.emailSentAt
                          ? ` · terkirim ${initialAccount.emailSentAt}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handleEditAction("reset_password")}
                      className="h-[34px] px-3.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                        <polyline points="21 3 21 9 15 9" />
                      </svg>
                      <span>Reset Kata Sandi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleEditAction("send_email")}
                      className="h-[34px] px-3.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M22 2 11 13" />
                        <path d="m22 2-7 20-4-9-9-4 20-7z" />
                      </svg>
                      <span>Kirim Ulang Email</span>
                    </button>
                    <span className="text-[11px] text-[#94A3B8]">
                      Reset membuat kata sandi sementara baru dan dikirim ke email.
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[12.5px] font-bold text-[#0F172A]">
                        Akun aktif
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Matikan untuk menonaktifkan akun. Riwayat pelayaran tetap tersimpan.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      onClick={() => setIsActive((v) => !v)}
                      className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                        isActive ? "bg-[#1668E3] justify-end" : "bg-[#CBD5E1] justify-start"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1.5">
                      Kata Sandi Awal
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[200px]">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                          >
                            <rect x="3" y="11" width="18" height="11" rx="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                        </span>
                        <input
                          type="text"
                          readOnly
                          value={initialPassword}
                          className="w-full h-[36px] pl-9 pr-3 rounded-[9px] border border-[#E2E8F0] bg-[#F8FAFC] text-[12.5px] font-bold text-[#0F172A] tracking-wide"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setInitialPassword(generateInitialPassword())}
                        className="h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                          <polyline points="21 3 21 9 15 9" />
                        </svg>
                        <span>Buat Ulang</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyPassword()}
                        className="h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        <span>{copiedPwd ? "Tersalin" : "Salin"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A]">
                          Wajib ganti kata sandi saat login pertama
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Pengguna harus membuat kata sandi baru sebelum bisa masuk ke
                          aplikasi. Pengaturan ini selalu aktif.
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="w-10 h-5 rounded-full bg-[#60A5FA] p-0.5 flex items-center justify-end shrink-0 opacity-85"
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A]">
                          Akun langsung aktif
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Matikan bila akun belum boleh digunakan.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isActive}
                        onClick={() => setIsActive((v) => !v)}
                        className={`w-10 h-5 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                          isActive ? "bg-[#1668E3] justify-end" : "bg-[#CBD5E1] justify-start"
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>

          {/* RIGHT STICKY SIDEBAR */}
          <aside className="space-y-4 xl:sticky xl:top-[68px]">
            {/* 1. Foto Diri */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                  Foto Diri
                </h3>
                <span className="text-[10.5px] font-semibold text-[#1668E3]">
                  Wajib
                </span>
              </div>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-full rounded-[12px] bg-[#F8FAFC] hover:bg-[#EFF6FF]/60 border border-dashed border-[#CBD5E1] py-5 px-3 flex flex-col items-center justify-center gap-2 transition-colors"
              >
                {photoPreviewUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={photoPreviewUrl}
                    alt="Foto diri"
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#1668E3]"
                  />
                ) : photoUploaded ? (
                  <span className="w-12 h-12 rounded-full bg-[#1668E3] text-white text-[14px] font-bold flex items-center justify-center">
                    {initials}
                  </span>
                ) : (
                  <span className="w-11 h-11 rounded-full bg-[#DBEAFE] text-[#1668E3] flex items-center justify-center">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                )}
                <div className="text-center">
                  <p className="text-[12px] font-bold text-[#0F172A]">
                    {photoUploaded ? "Ganti Foto" : "Unggah Foto"}
                  </p>
                  <p className="text-[10px] text-[#94A3B8] mt-0.5">
                    {photoUploaded ? "Klik untuk ganti" : "JPG, PNG · maks. 2 MB"}
                  </p>
                </div>
              </button>
            </div>

            {/* 2. Pratinjau Akun */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
              <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                Pratinjau Akun
              </h3>

              <div className="rounded-[12px] bg-gradient-to-br from-[#0F3C96] via-[#1B5BDB] to-[#4A89F3] p-4 text-white space-y-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                    <OceanicEmblem size={20} white />
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[9.5px] font-bold tracking-wider uppercase">
                    {role}
                  </span>
                </div>

                <div>
                  <p className="text-[14px] font-bold leading-tight truncate">
                    {name.trim() || "Nama Pengguna"}
                  </p>
                  <p className="text-[11px] text-white/80 mt-0.5 truncate">
                    {ship}
                  </p>
                </div>

                <div className="flex items-end justify-between pt-1">
                  <p className="text-[16px] font-extrabold tracking-wide tabular-nums">
                    {accountCode}
                  </p>
                  <span className="text-[10.5px] font-semibold text-white/90">
                    {isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] pt-1">
                {isEdit ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Kata sandi</span>
                      <span className="font-semibold text-[#0F172A]">
                        {initialAccount?.passwordChanged
                          ? `Diganti ${initialAccount.passwordChangedAt.split(",")[0]}`
                          : "Belum diganti"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Login terakhir</span>
                      <span className="font-semibold text-[#0F172A]">
                        {initialAccount?.lastLogin || "Belum pernah login"}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Kata sandi awal</span>
                      <span className="font-bold text-[#0F172A] tabular-nums">
                        {initialPassword}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Ganti kata sandi</span>
                      <span className="font-semibold text-[#0F172A]">
                        Wajib saat login pertama
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* 3. Kelengkapan Data */}
            <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                  Kelengkapan Data
                </h3>
                <span className="text-[11px] font-bold text-[#1668E3] tabular-nums">
                  {completeness.completed} dari {completeness.total}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#EFF4FB] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1668E3] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <ul className="space-y-2 text-[11px]">
                {completeness.items.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      {item.done ? (
                        <VerifiedCheckIcon />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-[#CBD5E1] shrink-0" />
                      )}
                      <span
                        className={`truncate ${
                          item.done
                            ? "text-[#334155] font-medium"
                            : "text-[#94A3B8]"
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                    {item.hint && (
                      <span className="text-[10px] text-[#94A3B8] shrink-0">
                        {item.hint}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Setelah Disimpan (Create) OR Informasi Akun + Nonaktifkan (Edit) */}
            {isEdit ? (
              <>
                <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-2.5">
                  <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                    Informasi Akun
                  </h3>
                  <div className="space-y-2 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Dibuat</span>
                      <span className="font-semibold text-[#0F172A]">
                        {initialAccount?.joinedDate} · {initialAccount?.createdBy}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Diubah terakhir</span>
                      <span className="font-semibold text-[#0F172A]">
                        {initialAccount?.updatedLabel} · {initialAccount?.updatedBy}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Login terakhir</span>
                      <span className="font-semibold text-[#0F172A]">
                        {initialAccount?.lastLogin}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#64748B]">Status</span>
                      <span className="font-semibold text-[#0F172A]">
                        {isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
                  <div>
                    <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                      {isActive ? "Nonaktifkan Akun" : "Aktifkan Akun"}
                    </h3>
                    <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">
                      Akun tidak bisa login. Riwayat pelayaran dan audit tetap
                      tersimpan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleEditAction("toggle_status")}
                    className="w-full h-[34px] rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#334155] text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
                    </svg>
                    <span>{isActive ? "Nonaktifkan Akun" : "Aktifkan Akun"}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
                <h3 className="text-[12.5px] font-bold text-[#0F172A]">
                  Setelah Disimpan
                </h3>
                <ol className="space-y-2.5 text-[11px]">
                  {[
                    {
                      n: "1",
                      title: "Akun dibuat dan aktif",
                      desc: `ID ${accountCode} siap digunakan.`,
                    },
                    {
                      n: "2",
                      title: "Bagikan ID dan kata sandi awal",
                      desc: "Berikan langsung kepada pengguna.",
                    },
                    {
                      n: "3",
                      title: "Login pertama",
                      desc: "Pengguna wajib mengganti kata sandi.",
                    },
                  ].map((s) => (
                    <li key={s.n} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                        {s.n}
                      </span>
                      <div>
                        <p className="font-bold text-[#0F172A]">{s.title}</p>
                        <p className="text-[#64748B]">{s.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}
