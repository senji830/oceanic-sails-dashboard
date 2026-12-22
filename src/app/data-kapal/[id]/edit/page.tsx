"use client";

import React, { Suspense, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { VesselForm } from "@/components/vessel-form";
import {
  findVesselById,
  getVesselsServerSnapshot,
  getVesselsSnapshot,
  subscribeVessels,
} from "@/components/vessel-data";

function EditKapalContent() {
  const params = useParams<{ id: string }>();
  const vessels = useSyncExternalStore(
    subscribeVessels,
    getVesselsSnapshot,
    getVesselsServerSnapshot
  );
  const vessel = findVesselById(params?.id ?? "GT-15-0298", vessels);
  return <VesselForm mode="edit" initialVessel={vessel} />;
}

export default function EditKapalPage() {
  return (
    <Suspense
      fallback={
        <AdminShell
          title="Data Kapal"
          activeHref="/data-kapal"
          dateTimeText="Jumat, 11 Desember 2026 · 14.25"
        >
          <div className="rounded-[14px] bg-white border border-[#E5EAF2] p-6 text-[12.5px] text-[#64748B]">
            Memuat formulir edit kapal...
          </div>
        </AdminShell>
      }
    >
      <EditKapalContent />
    </Suspense>
  );
}
