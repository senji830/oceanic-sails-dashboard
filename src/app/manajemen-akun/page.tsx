"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";

interface AccountRow {
  initials: string;
  name: string;
  id: string;
  role: "Nahkoda" | "Kru";
  ship: string;
  contact: string;
  passwordChanged: boolean;
  lastLogin: string;
  status: "Aktif" | "Nonaktif";
}

const ACCOUNTS: AccountRow[] = [
  // Halaman 1 (8 akun sesuai desain)
  {
    initials: "BS",
    name: "Budi Santoso",
    id: "555-001",
    role: "Nahkoda",
    ship: "KM Samudra Jaya",
    contact: "0812-3456-7801",
    passwordChanged: true,
    lastLogin: "Hari ini, 07.42",
    status: "Aktif",
  },
  {
    initials: "HP",
    name: "Hadi Prasetyo",
    id: "555-002",
    role: "Nahkoda",
    ship: "KM Bahari 07",
    contact: "0812-3456-7802",
    passwordChanged: true,
    lastLogin: "Kemarin, 18.20",
    status: "Aktif",
  },
  {
    initials: "RH",
    name: "Rizal Hidayat",
    id: "555-003",
    role: "Nahkoda",
    ship: "KM Mutiara",
    contact: "0812-3456-7803",
    passwordChanged: true,
    lastLogin: "Hari ini, 05.58",
    status: "Aktif",
  },
  {
    initials: "AS",
    name: "Anwar Saputra",
    id: "555-004",
    role: "Nahkoda",
    ship: "KM Nusantara",
    contact: "0812-3456-7804",
    passwordChanged: true,
    lastLogin: "3 hari lalu",
    status: "Aktif",
  },
  {
    initials: "DK",
    name: "Dedi Kurniawan",
    id: "555-005",
    role: "Nahkoda",
    ship: "KM Laut Biru",
    contact: "0812-3456-7805",
    passwordChanged: false,
    lastLogin: "Belum pernah login",
    status: "Aktif",
  },
  {
    initials: "AG",
    name: "Agus Setiawan",
    id: "333-001",
    role: "Kru",
    ship: "KM Samudra Jaya",
    contact: "0813-2200-3301",
    passwordChanged: true,
    lastLogin: "Hari ini, 07.45",
    status: "Aktif",
  },
  {
    initials: "RM",
    name: "Rahmat Hidayat",
    id: "333-002",
    role: "Kru",
    ship: "KM Bahari 07",
    contact: "0813-2200-3302",
    passwordChanged: false,
    lastLogin: "Belum pernah login",
    status: "Aktif",
  },
  {
    initials: "YM",
    name: "Yusuf Maulana",
    id: "333-003",
    role: "Kru",
    ship: "KM Mutiara",
    contact: "0813-2200-3303",
    passwordChanged: true,
    lastLogin: "2 hari lalu",
    status: "Nonaktif",
  },
  // Halaman 2 (8 akun tambahan -> 3 Nahkoda, 5 Kru)
  {
    initials: "SW",
    name: "Slamet Widodo",
    id: "555-006",
    role: "Nahkoda",
    ship: "KM Sinar Harapan",
    contact: "0812-3456-7806",
    passwordChanged: true,
    lastLogin: "Hari ini, 06.15",
    status: "Aktif",
  },
  {
    initials: "TH",
    name: "Taufik Hidayat",
    id: "555-007",
    role: "Nahkoda",
    ship: "KM Cakra Samudra",
    contact: "0812-3456-7807",
    passwordChanged: true,
    lastLogin: "Kemarin, 19.05",
    status: "Aktif",
  },
  {
    initials: "BN",
    name: "Bambang Nugroho",
    id: "555-008",
    role: "Nahkoda",
    ship: "KM Mina Jaya",
    contact: "0812-3456-7808",
    passwordChanged: true,
    lastLogin: "Hari ini, 08.10",
    status: "Aktif",
  },
  {
    initials: "FA",
    name: "Fajar Ardiansyah",
    id: "333-004",
    role: "Kru",
    ship: "KM Samudra Jaya",
    contact: "0813-2200-3304",
    passwordChanged: true,
    lastLogin: "Hari ini, 07.50",
    status: "Aktif",
  },
  {
    initials: "IR",
    name: "Irwan Ramadhan",
    id: "333-005",
    role: "Kru",
    ship: "KM Nusantara",
    contact: "0813-2200-3305",
    passwordChanged: true,
    lastLogin: "Kemarin, 14.30",
    status: "Aktif",
  },
  {
    initials: "HN",
    name: "Hendra Nugraha",
    id: "333-006",
    role: "Kru",
    ship: "KM Laut Biru",
    contact: "0813-2200-3306",
    passwordChanged: false,
    lastLogin: "Belum pernah login",
    status: "Aktif",
  },
  {
    initials: "DR",
    name: "Dian Ramdani",
    id: "333-007",
    role: "Kru",
    ship: "KM Bahari 07",
    contact: "0813-2200-3307",
    passwordChanged: true,
    lastLogin: "4 hari lalu",
    status: "Nonaktif",
  },
  {
    initials: "RK",
    name: "Rizky Kurnia",
    id: "333-008",
    role: "Kru",
    ship: "KM Mutiara",
    contact: "0813-2200-3308",
    passwordChanged: true,
    lastLogin: "Hari ini, 09.12",
    status: "Aktif",
  },
  // Halaman 3 (8 akun tambahan -> semua Kru)
  {
    initials: "AW",
    name: "Arif Wibowo",
    id: "333-009",
    role: "Kru",
    ship: "KM Nusantara",
    contact: "0813-2200-3309",
    passwordChanged: true,
    lastLogin: "Kemarin, 17.00",
    status: "Aktif",
  },
  {
    initials: "EP",
    name: "Eko Prasetyo",
    id: "333-010",
    role: "Kru",
    ship: "KM Laut Biru",
    contact: "0813-2200-3310",
    passwordChanged: true,
    lastLogin: "Hari ini, 06.40",
    status: "Aktif",
  },
  {
    initials: "GS",
    name: "Galih Santosa",
    id: "333-011",
    role: "Kru",
    ship: "KM Sinar Harapan",
    contact: "0813-2200-3311",
    passwordChanged: true,
    lastLogin: "Kemarin, 12.15",
    status: "Aktif",
  },
  {
    initials: "IK",
    name: "Ilham Kusuma",
    id: "333-012",
    role: "Kru",
    ship: "KM Sinar Harapan",
    contact: "0813-2200-3312",
    passwordChanged: true,
    lastLogin: "Hari ini, 10.05",
    status: "Aktif",
  },
  {
    initials: "MR",
    name: "Miftah Rahman",
    id: "333-013",
    role: "Kru",
    ship: "KM Cakra Samudra",
    contact: "0813-2200-3313",
    passwordChanged: true,
    lastLogin: "2 hari lalu",
    status: "Aktif",
  },
  {
    initials: "NS",
    name: "Naufal Syahputra",
    id: "333-014",
    role: "Kru",
    ship: "KM Cakra Samudra",
    contact: "0813-2200-3314",
    passwordChanged: true,
    lastLogin: "Hari ini, 11.20",
    status: "Aktif",
  },
  {
    initials: "PW",
    name: "Putra Wijaya",
    id: "333-015",
    role: "Kru",
    ship: "KM Mina Jaya",
    contact: "0813-2200-3315",
    passwordChanged: true,
    lastLogin: "Kemarin, 15.40",
    status: "Aktif",
  },
  {
    initials: "ZA",
    name: "Zaki Alamsyah",
    id: "333-016",
    role: "Kru",
    ship: "KM Mina Jaya",
    contact: "0813-2200-3316",
    passwordChanged: true,
    lastLogin: "Hari ini, 13.00",
    status: "Aktif",
  },
];

const PAGE_SIZE = 8;

export default function ManajemenAkunPage() {
  const [accounts, setAccounts] = useState<AccountRow[]>(ACCOUNTS);
  const [vesselOptions, setVesselOptions] = useState<string[]>(() =>
    Array.from(new Set(ACCOUNTS.map((a) => a.ship)))
  );
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("Semua");
  const [shipFilter, setShipFilter] = useState<string>("Semua");
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [activeTab, setActiveTab] = useState<"Semua" | "Nahkoda" | "Kru" | "Nonaktif">("Semua");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string>("");

  async function loadAccounts() {
    try {
      const res = await fetch("/api/accounts");
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        accounts?: AccountRow[];
        vessels?: string[];
      };
      if (data.ok && Array.isArray(data.accounts)) {
        setAccounts(data.accounts);
      }
      if (data.ok && Array.isArray(data.vessels) && data.vessels.length > 0) {
        setVesselOptions(data.vessels);
      }
    } catch {
      // Keep fallback data if DB is unreachable
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/accounts")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            accounts?: AccountRow[];
            vessels?: string[];
          } | null
        ) => {
          if (!active || !data?.ok) return;
          if (Array.isArray(data.accounts)) {
            setAccounts(data.accounts);
          }
          if (Array.isArray(data.vessels) && data.vessels.length > 0) {
            setVesselOptions(data.vessels);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function flashNotice(text: string) {
    setNotice(text);
    setTimeout(() => {
      setNotice((prev) => (prev === text ? "" : prev));
    }, 3500);
  }

  async function handleResetPassword(acc: AccountRow) {
    const res = await fetch(`/api/accounts/${encodeURIComponent(acc.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_password" }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        account?: { initialPassword?: string };
      };
      await loadAccounts();
      flashNotice(
        `Kata sandi ${acc.name} (${acc.id}) berhasil direset${
          data.account?.initialPassword
            ? ` ke ${data.account.initialPassword}`
            : ""
        }.`
      );
    }
  }

  async function handleToggleStatus(acc: AccountRow) {
    const res = await fetch(`/api/accounts/${encodeURIComponent(acc.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_status" }),
    });
    if (res.ok) {
      await loadAccounts();
      const nextStatus = acc.status === "Aktif" ? "Nonaktif" : "Aktif";
      flashNotice(`Status ${acc.name} diubah menjadi ${nextStatus}.`);
    }
  }

  const ships = useMemo(
    () => Array.from(new Set([...vesselOptions, ...accounts.map((a) => a.ship)])),
    [vesselOptions, accounts]
  );

  const totalCount = accounts.length;
  const nahkodaCount = useMemo(
    () => accounts.filter((a) => a.role === "Nahkoda").length,
    [accounts]
  );
  const kruCount = useMemo(
    () => accounts.filter((a) => a.role === "Kru").length,
    [accounts]
  );
  const nonaktifCount = useMemo(
    () => accounts.filter((a) => a.status === "Nonaktif").length,
    [accounts]
  );
  const unchangedPasswordCount = useMemo(
    () => accounts.filter((a) => !a.passwordChanged).length,
    [accounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (activeTab === "Nahkoda" && acc.role !== "Nahkoda") return false;
      if (activeTab === "Kru" && acc.role !== "Kru") return false;
      if (activeTab === "Nonaktif" && acc.status !== "Nonaktif") return false;

      if (roleFilter !== "Semua" && acc.role !== roleFilter) return false;
      if (shipFilter !== "Semua" && acc.ship !== shipFilter) return false;
      if (statusFilter !== "Semua" && acc.status !== statusFilter) return false;

      if (q) {
        const match =
          acc.name.toLowerCase().includes(q) ||
          acc.id.toLowerCase().includes(q) ||
          acc.ship.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [accounts, activeTab, roleFilter, shipFilter, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleRows = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  function toggleRowSelection(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleExportCsv() {
    const headers = ["ID", "Nama", "Peran", "Kapal", "Kontak", "Kata Sandi", "Login Terakhir", "Status"];
    const lines = [
      headers.join(","),
      ...filtered.map((a) =>
        [
          a.id,
          `"${a.name}"`,
          a.role,
          `"${a.ship}"`,
          a.contact,
          a.passwordChanged ? "Sudah diganti" : "Belum diganti",
          `"${a.lastLogin}"`,
          a.status,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "manajemen-akun-oceanic-sails.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="Manajemen Akun"
      dateTimeText="Jumat, 11 Desember 2026 · 14.25"
      activeHref="/manajemen-akun"
    >
      <div className="space-y-4">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
              Manajemen Akun
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Buat dan kelola akun Nahkoda dan Kru. Akun hanya dibuat oleh admin,
              tidak ada pendaftaran mandiri.
            </p>
          </div>

          <Link
            href="/manajemen-akun/tambah"
            className="h-[36px] px-4 rounded-[9px] bg-[#1668E3] hover:bg-[#1254B8] text-white text-[12.5px] font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
          >
            <span className="text-[15px] leading-none">+</span>
            <span>Tambah Akun</span>
          </Link>
        </div>

        {notice && (
          <div className="rounded-[12px] bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2.5 text-[12.5px] font-medium text-[#1E40AF]">
            {notice}
          </div>
        )}

        {/* 4 KPI Stat Cards */}
        <div className="stagger-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          <div className="card-interactive rounded-[12px] bg-white border border-[#E8EDF5] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">{totalCount}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Total Akun</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1668E3] self-end">
              +2 minggu ini
            </span>
          </div>

          <div className="card-interactive rounded-[12px] bg-white border border-[#E8EDF5] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
                  <path d="M12 4.5v11" />
                  <path d="M12 5.5l6.5 7.5H12" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">{nahkodaCount}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Nahkoda</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1668E3] self-end">
              1 per kapal
            </span>
          </div>

          <div className="card-interactive rounded-[12px] bg-white border border-[#E8EDF5] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1668E3] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">{kruCount}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Kru</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1668E3] self-end">
              rata-rata 2 per kapal
            </span>
          </div>

          <div className="rounded-[12px] bg-white border border-[#E8EDF5] px-4 py-3 flex items-center justify-between gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <div>
                <p className="text-[20px] font-bold text-[#0F172A] leading-tight">{unchangedPasswordCount}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Belum Ganti Kata Sandi</p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-[#64748B] self-end">
              perlu diingatkan
            </span>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              type="search"
              aria-label="Cari nama, ID akun, atau kapal"
              placeholder="Cari nama, ID akun, atau kapal..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full h-[38px] pl-10 pr-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1668E3] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              aria-label="Filter Peran"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="h-[38px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] font-medium text-[#334155]"
            >
              <option value="Semua">Semua Peran</option>
              <option value="Nahkoda">Nahkoda</option>
              <option value="Kru">Kru</option>
            </select>

            <select
              aria-label="Filter Kapal"
              value={shipFilter}
              onChange={(e) => {
                setShipFilter(e.target.value);
                setPage(1);
              }}
              className="h-[38px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] font-medium text-[#334155]"
            >
              <option value="Semua">Semua Kapal</option>
              {ships.map((ship) => (
                <option key={ship} value={ship}>
                  {ship}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-[38px] px-3.5 rounded-[9px] border border-[#E2E8F0] bg-white text-[12.5px] font-medium text-[#334155]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        {/* Pill Filter Tabs Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "Semua", label: `Semua (${totalCount})` },
                { key: "Nahkoda", label: `Nahkoda (${nahkodaCount})` },
                { key: "Kru", label: `Kru (${kruCount})` },
                { key: "Nonaktif", label: `Nonaktif (${nonaktifCount})` },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setPage(1);
                  }}
                  className={`h-[32px] px-3.5 rounded-full text-[11.5px] font-semibold transition-colors ${
                    isActive
                      ? "bg-[#EFF6FF] border border-[#BFDBFE] text-[#1668E3]"
                      : "bg-white border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span className="text-[11.5px] text-[#94A3B8]">
            Diurutkan: Terbaru
          </span>
        </div>

        {/* Accounts Table Card */}
        <div className="rounded-[14px] bg-white border border-[#E8EDF5] shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-5 py-3 border-b border-[#F1F5F9] flex items-center justify-between gap-3">
            <p className="text-[12px] text-[#64748B]">
              {filtered.length === 0
                ? "Menampilkan 0 akun"
                : `Menampilkan ${startIdx + 1}-${Math.min(
                    startIdx + PAGE_SIZE,
                    filtered.length
                  )} dari ${filtered.length} akun`}
            </p>
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-[32px] px-3.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5 text-[#64748B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Ekspor</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFBFD] border-b border-[#F1F5F9] text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  <th className="py-2.5 pl-5 pr-2 w-10">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua akun di halaman ini"
                      checked={
                        visibleRows.length > 0 &&
                        visibleRows.every((r) => selectedIds.includes(r.id))
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(visibleRows.map((r) => r.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                      className="w-3.5 h-3.5 rounded border-[#CBD5E1] accent-[#1668E3]"
                    />
                  </th>
                  <th className="py-2.5 px-3">AKUN</th>
                  <th className="py-2.5 px-3">PERAN</th>
                  <th className="py-2.5 px-3">KAPAL</th>
                  <th className="py-2.5 px-3">KONTAK</th>
                  <th className="py-2.5 px-3">KATA SANDI</th>
                  <th className="py-2.5 px-3">LOGIN TERAKHIR</th>
                  <th className="py-2.5 px-3">STATUS</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-[12.5px]">
                {visibleRows.map((acc) => {
                  const isNahkoda = acc.role === "Nahkoda";
                  const isActive = acc.status === "Aktif";
                  return (
                    <tr key={acc.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3 pl-5 pr-2">
                        <input
                          type="checkbox"
                          aria-label={`Pilih akun ${acc.name}`}
                          checked={selectedIds.includes(acc.id)}
                          onChange={() => toggleRowSelection(acc.id)}
                          className="w-3.5 h-3.5 rounded border-[#CBD5E1] accent-[#1668E3]"
                        />
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <Link
                          href={`/manajemen-akun/${encodeURIComponent(acc.id)}`}
                          className="flex items-center gap-3 group"
                        >
                          <span
                            className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                              isActive
                                ? "bg-[#EFF6FF] text-[#1668E3]"
                                : "bg-[#F1F5F9] text-[#64748B]"
                            }`}
                          >
                            {acc.initials}
                          </span>
                          <div>
                            <p className="font-bold text-[#0F172A] group-hover:text-[#1668E3] leading-tight transition-colors">
                              {acc.name}
                            </p>
                            <p className="text-[11px] text-[#94A3B8] mt-0.5 tabular-nums">
                              {acc.id}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isNahkoda
                              ? "bg-[#EFF6FF] text-[#1668E3]"
                              : "bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {acc.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-[#334155]">
                        <span className="inline-flex items-center gap-2">
                          <svg
                            className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
                            <path d="M12 4.5v11" />
                            <path d="M12 5.5l6.5 7.5H12" />
                          </svg>
                          <span>{acc.ship}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-[#475569] tabular-nums">
                        {acc.contact}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {acc.passwordChanged ? (
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1668E3]">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Sudah diganti</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569] text-[11px] font-medium">
                            Belum diganti
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-[#64748B]">
                        {acc.lastLogin}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isActive
                              ? "bg-[#EFF6FF] text-[#1668E3]"
                              : "bg-[#F1F5F9] text-[#64748B]"
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/manajemen-akun/${encodeURIComponent(acc.id)}`}
                            aria-label={`Lihat detail ${acc.name}`}
                            className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </Link>
                          <Link
                            href={`/manajemen-akun/${encodeURIComponent(acc.id)}/edit`}
                            aria-label={`Edit ${acc.name}`}
                            className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#1668E3] inline-flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleResetPassword(acc)}
                            aria-label={`Reset kata sandi ${acc.name}`}
                            className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569] inline-flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="7.5" cy="15.5" r="5.5" />
                              <path d="m21 2-9.6 9.6" />
                              <path d="m15.5 7.5 3 3L22 7l-3-3" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(acc)}
                            aria-label={`${isActive ? "Nonaktifkan" : "Aktifkan"} ${acc.name}`}
                            className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#FEF2F2] text-[#DC2626] inline-flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-5 py-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12px] text-[#64748B]">
              Halaman {safePage} dari {totalPages}
            </p>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Halaman sebelumnya"
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-45 text-[#475569] text-[12px] inline-flex items-center justify-center"
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`w-7 h-7 rounded-lg text-[12px] font-semibold inline-flex items-center justify-center transition-colors ${
                      safePage === num
                        ? "bg-[#1668E3] text-white"
                        : "border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569]"
                    }`}
                  >
                    {num}
                  </button>
                )
              )}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Halaman berikutnya"
                className="w-7 h-7 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-45 text-[#475569] text-[12px] inline-flex items-center justify-center"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
