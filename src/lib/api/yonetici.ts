import { istek } from "./client";
import type { RandevuIstegi, TalepDurumu, YoneticiPanel, YoneticiTalebi, YoneticiUsta } from "./tipler";

const govde = (b?: unknown) => ({ method: "POST", body: JSON.stringify(b ?? {}) });

// Operasyon ekibinin (Admin rolü) uçları.
export const yoneticiPaneli = () => istek<YoneticiPanel>("/api/overview/admin");

export const yoneticiTalepleri = (suzgec: { durum?: TalepDurumu | null; atanmamis?: boolean } = {}) => {
  const q = new URLSearchParams();
  if (suzgec.durum) q.set("status", suzgec.durum);
  if (suzgec.atanmamis) q.set("unassigned", "true");
  const s = q.toString();
  return istek<YoneticiTalebi[]>(`/api/admin/requests${s ? `?${s}` : ""}`);
};

export const ustalariGetir = () => istek<YoneticiUsta[]>("/api/admin/technicians");

export const ustaAta = (talepId: string, ustaId: string) =>
  istek<unknown>(`/api/admin/requests/${talepId}/assign`, govde({ technicianId: ustaId }));

export const randevuIstekleri = () => istek<RandevuIstegi[]>("/api/admin/appointment-changes");

export const randevuKarari = (id: string, karar: "approve" | "reject", not?: string | null) =>
  istek<unknown>(`/api/admin/appointment-changes/${id}/${karar}`, govde({ note: not ?? null }));
