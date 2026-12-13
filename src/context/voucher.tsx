import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePoin } from "@/context/poin";
import { useSesi } from "@/context/sesi";
import { ApiError } from "@/services/api";
import { voucherRepository as repo } from "@/services/voucherrepository";
import { HasilTukar, Voucher, VoucherMilik } from "@/types/voucher";

type VoucherContextValue = {
  katalog: Voucher[]; // voucher yang bisa ditukar dengan poin
  milik: VoucherMilik[]; // terbaru di atas
  memuat: boolean;
  // Menukar poin dengan voucher. Melempar error kalau gagal terhubung.
  tukar: (voucherId: string) => Promise<HasilTukar>;
  muatUlang: () => Promise<void>;
};

const VoucherContext = createContext<VoucherContextValue | null>(null);

export function VoucherProvider({ children }: { children: ReactNode }) {
  const poin = usePoin();
  const { masuk, memuat: sesiMemuat } = useSesi();
  const [katalog, setKatalog] = useState<Voucher[]>([]);
  const [milik, setMilik] = useState<VoucherMilik[]>([]);
  const [memuat, setMemuat] = useState(true);

  const muatKatalog = useCallback(async () => {
    setKatalog(await repo.ambilKatalog());
  }, []);

  // Voucher milik akun: dimuat saat sesi aktif, dikosongkan saat keluar
  useEffect(() => {
    if (sesiMemuat) return;
    if (!masuk) {
      setKatalog([]);
      setMilik([]);
      setMemuat(false);
      return;
    }
    let aktif = true;
    setMemuat(true);
    Promise.all([repo.ambilKatalog(), repo.ambilMilik()])
      .then(([k, m]) => {
        if (!aktif) return;
        setKatalog(k);
        setMilik(m);
      })
      .catch(() => {})
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [sesiMemuat, masuk]);

  const muatUlang = useCallback(async () => {
    const [k, m] = await Promise.all([repo.ambilKatalog(), repo.ambilMilik()]);
    setKatalog(k);
    setMilik(m);
  }, []);

  const tukar = async (voucherId: string): Promise<HasilTukar> => {
    try {
      const hasil = await repo.tukar(voucherId);
      poin.setTotal(hasil.totalPoin);
      setMilik((lama) => [hasil.milik, ...lama]);
      void muatKatalog().catch(() => {}); // sisa kuota berubah
      return "berhasil";
    } catch (error) {
      if (error instanceof ApiError) {
        switch (error.kode) {
          case "POINTS_INSUFFICIENT":
            void poin.muatUlang().catch(() => {});
            return "poinKurang";
          case "VOUCHER_EXPIRED":
            return "kedaluwarsa";
          case "VOUCHER_SOLD_OUT":
            void muatKatalog().catch(() => {});
            return "habis";
          case "VOUCHER_LIMIT_REACHED":
            void muatKatalog().catch(() => {});
            return "batas";
          case "VOUCHER_NOT_FOUND":
            return "tidakAda";
        }
      }
      throw error;
    }
  };

  return (
    <VoucherContext.Provider
      value={{ katalog, milik, memuat, tukar, muatUlang }}
    >
      {children}
    </VoucherContext.Provider>
  );
}

export function useVoucher() {
  const ctx = useContext(VoucherContext);
  if (!ctx)
    throw new Error("useVoucher harus dipakai di dalam VoucherProvider");
  return ctx;
}
