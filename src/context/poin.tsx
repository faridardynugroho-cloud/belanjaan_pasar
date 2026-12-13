import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSesi } from "@/context/sesi";
import { STATUS_POIN_KOSONG } from "@/data/poin";
import { ApiError } from "@/services/api";
import { poinRepository as repo } from "@/services/poinrepository";
import { StatusPoin } from "@/types/poin";

export type HasilKlaim = { poin: number; hari: number };

type PoinContextValue = {
  status: StatusPoin;
  total: number;
  memuat: boolean;
  // null = klaim ditolak karena hari ini sudah diklaim. Melempar error kalau gagal terhubung.
  klaim: () => Promise<HasilKlaim | null>;
  // Ambil ulang dari server (mis. saat layar poin dibuka atau ganti hari)
  muatUlang: () => Promise<void>;
  // Dipakai setelah menukar voucher: server mengirim saldo terbaru
  setTotal: (total: number) => void;
};

const PoinContext = createContext<PoinContextValue | null>(null);

export function PoinProvider({ children }: { children: ReactNode }) {
  const { masuk, memuat: sesiMemuat } = useSesi();
  const [status, setStatus] = useState<StatusPoin>(STATUS_POIN_KOSONG);
  const [memuat, setMemuat] = useState(true);

  const muatUlang = useCallback(async () => {
    setStatus(await repo.ambil());
  }, []);

  // Poin milik akun: dimuat saat sesi aktif, dikosongkan saat keluar
  useEffect(() => {
    if (sesiMemuat) return;
    if (!masuk) {
      setStatus(STATUS_POIN_KOSONG);
      setMemuat(false);
      return;
    }
    let aktif = true;
    setMemuat(true);
    muatUlang()
      .catch(() => {})
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [sesiMemuat, masuk, muatUlang]);

  const klaim = async (): Promise<HasilKlaim | null> => {
    try {
      const baru = await repo.klaim();
      setStatus(baru);
      const hadiah = baru.hari.find((h) => h.hari === baru.hariIni);
      return { poin: hadiah?.poin ?? 0, hari: baru.hariIni };
    } catch (error) {
      if (error instanceof ApiError && error.kode === "ALREADY_CLAIMED") {
        await muatUlang().catch(() => {});
        return null;
      }
      throw error;
    }
  };

  const setTotal = (total: number) => setStatus((s) => ({ ...s, total }));

  return (
    <PoinContext.Provider
      value={{ status, total: status.total, memuat, klaim, muatUlang, setTotal }}
    >
      {children}
    </PoinContext.Provider>
  );
}

export function usePoin() {
  const ctx = useContext(PoinContext);
  if (!ctx) throw new Error("usePoin harus dipakai di dalam PoinProvider");
  return ctx;
}