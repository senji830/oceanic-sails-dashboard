"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { OceanicEmblem, OceanicWordmark } from "@/components/brand-assets";

interface AdminShellProps {
  title: string;
  dateTimeText?: string;
  headerBadge?: string;
  activeHref:
    | "/dashboard"
    | "/manajemen-akun"
    | "/radar-kapal"
    | "/live-maps"
    | "/sos-insiden"
    | "/manage-pelayaran"
    | "/izin-berlayar"
    | "/laporan-tangkapan"
    | "/isi-bbm"
    | "/data-kapal"
    | "/mercusuar-apung"
    | "/modal-operasional"
    | "/laporan-keuangan"
    | "/pengaturan";
  children: React.ReactNode;
}

type IconKey =
  | "grid"
  | "users"
  | "radar"
  | "pin"
  | "alert"
  | "calendar"
  | "check"
  | "file"
  | "drop"
  | "ship"
  | "beacon"
  | "wallet"
  | "chart"
  | "gear";

interface NavItem {
  label: string;
  href: string;
  icon: IconKey;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const HEADER_NOTIFICATIONS = [
  {
    id: "notif-sos",
    title: "SOS Aktif · KM Samudra Jaya",
    detail: "INS-0128 · Zona Bahaya selatan Cilacap · Perlu tindakan",
    time: "Baru saja",
    href: "/sos-insiden/INS-0128",
    tone: "red" as const,
  },
  {
    id: "notif-izin",
    title: "Izin Berlayar Menunggu Keputusan",
    detail: "IZN-0112 · KM Cahaya Timur · Berangkat 05.00",
    time: "12 mnt lalu",
    href: "/izin-berlayar/IZN-0112",
    tone: "blue" as const,
  },
  {
    id: "notif-bbm",
    title: "Verifikasi Pengajuan Isi BBM",
    detail: "BBM-0149 · KM Nusantara · 950 L SPBN PPS Cilacap",
    time: "28 mnt lalu",
    href: "/isi-bbm/BBM-0149",
    tone: "amber" as const,
  },
  {
    id: "notif-buoy",
    title: "Mercusuar MA-04 Tidak Ada Update",
    detail: "Cek koneksi perangkat pelacak & jadwalkan inspeksi",
    time: "41 mnt lalu",
    href: "/mercusuar-apung/MA-04",
    tone: "amber" as const,
  },
];

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "UTAMA",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "grid" },
      { label: "Manajemen Akun", href: "/manajemen-akun", icon: "users" },
    ],
  },
  {
    heading: "MONITORING",
    items: [
      { label: "Radar Kapal", href: "/radar-kapal", icon: "radar" },
      { label: "Live Maps", href: "/live-maps", icon: "pin" },
      { label: "SOS dan Insiden", href: "/sos-insiden", icon: "alert" },
    ],
  },
  {
    heading: "PELAYARAN",
    items: [
      { label: "Manajemen Pelayaran", href: "/manage-pelayaran", icon: "calendar" },
      { label: "Izin Berlayar", href: "/izin-berlayar", icon: "check" },
      { label: "Laporan Tangkapan", href: "/laporan-tangkapan", icon: "file" },
      { label: "Isi BBM", href: "/isi-bbm", icon: "drop" },
    ],
  },
  {
    heading: "DATA MASTER",
    items: [
      { label: "Data Kapal", href: "/data-kapal", icon: "ship" },
      { label: "Mercusuar Apung", href: "/mercusuar-apung", icon: "beacon" },
    ],
  },
  {
    heading: "KEUANGAN",
    items: [
      { label: "Modal Operasional", href: "/modal-operasional", icon: "wallet" },
      { label: "Laporan & Statistik", href: "/laporan-keuangan", icon: "chart" },
    ],
  },
  {
    heading: "SISTEM",
    items: [
      { label: "Pengaturan", href: "/pengaturan", icon: "gear" },
    ],
  },
];

function NavIcon({ name, active }: { name: IconKey; active: boolean }) {
  const cls = `w-[15px] h-[15px] shrink-0 ${
    active ? "text-[#1668E3]" : "text-[#64748B]"
  }`;

  switch (name) {
    case "grid":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "users":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9.5" cy="7.5" r="3.5" />
          <path d="M3 19.5c0-3.1 2.9-5.5 6.5-5.5 1.3 0 2.5.3 3.5.9" />
          <circle cx="17.5" cy="16" r="2.2" />
          <path d="M17.5 18.2V21.5M17.5 20h1.8" />
        </svg>
      );
    case "radar":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 12l5-5" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "pin":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="2.8" />
        </svg>
      );
    case "alert":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case "calendar":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="17" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
      );
    case "check":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "file":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h5" />
        </svg>
      );
    case "drop":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.7C12 2.7 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.3-6-11.3Z" />
        </svg>
      );
    case "ship":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 15.5h17l-2.2 4H5.7l-2.2-4Z" />
          <path d="M12 4.5v11" />
          <path d="M12 5.5l6.5 7.5H12" />
        </svg>
      );
    case "beacon":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="2.8" />
        </svg>
      );
    case "wallet":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 7.5v9" />
          <path d="M9.5 7.5h3a2.4 2.4 0 0 1 0 4.8h-3" />
          <path d="M8 10h6.2M8 14.6h5.4" />
        </svg>
      );
    case "chart":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case "gear":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="8.2" strokeDasharray="3.3 2.4" />
          <circle cx="12" cy="12" r="3.2" />
        </svg>
      );
  }
}

function formatCurrentIndonesianDateTime(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${datePart} · ${hours}.${minutes}`;
}

let cachedClockText = "";
const clockListeners = new Set<() => void>();
let clockTimer: ReturnType<typeof setInterval> | null = null;

function refreshClockText() {
  const next = formatCurrentIndonesianDateTime();
  if (next !== cachedClockText) {
    cachedClockText = next;
    clockListeners.forEach((listener) => listener());
  }
}

function subscribeClock(listener: () => void): () => void {
  clockListeners.add(listener);
  if (!clockTimer) {
    setTimeout(refreshClockText, 0);
    clockTimer = setInterval(refreshClockText, 10_000);
  }
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

function getClockSnapshot(): string {
  if (typeof window !== "undefined" && !cachedClockText) {
    cachedClockText = formatCurrentIndonesianDateTime();
  }
  return cachedClockText;
}

function getClockServerSnapshot(): string {
  return "";
}

const TAB_SESSION_KEY = "os_tab_active";

function subscribeTabSession() {
  return () => {};
}

function getTabSessionSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(TAB_SESSION_KEY) === "1";
  } catch {
    return true;
  }
}

function getTabSessionServerSnapshot(): boolean {
  return true;
}

function markTabSession() {
  try {
    window.sessionStorage.setItem(TAB_SESSION_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

function clearTabSession() {
  try {
    window.sessionStorage.removeItem(TAB_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function AdminShell({
  title,
  dateTimeText,
  headerBadge,
  activeHref,
  children,
}: AdminShellProps) {
  const routeKey = `${activeHref}-${title}`;
  const liveClockText = useSyncExternalStore(
    subscribeClock,
    getClockSnapshot,
    getClockServerSnapshot
  );
  const hasTabSession = useSyncExternalStore(
    subscribeTabSession,
    getTabSessionSnapshot,
    getTabSessionServerSnapshot
  );
  const displayedDateTime = liveClockText || (dateTimeText ? "\u00A0" : "");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifRead, setNotifRead] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const [rememberAllowed, setRememberAllowed] = useState(false);
  const [sessionCheckFailed, setSessionCheckFailed] = useState(false);
  const [adminProfile, setAdminProfile] = useState<{
    fullName: string;
    initials: string;
  }>({
    fullName: "Super Admin Pelabuhan",
    initials: "SA",
  });

  useEffect(() => {
    let active = true;
    const tabActiveAtMount = getTabSessionSnapshot();
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            authenticated?: boolean;
            rememberMe?: boolean;
            admin?: {
              fullName: string;
              initials: string;
              rememberMe?: boolean;
            } | null;
          } | null
        ) => {
          if (!active) return;
          if (!data?.authenticated || !data.admin) {
            clearTabSession();
            window.location.replace("/login");
            return;
          }
          const isRemembered = Boolean(data.rememberMe ?? data.admin.rememberMe);
          // Jika tab baru dibuka (sessionStorage kosong) dan sesi bukan "Ingat saya",
          // hapus sesi di server dan arahkan kembali ke halaman login.
          if (!tabActiveAtMount && !isRemembered) {
            clearTabSession();
            fetch("/api/auth/logout", { method: "POST" })
              .catch(() => {})
              .finally(() => {
                window.location.replace("/login");
              });
            return;
          }
          if (isRemembered) {
            markTabSession();
            setRememberAllowed(true);
          }
          setAdminProfile({
            fullName: data.admin.fullName,
            initials: data.admin.initials,
          });
        }
      )
      .catch(() => {
        if (active && !tabActiveAtMount) {
          setSessionCheckFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen && !notifOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setNotifOpen(false);
      }
    }
    function onMouseDown(e: MouseEvent) {
      if (
        notifOpen &&
        notifRef.current &&
        !notifRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [mobileMenuOpen, notifOpen]);

  async function handleLogout() {
    clearTabSession();
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout and still navigate to login
    }
    window.location.replace("/login");
  }

  if (!hasTabSession && !rememberAllowed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#F5F7FB] text-[#475569] px-6 text-center">
        <OceanicEmblem size={44} />
        <p className="text-[13px] font-medium">
          {sessionCheckFailed
            ? "Tidak dapat memverifikasi sesi. Silakan masuk kembali."
            : "Memeriksa sesi login..."}
        </p>
        {sessionCheckFailed && (
          <Link
            href="/login"
            className="h-[34px] px-4 rounded-[9px] bg-[#1668E3] hover:bg-[#1255BD] text-white text-[12px] font-semibold inline-flex items-center transition-colors"
          >
            Kembali ke Login
          </Link>
        )}
      </div>
    );
  }

  const sidebarContent = (
    <>
      <div>
        <div className="h-[52px] px-4 border-b border-[#E8EDF5] flex items-center justify-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <OceanicEmblem size={28} />
            <OceanicWordmark width={80} height={32} />
          </Link>
        </div>

        <nav aria-label="Menu Admin Pelabuhan" className="px-2.5 py-3.5 space-y-3.5">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              <p className="px-2.5 mb-1 text-[10px] font-bold tracking-[0.06em] uppercase text-[#94A3B8]">
                {group.heading}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = item.href === activeHref;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={`group relative flex items-center gap-2.5 h-[34px] px-2.5 rounded-[9px] text-[12px] transition-all duration-200 active:scale-[0.97] ${
                          isActive
                            ? "animate-nav-pill bg-[#EBF3FF] text-[#1668E3] font-semibold shadow-[0_1px_2px_rgba(22,104,227,0.08)]"
                            : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] hover:translate-x-1 font-medium"
                        }`}
                      >
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="animate-nav-indicator w-[3px] h-5 bg-[#1668E3] rounded-r-full absolute left-0"
                          />
                        )}
                        <span className="transition-transform duration-200 group-hover:scale-110 inline-flex">
                          <NavIcon name={item.icon} active={isActive} />
                        </span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-[#F1F5F9]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full h-[36px] rounded-[9px] border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#DC2626] text-[12px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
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
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Keluar</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] text-[#0F172A]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-[208px] shrink-0 bg-white border-r border-[#E8EDF5] flex-col justify-between sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 lg:hidden bg-slate-900/40 flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <aside className="animate-drawer-in w-[232px] bg-white h-full border-r border-[#E8EDF5] flex flex-col justify-between overflow-y-auto shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="relative h-[52px] bg-white border-b border-[#E8EDF5] px-5 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          {/* Top Route Transition Progress Accent Bar */}
          <span
            key={`bar-${routeKey}`}
            aria-hidden="true"
            className="animate-route-bar pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#1668E3] via-[#38BDF8] to-[#1668E3]"
          />
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden w-8 h-8 rounded-lg border border-[#E2E8F0] inline-flex items-center justify-center text-[#475569]"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <h1 className="text-[15px] font-bold text-[#0F172A] truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            {headerBadge ? (
              <span className="hidden sm:inline-flex items-center h-[30px] px-3 rounded-[8px] bg-[#EAF2FF] text-[#1463FF] text-[11px] font-bold tracking-[0.04em] uppercase">
                {headerBadge}
              </span>
            ) : (
              <span className="hidden sm:inline text-[12px] text-[#64748B] tabular-nums">
                {displayedDateTime}
              </span>
            )}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-label="Notifikasi"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] flex items-center justify-center relative text-[#475569] transition-colors cursor-pointer"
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
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {!notifRead && (
                  <span className="w-2 h-2 rounded-full bg-[#EF4444] absolute top-1.5 right-1.5 ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="animate-modal-in absolute right-0 mt-2 w-[332px] max-w-[calc(100vw-24px)] rounded-[14px] bg-white border border-[#E5EAF2] shadow-[0_14px_34px_rgba(15,23,42,0.14)] overflow-hidden z-40">
                  <div className="px-3.5 py-2.5 border-b border-[#F1F5F9] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] font-bold text-[#0F172A]">
                        Notifikasi Operasional
                      </span>
                      {!notifRead && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] text-[10px] font-bold">
                          {HEADER_NOTIFICATIONS.length}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifRead(true)}
                      className="text-[11px] font-semibold text-[#1668E3] hover:underline cursor-pointer"
                    >
                      Tandai dibaca
                    </button>
                  </div>

                  <div className="divide-y divide-[#F1F5F9] max-h-[300px] overflow-y-auto">
                    {HEADER_NOTIFICATIONS.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => {
                          setNotifRead(true);
                          setNotifOpen(false);
                        }}
                        className="flex items-start gap-2.5 px-3.5 py-2.5 hover:bg-[#F8FAFC] transition-colors"
                      >
                        <span
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            item.tone === "red"
                              ? "bg-[#DC2626]"
                              : item.tone === "amber"
                                ? "bg-[#F59E0B]"
                                : "bg-[#1668E3]"
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[12px] font-bold text-[#0F172A] truncate">
                              {item.title}
                            </p>
                            <span className="text-[10px] text-[#94A3B8] shrink-0">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
                            {item.detail}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="px-3.5 py-2 border-t border-[#F1F5F9] bg-[#FAFBFD] flex items-center justify-between text-[11px] font-semibold">
                    <Link
                      href="/sos-insiden"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#1668E3] hover:underline"
                    >
                      Buka Pusat Insiden
                    </Link>
                    <Link
                      href="/pengaturan?tab=notifikasi"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#475569] hover:text-[#0F172A]"
                    >
                      Pengaturan Notifikasi
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <Link
              href="/pengaturan?tab=akses"
              title={`${adminProfile.fullName} · Kelola Akses & Operator`}
              className="w-8 h-8 rounded-full bg-[#1668E3] hover:bg-[#1254B8] text-white text-[11px] font-bold flex items-center justify-center select-none transition-colors"
            >
              {adminProfile.initials}
            </Link>
          </div>
        </header>

        <main
          key={`main-${routeKey}`}
          className="page-stagger animate-page-enter flex-1 px-5 sm:px-6 py-4 sm:py-5 w-full"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
