export async function fetchModule<T>(
  moduleKey: string
): Promise<T | null> {
  try {
    const res = await fetch(`/api/modules/${encodeURIComponent(moduleKey)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function postModule(
  moduleKey: string,
  payload: Record<string, unknown>
): void {
  fetch(`/api/modules/${encodeURIComponent(moduleKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Non-fatal optimistic sync
  });
}

export function deleteModuleItem(moduleKey: string, id: string): void {
  fetch(
    `/api/modules/${encodeURIComponent(moduleKey)}?id=${encodeURIComponent(id)}`,
    { method: "DELETE" }
  ).catch(() => {
    // Non-fatal optimistic sync
  });
}
