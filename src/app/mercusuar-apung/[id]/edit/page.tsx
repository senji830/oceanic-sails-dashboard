"use client";

import React, { Suspense, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { BuoyForm } from "@/components/buoy-form";
import {
  findBuoyById,
  getBuoysServerSnapshot,
  getBuoysSnapshot,
  subscribeBuoys,
} from "@/components/buoy-data";

function EditMercusuarContent() {
  const params = useParams<{ id: string }>();
  const buoys = useSyncExternalStore(
    subscribeBuoys,
    getBuoysSnapshot,
    getBuoysServerSnapshot
  );
  const buoy = findBuoyById(params?.id ?? "MA-02", buoys);
  return <BuoyForm mode="edit" initialBuoy={buoy} />;
}

export default function EditMercusuarPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Mercusuar Apung"
          activeHref="/mercusuar-apung"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat formulir edit mercusuar...
          </div>
        </AdminShell>
      }
    >
      <EditMercusuarContent />
    </Suspense>
  );
}
