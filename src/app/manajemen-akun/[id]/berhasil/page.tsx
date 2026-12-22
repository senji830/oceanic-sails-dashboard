"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";
import {
  computeAccountCompleteness,
  type FullAccountProfile,
} from "@/lib/account-types";

function AkunBerhasilDibuatContent() {
  const params = useParams<{ id: string }>();
  const accountId = decodeURIComponent(params.id ?? "");

  const [account, setAccount] = useState<FullAccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailTo, setEmailTo] = useState("");
  const [subject, setSubject] = useState("Akun Oceanic Sails Anda sudah siap");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailSentTime, setEmailSentTime] = useState("");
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
            setEmailTo(data.account.email || "");
            setEmailSentTime(data.account.emailSentAt || "");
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
    if (!account) return { completed: 5, total: 7 };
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

  async function handleCopyPassword() {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account.initialPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setNotice(`Kata sandi awal: ${account.initialPassword}`);
    }
  }

  async function handleSendEmail() {
    if (!account) return;
    if (!emailTo.trim()) {
      setNotice("Masukkan alamat email tujuan terlebih dahulu.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`/api/accounts/${encodeURIComponent(account.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_email", email: emailTo.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        account?: FullAccountProfile;
      };
      if (res.ok && data.ok && data.account) {
        setAccount(data.account);
        setEmailSentTime(data.account.emailSentAt || "Baru saja");
        setNotice(`Email kredensial berhasil dikirim ke ${emailTo.trim()}.`);
      }
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <AdminShell
        title="Akun Berhasil Dibuat"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        activeHref="/manajemen-akun"
      >
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
          Memuat ringkasan akun {accountId}...
        </div>
      </AdminShell>
    );
  }

  if (!account) {
    return (
      <AdminShell
        title="Akun Berhasil Dibuat"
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

  const emailSent = Boolean(emailSentTime);
  const createdTime = account.activities[account.activities.length - 1]?.timeLabel || "Hari ini, 14.36";

  return (
    <AdminShell
      title="Akun Berhasil Dibuat"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
      activeHref="/manajemen-akun"
    >
      <div className="space-y-4">
        {/* Top Success Banner Card */}
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-10 h-10 rounded-full bg-[#1668E3] text-white inline-flex items-center justify-center shrink-0">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <div>
              <h2 className="text-[16px] font-bold text-[#0F172A] leading-tight">
                Akun {account.name} berhasil dibuat
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Langkah berikutnya: kirim ID dan kata sandi awal ke email pengguna agar
                bisa login pertama kali.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/manajemen-akun/${encodeURIComponent(account.id)}`}
              className="h-[34px] px-4 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold inline-flex items-center transition-colors"
            >
              Lihat Akun
            </Link>
            <Link
              href="/manajemen-akun/tambah"
              className="h-[34px] px-4 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold inline-flex items-center transition-colors"
            >
              Tambah Akun Lain
            </Link>
          </div>
        </div>

        {notice && (
          <div className="rounded-[10px] bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 text-[12px] font-medium text-[#1E40AF]">
            {notice}
          </div>
        )}

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 xl:grid-cols-[380px_minmax(0,1fr)] gap-4 items-start">
          {/* LEFT COLUMN: Ringkasan Akun + Status Pengiriman */}
          <div className="space-y-4">
            {/* Ringkasan Akun */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                Ringkasan Akun
              </h3>

              <div className="rounded-[12px] bg-[#F0F6FF] px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#DBEAFE] text-[#1668E3] text-[12px] font-bold inline-flex items-center justify-center shrink-0">
                    {account.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#0F172A] truncate">
                      {account.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1668E3] text-[10px] font-semibold">
                        {account.role}
                      </span>
                      <span className="text-[11px] text-[#64748B] truncate">
                        {account.ship}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-[17px] font-extrabold text-[#0F172A] tabular-nums shrink-0">
                  {account.id}
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9] text-[12px]">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">ID Akun</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {account.id}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">No. Telepon</span>
                  <span className="font-bold text-[#0F172A] tabular-nums">
                    {account.contact}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">Email</span>
                  <span className="font-bold text-[#0F172A] truncate">
                    {emailTo || "-"}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[#64748B]">Kelengkapan data</span>
                  <span className="font-bold text-[#0F172A]">
                    {completeness.completed} dari {completeness.total}
                    {completeness.completed < completeness.total
                      ? " · dokumen menyusul"
                      : " · lengkap"}
                  </span>
                </div>
              </div>

              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] text-[#64748B]">Kata Sandi Awal</p>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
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
                      value={
                        showPassword
                          ? account.initialPassword
                          : "•••••••••••••"
                      }
                      className="w-full h-[36px] pl-9 pr-3 rounded-[9px] border border-[#E2E8F0] bg-[#FAFBFD] text-[12.5px] font-bold text-[#0F172A] tracking-wider"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="h-[36px] px-3 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[11.5px] font-semibold"
                  >
                    {showPassword ? "Tutup" : "Lihat"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyPassword()}
                    aria-label="Salin kata sandi awal"
                    title={copied ? "Tersalin" : "Salin kata sandi"}
                    className="w-9 h-[36px] rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] inline-flex items-center justify-center"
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
                  </button>
                </div>
              </div>
            </section>

            {/* Status Pengiriman */}
            <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
              <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                Status Pengiriman
              </h3>

              <ol className="space-y-4 relative">
                {[
                  {
                    title: "Akun dibuat",
                    sub: createdTime,
                    done: true,
                    next: false,
                  },
                  {
                    title: "Email dikirim",
                    sub: emailSent ? emailSentTime : "Menunggu admin mengirim",
                    done: emailSent,
                    next: !emailSent,
                  },
                  {
                    title: "Email dibuka",
                    sub: "Belum",
                    done: false,
                    next: false,
                  },
                  {
                    title: "Login pertama",
                    sub: account.lastLogin !== "Belum pernah login" ? account.lastLogin : "Belum",
                    done: account.lastLogin !== "Belum pernah login",
                    next: false,
                  },
                  {
                    title: "Kata sandi diganti",
                    sub: account.passwordChanged ? account.passwordChangedAt : "Belum",
                    done: account.passwordChanged,
                    next: false,
                  },
                ].map((step, idx, arr) => (
                  <li key={step.title} className="flex items-start justify-between gap-2 relative">
                    {idx < arr.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[8px] top-5 bottom-[-18px] w-[1.5px] ${
                          step.done ? "bg-[#1668E3]" : "bg-[#E2E8F0]"
                        }`}
                      />
                    )}
                    <div className="flex items-start gap-3">
                      {step.done ? (
                        <span className="w-[18px] h-[18px] rounded-full bg-[#1668E3] text-white inline-flex items-center justify-center shrink-0 mt-0.5 relative z-10">
                          <svg
                            className="w-2.5 h-2.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                      ) : (
                        <span className="w-[18px] h-[18px] rounded-full border-2 border-[#CBD5E1] bg-white shrink-0 mt-0.5 relative z-10" />
                      )}
                      <div>
                        <p
                          className={`text-[12px] font-bold leading-tight ${
                            step.done || step.next ? "text-[#0F172A]" : "text-[#64748B]"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-[10.5px] text-[#94A3B8] mt-0.5">
                          {step.sub}
                        </p>
                      </div>
                    </div>
                    {step.next && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10px] font-semibold">
                        Berikutnya
                      </span>
                    )}
                  </li>
                ))}
              </ol>

              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#F1F5F9] px-3.5 py-2.5 text-[11px] text-[#64748B] flex items-center gap-2">
                <svg
                  className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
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
                  Email gagal terkirim? Kirim ulang atau serahkan slip cetak langsung.
                </span>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Kirim ke Email */}
          <section className="rounded-[14px] bg-white border border-[#E8EDF5] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="w-8 h-8 rounded-[9px] bg-[#EFF6FF] text-[#1668E3] inline-flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <div>
                <h3 className="text-[13.5px] font-bold text-[#0F172A]">
                  Kirim ke Email
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Pratinjau pesan yang akan diterima pengguna
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Kirim ke <span className="text-[#1668E3]">*</span>
                </label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-[38px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Subjek
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-[38px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] focus:border-[#1668E3] focus:outline-none"
                />
              </div>
            </div>

            {/* Email Preview Box */}
            <div className="rounded-[12px] bg-[#F5F7FB] border border-[#E8EDF5] p-5">
              <div className="rounded-[12px] bg-white border border-[#E8EDF5] p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <OceanicEmblem size={24} />
                  <OceanicWordmark width={68} height={26} />
                </div>

                <div>
                  <h4 className="text-[15px] font-bold text-[#0F172A]">
                    Halo {account.name},
                  </h4>
                  <p className="text-[12px] text-[#475569] mt-1 leading-relaxed">
                    Akun Oceanic Sails Anda sudah dibuat oleh admin Pelabuhan Cilacap.
                    <br />
                    Gunakan data berikut untuk masuk ke aplikasi.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-[10px] bg-[#F0F6FF] px-4 py-3">
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      ID AKUN
                    </p>
                    <p className="text-[18px] font-extrabold text-[#0F172A] mt-0.5 tabular-nums">
                      {account.id}
                    </p>
                  </div>
                  <div className="rounded-[10px] bg-[#F0F6FF] px-4 py-3">
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#64748B]">
                      KATA SANDI AWAL
                    </p>
                    <p className="text-[16px] font-extrabold text-[#0F172A] mt-0.5 tracking-wide">
                      {account.initialPassword}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[12px] font-bold text-[#0F172A]">Cara masuk</p>
                  <ol className="space-y-2 text-[12px] text-[#475569]">
                    {[
                      "Unduh aplikasi Oceanic Sails di ponsel Anda.",
                      "Masuk memakai ID dan kata sandi awal di atas.",
                      "Buat kata sandi baru saat diminta pada login pertama.",
                    ].map((step, idx) => (
                      <li key={step} className="flex items-center gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#1668E3] text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="rounded-[9px] bg-[#F8FAFC] border border-[#E8EDF5] px-3.5 py-2.5 text-[11px] text-[#475569] flex items-center gap-2">
                  <svg
                    className="w-3.5 h-3.5 text-[#64748B] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>
                    Jangan bagikan kata sandi ini kepada siapa pun, termasuk admin.
                  </span>
                </div>

                <p className="text-[10.5px] text-[#94A3B8]">
                  Pesan ini dikirim otomatis dari Oceanic Sails. Hubungi admin pelabuhan
                  jika ada kendala.
                </p>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="h-[36px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] text-[12px] font-semibold inline-flex items-center gap-1.5"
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
                <span>Cetak Slip</span>
              </button>

              <div className="flex items-center gap-2.5">
                <Link
                  href="/manajemen-akun"
                  className="h-[36px] px-4 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center"
                >
                  Kirim Nanti
                </Link>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSendEmail()}
                  className="h-[36px] px-4 rounded-[9px] bg-[#1668E3] hover:bg-[#1254B8] disabled:opacity-60 text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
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
                  <span>{sending ? "Mengirim..." : "Kirim Email"}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AkunBerhasilDibuatPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Akun Berhasil Dibuat"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
          activeHref="/manajemen-akun"
        >
          <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
            Memuat ringkasan akun...
          </div>
        </AdminShell>
      }
    >
      <AkunBerhasilDibuatContent />
    </Suspense>
  );
}
