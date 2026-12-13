import { ambilJson, kirimJson } from "@/services/api";
import { StatusHari, StatusPoin } from "@/types/poin";

/**
 * Poin disimpan dan dihitung di server (per akun). Aturan klaim, siklus 7 hari,
 * dan hari yang terlewat semuanya diputuskan backend.
 */
export interface PoinRepository {
  ambil(): Promise<StatusPoin>;
  klaim(): Promise<StatusPoin>;
}

// Bentuk data dari backend (PoinService::status)
type PoinApi = {
  total_points: number;
  today_day: number;
  tomorrow_day: number;
  phase: "bisa" | "sudah";
  claimed_days: number;
  last_claim_date: string | null;
  days: {
    day: number;
    points: number;
    note: string | null;
    bonus: boolean;
    date: string;
    status: StatusHari;
  }[];
};

function dariApi(p: PoinApi): StatusPoin {
  return {
    total: p.total_points,
    hariIni: p.today_day,
    hariBesok: p.tomorrow_day,
    fase: p.phase,
    hariTerklaim: p.claimed_days,
    tanggalKlaimTerakhir: p.last_claim_date,
    hari: p.days.map((h) => ({
      hari: h.day,
      poin: h.points,
      keterangan: h.note ?? undefined,
      bonus: h.bonus,
      tanggal: h.date,
      status: h.status,
    })),
  };
}

const poinApi: PoinRepository = {
  async ambil() {
    const res = await ambilJson<{ data: PoinApi }>("/api/customer/points");
    return dariApi(res.data);
  },

  async klaim() {
    const res = await kirimJson<{ data: PoinApi }>("/api/customer/points/claim");
    return dariApi(res.data);
  },
};

export const poinRepository: PoinRepository = poinApi;