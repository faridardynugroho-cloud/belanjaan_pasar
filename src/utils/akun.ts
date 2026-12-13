import { VoucherMilik } from "@/types/voucher";
import { statusMilik } from "@/utils/voucher";

// Jumlah voucher milik pengguna yang masih aktif (belum dipakai, belum kedaluwarsa)
export function hitungVoucherAktif(milik: readonly VoucherMilik[], sekarang: number = Date.now()): number {
  return milik.filter((m) => statusMilik(m, m.voucher, sekarang) === "aktif").length;
}