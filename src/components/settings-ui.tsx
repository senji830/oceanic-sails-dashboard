"use client";

import React from "react";
import Link from "next/link";

export function SettingsToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`w-[42px] h-[24px] rounded-full p-[3px] transition-colors flex items-center shrink-0 cursor-pointer ${
        checked
          ? "bg-[#1463FF] justify-end"
          : "bg-[#CBD5E1] hover:bg-[#B8C4D4] justify-start"
      }`}
    >
      <span className="w-[18px] h-[18px] rounded-full bg-white shadow-xs transition-transform" />
    </button>
  );
}

export function SettingsSubpageBar({
  active,
}: {
  active: "satelit" | "cuaca" | "perangkat";
}) {
  const items: {
    key: "satelit" | "cuaca" | "perangkat";
    label: string;
    href: string;
  }[] = [
    { key: "satelit", label: "Satelit ID-OS-01", href: "/pengaturan/satelit" },
    { key: "cuaca", label: "API Cuaca BMKG", href: "/pengaturan/cuaca" },
    {
      key: "perangkat",
      label: "Mercusuar & AI Scanner",
      href: "/pengaturan/perangkat",
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/pengaturan?tab=notifikasi"
        className="h-[36px] px-3.5 rounded-[9px] bg-white border border-[#DCE4F0] hover:bg-[#F8FAFC] text-[#1D4ED8] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors"
      >
        <svg
          className="w-3.5 h-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span>Kembali ke Notifikasi &amp; Integrasi</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => {
          const isActive = item.key === active;
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`h-[34px] px-3.5 rounded-[9px] text-[12px] font-semibold inline-flex items-center transition-all ${
                isActive
                  ? "bg-[#1463FF] text-white shadow-[0_2px_8px_rgba(20,99,255,0.24)]"
                  : "bg-white border border-[#DCE4F0] text-[#334155] hover:bg-[#F8FAFC]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function SettingsToast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 animate-slide-in-right rounded-[10px] bg-[#0F172A] text-white px-4 py-2.5 text-[12.5px] font-medium shadow-xl border border-white/10 flex items-center gap-2.5"
    >
      <span className="w-2 h-2 rounded-full bg-[#38BDF8] shrink-0" />
      <span>{message}</span>
    </div>
  );
}
