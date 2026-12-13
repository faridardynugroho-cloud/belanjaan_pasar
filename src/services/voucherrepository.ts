import { ambilJson, kirimJson } from "@/services/api";
import { Voucher, VoucherMilik } from "@/types/voucher";
import { formatRibuan } from "@/utils/angka";

/**
 * Katalog "Tukar Poin" dan voucher milik pengguna, semuanya dari server.
 * Pengecekan poin cukup, kuota, dan masa berlaku dilakukan backend saat menukar.
 */
export interface VoucherRepository {
  ambilKatalog(): Promise<Voucher[]>;
  ambilMilik(): Promise<VoucherMilik[]>;
  tukar(voucherId: string): Promise<{ milik: VoucherMilik; totalPoin: number }>;
}

// Bentuk data dari backend (VoucherResource dan UserVoucherResource)
type VoucherApi = {
  voucher_id: number;
  name: string;
  description: string | null;
  applies_to: "subtotal" | "delivery_fee";
  min_purchase: number;
  points_cost: number | null;
  valid_until: string; // "YYYY-MM-DD" (WIB)
  quota_left: number | null;
  limit_reached?: boolean;
};

type VoucherMilikApi = {
  user_voucher_id: number;
  voucher_id: number;
  redeemed_at: string;
  used_at: string | null;
  voucher: VoucherApi;
};

function voucherDariApi(v: VoucherApi): Voucher {
  return {
    id: String(v.voucher_id),
    jenis: v.applies_to === "delivery_fee" ? "ongkir" : "potongan",
    judul: v.name,
    deskripsi: v.description ?? "",
    biaya: v.points_cost ?? 0,
    berlakuSampai: v.valid_until,
    kuota: v.quota_left,
    batasTercapai: v.limit_reached ?? false,
    judulKupon: v.name,
    syaratKupon: `Min. Belanja Rp ${formatRibuan(v.min_purchase)}`,
  };
}

function milikDariApi(m: VoucherMilikApi): VoucherMilik {
  return {
    uid: String(m.user_voucher_id),
    voucherId: String(m.voucher_id),
    ditukarPada: m.redeemed_at,
    dipakaiPada: m.used_at ?? undefined,
    voucher: voucherDariApi(m.voucher),
  };
}

const voucherApi: VoucherRepository = {
  async ambilKatalog() {
    const res = await ambilJson<{ data: VoucherApi[] }>(
      "/api/customer/vouchers",
    );
    return res.data.map(voucherDariApi);
  },

  async ambilMilik() {
    const res = await ambilJson<{ data: VoucherMilikApi[] }>(
      "/api/customer/vouchers/mine",
    );
    return res.data.map(milikDariApi);
  },

  async tukar(voucherId) {
    const res = await kirimJson<{
      data: VoucherMilikApi;
      total_points: number;
    }>(`/api/customer/vouchers/${voucherId}/redeem`);
    return { milik: milikDariApi(res.data), totalPoin: res.total_points };
  },
};

export const voucherRepository: VoucherRepository = voucherApi;
