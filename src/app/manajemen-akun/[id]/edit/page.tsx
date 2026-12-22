"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { AccountForm } from "@/components/account-form";
import type { FullAccountProfile } from "@/lib/account-types";

function EditAkunContent() {
  const params = useParams<{ id: string }>();
  const accountId = decodeURIComponent(params.id ?? "");
  const [account, setAccount] = useState<FullAccountProfile | null>(null);
  const [vessels, setVessels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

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
            vessels?: string[];
          } | null
        ) => {
          if (!active) return;
          if (data?.ok && data.account) {
            setAccount(data.account);
          }
          if (data?.ok && Array.isArray(data.vessels)) {
            setVessels(data.vessels);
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

  if (loading) {
    return (
      <AdminShell
        title="Edit Akun"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        activeHref="/manajemen-akun"
      >
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
          Memuat data akun {accountId}...
        </div>
      </AdminShell>
    );
  }

  if (!account) {
    return (
      <AdminShell
        title="Edit Akun"
        dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        activeHref="/manajemen-akun"
      >
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 space-y-3">
          <p className="text-[14px] font-bold text-[#0F172A]">
            Akun tidak ditemukan
          </p>
          <p className="text-[12.5px] text-[#64748B]">
            ID akun {accountId} tidak terdaftar di database MySQL Laragon.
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

  return (
    <AccountForm
      mode="edit"
      initialAccount={account}
      initialVessels={vessels}
    />
  );
}

export default function EditAkunPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Edit Akun"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
          activeHref="/manajemen-akun"
        >
          <div className="rounded-[14px] bg-white border border-[#E8EDF5] p-6 text-[12.5px] text-[#64748B]">
            Memuat data akun...
          </div>
        </AdminShell>
      }
    >
      <EditAkunContent />
    </Suspense>
  );
}
