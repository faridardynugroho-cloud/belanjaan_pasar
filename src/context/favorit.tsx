import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useKatalog } from "@/context/katalog";
import { useSesi } from "@/context/sesi";
import { favoritRepository } from "@/services/favoritrepository";
import { katalogStore } from "@/services/katalogstore";
import { cariProduk } from "@/utils/produk";
import { colors, radius, spacing } from "@/theme";

type FavoritContextValue = {
  ids: string[]; // id produk di katalog (market_product_id) yang difavoritkan
  jumlah: number;
  memuat: boolean;
  isFavorit: (produkId: string) => boolean;
  toggle: (produkId: string) => Promise<void>;
  hapus: (produkId: string) => Promise<void>;
};

const FavoritContext = createContext<FavoritContextValue | null>(null);

export function FavoritProvider({ children }: { children: ReactNode }) {
  const { masuk, memuat: sesiMemuat } = useSesi();
  const { semua } = useKatalog(); // dipakai sebagai pemicu render ulang saat katalog berubah
  const [idProduk, setIdProduk] = useState<number[]>([]); // product_id dari server, terbaru dulu
  const [memuat, setMemuat] = useState(true);
  const [pesanToast, setPesanToast] = useState<string | null>(null);

  useEffect(() => {
    if (!pesanToast) return;
    const timer = setTimeout(() => setPesanToast(null), 2400);
    return () => clearTimeout(timer);
  }, [pesanToast]);

  // Favorit milik akun: dimuat saat sesi aktif, dikosongkan saat keluar
  useEffect(() => {
    if (sesiMemuat) return;
    if (!masuk) {
      setIdProduk([]);
      setMemuat(false);
      return;
    }
    let aktif = true;
    setMemuat(true);
    favoritRepository
      .ambilSemua()
      .then((data) => {
        if (aktif) setIdProduk(data);
      })
      .catch(() => {})
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [sesiMemuat, masuk]);

  // product_id -> id produk di katalog (hanya produk yang sedang dimuat app)
  const petaId = useMemo(
    () =>
      new Map(
        katalogStore
          .semua()
          .flatMap((p) =>
            p.idProduk !== undefined ? [[p.idProduk, p.id] as const] : [],
          ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [semua],
  );

  const ids = useMemo(
    () =>
      idProduk.flatMap((x) => (petaId.has(x) ? [petaId.get(x) as string] : [])),
    [idProduk, petaId],
  );

  const idProdukDari = (produkId: string) =>
    katalogStore.ambil(produkId)?.idProduk;

  const isFavorit = (produkId: string) => {
    const x = idProdukDari(produkId);
    return x !== undefined && idProduk.includes(x);
  };

  // Optimistis: tampilan berubah dulu, dikembalikan bila server menolak
  const ubah = async (produkId: string, jadiFavorit: boolean) => {
    const x = idProdukDari(produkId);
    if (x === undefined)
      throw new Error("Produk belum dikenali, coba muat ulang.");

    const sebelumnya = idProduk;
    setIdProduk(
      jadiFavorit
        ? [x, ...idProduk.filter((i) => i !== x)]
        : idProduk.filter((i) => i !== x),
    );
    try {
      if (jadiFavorit) await favoritRepository.tambah(x);
      else await favoritRepository.hapus(x);
    } catch (error) {
      setIdProduk(sebelumnya);
      throw error;
    }
  };

  const toggle = async (produkId: string) => {
    const jadiFavorit = !isFavorit(produkId);
    await ubah(produkId, jadiFavorit);

    const namaProduk = cariProduk(produkId)?.nama ?? "produk ini";
    setPesanToast(
      jadiFavorit
        ? `Anda memasukkan ${namaProduk} ke favorit`
        : `${namaProduk} dihapus dari favorit`,
    );
  };

  const hapus = (produkId: string) => ubah(produkId, false);

  return (
    <FavoritContext.Provider
      value={{ ids, jumlah: ids.length, memuat, isFavorit, toggle, hapus }}
    >
      <View style={styles.root}>
        {children}
        {pesanToast ? (
          <View pointerEvents="none" style={styles.toastWrap}>
            <View style={styles.toast}>
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={colors.primary}
              />
              <Text style={styles.toastText}>{pesanToast}</Text>
            </View>
          </View>
        ) : null}
      </View>
    </FavoritContext.Provider>
  );
}

export function useFavorit() {
  const ctx = useContext(FavoritContext);
  if (!ctx)
    throw new Error("useFavorit harus dipakai di dalam FavoritProvider");
  return ctx;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastWrap: {
    position: "absolute",
    top: 100,
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
    alignItems: "center",
  },
  toast: {
    width: "100%",
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 6,
  },
  toastText: {
    flex: 1,
    color: colors.dark,
    fontSize: 13,
    fontWeight: "600",
  },
});
