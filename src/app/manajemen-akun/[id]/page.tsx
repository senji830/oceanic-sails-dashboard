"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import {
  computeAccountCompleteness,
  type FullAccountProfile,
} from "@/lib/account-types";

type DetailTab =
  | "Ringkasan"
  | "Data Diri"
  | "Dokumen"
  | "Riwayat Pelayaran"
  | "Log Aktivitas";

const TABS: DetailTab[] = [
  "Ringkasan",
  "Data Diri",
  "Dokumen",
  "Riwayat Pelayaran",
  "Log Aktivitas",
];

function DetailAkunContent() {
  const params = useParams<{ id: string }>();
  const accountId = decodeURIComponent(params.id ?? "");

  const [account, setAccount] = useState<FullAccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DetailTab>("Ringkasan");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!accountId) return;
    let active = true;
    fetch(`/api/accounts/${encodeURIComponent(accountId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            account?: FullAccountProfile;
          } | null
        ) => {
          if (!active) return;
          if (data?.ok && data.account) {
            setAccount(data.account);
          }
          setLoading(false);
        }
      )
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accountId]);

  const completeness = useMemo(() => {
    if (!account) return { completed: 0, total: 7 };
    return computeAccountCompleteness({
      nik: account.nik,
      name: account.name,
      emergencyName: account.emergencyName,
      emergencyPhone: account.emergencyPhone,
      ship: account.ship,
      photoUploaded: account.photoUploaded,
      documents: account.documents,
    });
  }, [account]);

  function showNotice(text: string) {
    setNotice(text);
    setTimeout(() => {
      setNotice((prev) => (prev === text ? "" : prev));
    }, 3500);
  }

  async function runAction(action: "reset_password" | "send_email" | "toggle_status") {
    if (!account) return;
    const res = await fetch(`/api/accounts/${encodeURIComponent(account.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      account?: FullAccountProfile;
    };
    if (res.ok && data.ok && data.account) {
      setAccount(data.account);
      if (action === "reset_password") {
        showNotice(
          `Kata sandi ${data.account.name} berhasil direset (${data.account.initialPassword}).`
        );
      } else if (action === "send_email") {
        showNotice(`Email kredensial dikirim ulang ke ${data.account.email || "pengguna"}.`);
      } else {
        showNotice(`Status akun diubah menjadi ${data.account.status}.`);
      }
    }
  }

  if (loading) {
    return (
      <AdminShell
        title="Detail Akun"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        activeHref="/manajemen-akun"
      >
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
          Memuat detail akun {accountId}...
        </div>
      </AdminShell>
    );
  }

  if (!account) {
    return (
      <AdminShell
        title="Detail Akun"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        activeHref="/manajemen-akun"
      >
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 space-y-3">
          <p className="text-[14px] font-bold text-[#0F172A]">
            Akun tidak ditemukan
          </p>
          <Link
            href="/manajemen-akun"
            className="inline-flex h-[34px] px-4 rounded-[9px] bg-[#1668E3] text-white text-[12px] font-semibold items-center"
          >
            Kembali ke Manajemen Akun
          </Link>
        </div>
      </AdminShell>
    );
  }

  const isActive = account.status === "Aktif";
  const statusDocsList = [
    ...account.documents.slice(0, 3).map((d) => ({
      name: d.docName,
      sub: d.validUntil ? `Berlaku sampai ${d.validUntil}` : "Belum diunggah",
      status: d.status,
    })),
    {
      name: "KTP",
      sub: "Tanpa masa berlaku",
      status: account.nik ? "Lengkap" : "Menyusul",
    },
    {
      name: "Foto diri",
      sub: "Tanpa masa berlaku",
      status: account.photoUploaded ? "Lengkap" : "Menyusul",
    },
  ];

  return (
    <AdminShell
      title="Detail Akun"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
      activeHref="/manajemen-akun"
    >
      <div className="space-y-4">
        {/* Top Breadcrumb + Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/manajemen-akun"
              aria-label="Kembali ke Manajemen Akun"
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
              <Link href="/manajemen-akun" className="hover:text-[#0F172A]">
                Manajemen Akun
              </Link>{" "}
              / <span className="text-[#0F172A] font-semibold">{account.name}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void runAction("reset_password")}
              className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold transition-colors"
            >
              Reset Kata Sandi
            </button>
            <button
              type="button"
              onClick={() => void runAction("send_email")}
              className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold transition-colors"
            >
              Kirim Ulang Email
            </button>
            <button
              type="button"
              onClick={() => void runAction("toggle_status")}
              className="h-[34px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#DC2626] text-[#334155] text-[12px] font-semibold transition-colors"
            >
              {isActive ? "Nonaktifkan" : "Aktifkan"}
            </button>
            <Link
              href={`/manajemen-akun/${encodeURIComponent(account.id)}/edit`}
              className="h-[34px] px-4 rounded-[9px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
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
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
              <span>Edit Akun</span>
            </Link>
          </div>
        </div>

        {notice && (
          <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 text-[12px] font-medium text-[#1E40AF]">
            {notice}
          </div>
        )}

        {/* Profile Header Card */}
        <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <span className="w-16 h-16 rounded-full bg-[#1668E3] text-white text-[20px] font-bold inline-flex items-center justify-center shrink-0">
              {account.initials}
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[19px] font-bold text-[#0F172A] leading-tight">
                  {account.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10.5px] font-semibold">
                  {account.role}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                    isActive
                      ? "bg-[#EFF6FF] text-[#1668E3]"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {account.status}
                </span>
              </div>

              <p className="text-[12px] font-semibold text-[#64748B] mt-0.5 tabular-nums">
                {account.id}
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-2 text-[11.5px] text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5 text-[#94A3B8]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
                    <path d="M12 4.5v11" />
                    <path d="M12 5.5l6.5 7.5H12" />
                  </svg>
                  <span>{account.ship}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <svg
                    className="w-3.5 h-3.5 text-[#94A3B8]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="5" y="2" width="14" height="20" rx="2" />
                    <line x1="12" y1="18" x2="12.01" y2="18" />
                  </svg>
                  <span>{account.contact}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5 text-[#94A3B8]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <span>{account.email || "-"}</span>
                </span>
              </div>

              <p className="text-[11px] text-[#94A3B8] mt-1">
                Bergabung {account.joinedDate} · Dibuat oleh {account.createdBy}
              </p>
            </div>
          </div>

          {/* 3 Mini Metric Cards */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="card-interactive rounded-[12px] bg-[#FAFBFD] border border-[#F1F5F9] px-4 py-3 min-w-[118px]">
              <p className="text-[17px] font-bold text-[#0F172A] leading-tight tabular-nums">
                {account.voyagesCompleted}
              </p>
              <p className="text-[10.5px] text-[#64748B] mt-1">
                Pelayaran selesai
              </p>
            </div>
            <div className="card-interactive rounded-[12px] bg-[#FAFBFD] border border-[#F1F5F9] px-4 py-3 min-w-[132px]">
              <p className="text-[15px] font-bold text-[#0F172A] leading-tight">
                {account.lastLogin}
              </p>
              <p className="text-[10.5px] text-[#64748B] mt-1">Login terakhir</p>
            </div>
            <div className="card-interactive rounded-[12px] bg-[#FAFBFD] border border-[#F1F5F9] px-4 py-3 min-w-[118px]">
              <p className="text-[15px] font-bold text-[#0F172A] leading-tight tabular-nums">
                {completeness.completed} dari {completeness.total}
              </p>
              <p className="text-[10.5px] text-[#64748B] mt-1">
                Kelengkapan data
              </p>
            </div>
          </div>
        </section>

        {/* Underline Tabs */}
        <div className="border-b border-[#E8EDF5] flex items-center gap-6 overflow-x-auto">
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-2.5 text-[12.5px] font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  selected
                    ? "border-[#1668E3] text-[#1668E3]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* TAB CONTENT */}
        <div key={activeTab} className="animate-tab-switch">
        {activeTab === "Ringkasan" && (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
            {/* LEFT COLUMN */}
            <div className="space-y-4">
              {/* Data Diri */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                    Data Diri
                  </h3>
                  <span className="text-[11px] font-semibold text-[#1668E3]">
                    {account.ktpVerified ? "Terverifikasi dari KTP" : "Belum verifikasi KTP"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-[12px]">
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">NIK</p>
                    <p className="font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {account.nik || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Nama Lengkap</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Tempat, Tanggal Lahir
                    </p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.birthPlace || "-"}
                      {account.birthDate ? `, ${account.birthDate}` : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Jenis Kelamin</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.gender || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Golongan Darah</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.bloodType || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Kecamatan</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.district || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Alamat</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.address || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Jabatan</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.jobTitle}
                    </p>
                  </div>
                </div>
              </section>

              {/* Penugasan dan Kontak Darurat */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                  Penugasan dan Kontak Darurat
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-[12px]">
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Kapal</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.ship}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Kru di kapal</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.crewCountOnShip} orang
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">Kontak darurat</p>
                    <p className="font-bold text-[#0F172A] mt-0.5">
                      {account.emergencyName || "-"}
                      {account.emergencyRelation
                        ? ` (${account.emergencyRelation})`
                        : ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] text-[#94A3B8]">
                      Telepon darurat
                    </p>
                    <p className="font-bold text-[#0F172A] mt-0.5 tabular-nums">
                      {account.emergencyPhone || "-"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Riwayat Pelayaran Terbaru */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                    Riwayat Pelayaran Terbaru
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Riwayat Pelayaran")}
                    className="text-[11px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Lihat semua
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                        <th className="py-2 pr-3">BERANGKAT</th>
                        <th className="py-2 px-3">KAPAL</th>
                        <th className="py-2 px-3">DURASI</th>
                        <th className="py-2 px-3">TANGKAPAN</th>
                        <th className="py-2 pl-3 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9] text-[12px]">
                      {account.voyages.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-5 text-center text-[#94A3B8]"
                          >
                            Belum ada riwayat pelayaran tercatat.
                          </td>
                        </tr>
                      ) : (
                        account.voyages.slice(0, 5).map((v, idx) => (
                          <tr key={`${v.departDate}-${idx}`}>
                            <td className="py-2.5 pr-3 text-[#475569] whitespace-nowrap">
                              {v.departDate}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-[#0F172A] whitespace-nowrap">
                              {v.vesselName}
                            </td>
                            <td className="py-2.5 px-3 text-[#64748B] whitespace-nowrap">
                              {v.durationLabel}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[#0F172A] whitespace-nowrap">
                              {v.catchLabel}
                            </td>
                            <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                                  v.status === "Sedang berlayar"
                                    ? "bg-[#EFF6FF] text-[#1668E3]"
                                    : "bg-[#F1F5F9] text-[#475569]"
                                }`}
                              >
                                {v.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN */}
            <div className="space-y-4">
              {/* Status Dokumen */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                    Status Dokumen
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("Dokumen")}
                    className="text-[11px] font-semibold text-[#1668E3] hover:underline"
                  >
                    Lihat semua
                  </button>
                </div>

                <ul className="space-y-3">
                  {statusDocsList.map((doc) => {
                    const isComplete = doc.status === "Lengkap";
                    return (
                      <li
                        key={doc.name}
                        className="flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-[7px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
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
                          <div className="min-w-0">
                            <p className="text-[12px] font-bold text-[#0F172A] leading-tight truncate">
                              {doc.name}
                            </p>
                            <p className="text-[10.5px] text-[#94A3B8] mt-0.5 truncate">
                              {doc.sub}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                            isComplete
                              ? "bg-[#EFF6FF] text-[#1668E3]"
                              : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {doc.status}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Akses dan Keamanan */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
                <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                  Akses dan Keamanan
                </h3>
                <div className="divide-y divide-[#F1F5F9] text-[12px]">
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Kata sandi diganti</span>
                    <span className="font-bold text-[#0F172A]">
                      {account.passwordChanged
                        ? account.passwordChangedAt.split(",")[0] || "Sudah diganti"
                        : "Belum diganti"}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Email akun</span>
                    <span className="font-bold text-[#0F172A]">
                      {account.emailSentAt
                        ? `Terkirim ${account.emailSentAt}`
                        : "Belum terkirim"}
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between gap-2">
                    <span className="text-[#64748B]">Status akun</span>
                    <span className="font-bold text-[#0F172A]">
                      {account.status}
                    </span>
                  </div>
                </div>
              </section>

              {/* Log Aktivitas Akun */}
              <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
                <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                  Log Aktivitas Akun
                </h3>
                <ul className="space-y-3.5 relative">
                  {account.activities.slice(0, 5).map((act, idx, arr) => (
                    <li
                      key={`${act.title}-${idx}`}
                      className="flex items-start gap-3 relative"
                    >
                      {idx < arr.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[3.5px] top-3 bottom-[-16px] w-[1.5px] bg-[#DBEAFE]"
                        />
                      )}
                      <span className="w-2 h-2 rounded-full bg-[#1668E3] shrink-0 mt-1.5 relative z-10" />
                      <div>
                        <p className="text-[12px] font-bold text-[#0F172A] leading-tight">
                          {act.title}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                          {act.timeLabel}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {activeTab === "Data Diri" && (
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#0F172A]">
                Data Identitas Lengkap (KTP & Kontak Darurat)
              </h3>
              <Link
                href={`/manajemen-akun/${encodeURIComponent(account.id)}/edit`}
                className="text-[12px] font-semibold text-[#1668E3] hover:underline"
              >
                Ubah Data Diri
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-[12.5px]">
              {[
                ["NIK", account.nik || "-"],
                ["Nama Lengkap", account.name],
                ["Tempat Lahir", account.birthPlace || "-"],
                ["Tanggal Lahir", account.birthDate || "-"],
                ["Jenis Kelamin", account.gender || "-"],
                ["Golongan Darah", account.bloodType || "-"],
                ["Alamat", account.address || "-"],
                ["Kelurahan / Desa", account.village || "-"],
                ["Kecamatan", account.district || "-"],
                ["Kontak Darurat", `${account.emergencyName || "-"} (${account.emergencyRelation || "-"})`],
                ["Telepon Darurat", account.emergencyPhone || "-"],
                ["File KTP", account.ktpFileName || "Belum diunggah"],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-[10px] bg-[#FAFBFD] border border-[#F1F5F9] p-3"
                >
                  <p className="text-[10.5px] text-[#94A3B8]">{label}</p>
                  <p className="font-bold text-[#0F172A] mt-0.5">{val}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Dokumen" && (
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[#0F172A]">
                Dokumen dan Sertifikat
              </h3>
              <Link
                href={`/manajemen-akun/${encodeURIComponent(account.id)}/edit`}
                className="text-[12px] font-semibold text-[#1668E3] hover:underline"
              >
                Kelola Dokumen
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2.5 pr-3">DOKUMEN</th>
                    <th className="py-2.5 px-3">KATEGORI</th>
                    <th className="py-2.5 px-3">NOMOR</th>
                    <th className="py-2.5 px-3">BERLAKU SAMPAI</th>
                    <th className="py-2.5 px-3">FILE</th>
                    <th className="py-2.5 pl-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {account.documents.map((d, idx) => (
                    <tr key={`${d.docName}-${idx}`}>
                      <td className="py-3 pr-3 font-bold text-[#0F172A]">
                        {d.docName}
                      </td>
                      <td className="py-3 px-3 text-[#64748B]">
                        {d.requiredLabel}
                      </td>
                      <td className="py-3 px-3 text-[#334155]">
                        {d.docNumber || "-"}
                      </td>
                      <td className="py-3 px-3 text-[#64748B]">
                        {d.validUntil || "-"}
                      </td>
                      <td className="py-3 px-3 text-[#1668E3]">
                        {d.fileName || "Belum diunggah"}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            d.status === "Lengkap"
                              ? "bg-[#EFF6FF] text-[#1668E3]"
                              : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "Riwayat Pelayaran" && (
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
            <h3 className="text-[14px] font-bold text-[#0F172A]">
              Semua Riwayat Pelayaran ({account.voyages.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr className="border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                    <th className="py-2.5 pr-3">BERANGKAT</th>
                    <th className="py-2.5 px-3">KAPAL</th>
                    <th className="py-2.5 px-3">DURASI</th>
                    <th className="py-2.5 px-3">TANGKAPAN</th>
                    <th className="py-2.5 pl-3 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {account.voyages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#94A3B8]">
                        Belum ada riwayat pelayaran tercatat.
                      </td>
                    </tr>
                  ) : (
                    account.voyages.map((v, idx) => (
                      <tr key={`${v.departDate}-${idx}`}>
                        <td className="py-3 pr-3 text-[#475569]">{v.departDate}</td>
                        <td className="py-3 px-3 font-medium text-[#0F172A]">
                          {v.vesselName}
                        </td>
                        <td className="py-3 px-3 text-[#64748B]">{v.durationLabel}</td>
                        <td className="py-3 px-3 font-bold text-[#0F172A]">
                          {v.catchLabel}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              v.status === "Sedang berlayar"
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {v.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "Log Aktivitas" && (
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3.5">
            <h3 className="text-[14px] font-bold text-[#0F172A]">
              Seluruh Log Aktivitas Akun
            </h3>
            <ul className="space-y-3.5 relative">
              {account.activities.map((act, idx, arr) => (
                <li
                  key={`${act.title}-${idx}`}
                  className="flex items-start gap-3 relative"
                >
                  {idx < arr.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[3.5px] top-3 bottom-[-16px] w-[1.5px] bg-[#DBEAFE]"
                    />
                  )}
                  <span className="w-2 h-2 rounded-full bg-[#1668E3] shrink-0 mt-1.5 relative z-10" />
                  <div>
                    <p className="text-[12.5px] font-bold text-[#0F172A]">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      {act.timeLabel}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        </div>
      </div>
    </AdminShell>
  );
}

export default function DetailAkunPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Detail Akun"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
          activeHref="/manajemen-akun"
        >
          <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
            Memuat detail akun...
          </div>
        </AdminShell>
      }
    >
      <DetailAkunContent />
    </Suspense>
  );
}
