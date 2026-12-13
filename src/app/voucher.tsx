import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import FilterStatus from "@/components/voucher/filterstatus";
import HeroVoucher from "@/components/voucher/herovoucher";
import KartuVoucher from "@/components/voucher/kartuvoucher";
import KuponSaya from "@/components/voucher/kuponsaya";
import SyaratKetentuan from "@/components/voucher/syaratketentuan";
import TabVoucher, { IdTabVoucher } from "@/components/voucher/tabvoucher";
import { usePoin } from "@/context/poin";
import { useVoucher } from "@/context/voucher";
import { TEKS } from "@/data/teks";
import { TINGKAT_MEMBER } from "@/data/voucher";
import { useSekarang } from "@/hooks/usesekarang";
import { colors, spacing } from "@/theme";
import { StatusMilik, Voucher, VoucherMilik } from "@/types/voucher";
import { formatRibuan } from "@/utils/angka";
import { statusMilik, sudahKedaluwarsa } from "@/utils/voucher";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { popup } from "@/components/ui/popup";
import { FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ItemMilik = { milik: VoucherMilik; voucher: Voucher; status: StatusMilik };

const T = TEKS.voucher;

export default function VoucherScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { total, memuat: memuatPoin } = usePoin();
  const {
    milik,
    katalog: semuaKatalog,
    memuat: memuatVoucher,
    tukar,
    muatUlang,
  } = useVoucher();
  const [tab, setTab] = useState<IdTabVoucher>("tukar");
  const [filter, setFilter] = useState<StatusMilik>("aktif");
  const [menukarId, setMenukarId] = useState<string | null>(null);
  // Waktu yang diperbarui berkala (bukan Date.now() saat render), agar status kedaluwarsa ikut berubah
  const sekarang = useSekarang(30_000);
  // Ambil data terbaru setiap layar dibuka (admin bisa menambah voucher kapan saja)
  useEffect(() => {
    void muatUlang().catch(() => {});
  }, [muatUlang]);

  // Voucher milik pengguna + statusnya (dapat digunakan / terpakai / kedaluwarsa)
  const itemMilik = useMemo<ItemMilik[]>(
    () =>
      milik.map((m) => ({
        milik: m,
        voucher: m.voucher,
        status: statusMilik(m, m.voucher, sekarang),
      })),
    [milik, sekarang],
  );

  const jumlah = useMemo(() => {
    const hitung: Record<StatusMilik, number> = {
      aktif: 0,
      terpakai: 0,
      kedaluwarsa: 0,
    };
    itemMilik.forEach((i) => (hitung[i.status] += 1));
    return hitung;
  }, [itemMilik]);

  const katalog = useMemo(
    () => semuaKatalog.filter((v) => !sudahKedaluwarsa(v, sekarang)),
    [semuaKatalog, sekarang],
  );

  const dataMilik = useMemo(
    () => itemMilik.filter((i) => i.status === filter),
    [itemMilik, filter],
  );

  const proses = async (v: Voucher) => {
    setMenukarId(v.id);
    try {
      const hasil = await tukar(v.id);
      if (hasil === "berhasil") {
        popup.alert(T.berhasil.judul, T.berhasil.pesan(v.judul), [
          { text: T.berhasil.nanti, style: "cancel" },
          {
            text: T.berhasil.lihat,
            onPress: () => {
              setFilter("aktif");
              setTab("saya");
            },
          },
        ]);
      } else if (hasil === "poinKurang") {
        const g = T.gagal.poinKurang(formatRibuan(v.biaya - total));
        popup.alert(g.judul, g.pesan);
      } else if (hasil === "kedaluwarsa") {
        popup.alert(T.gagal.kedaluwarsa.judul, T.gagal.kedaluwarsa.pesan);
      } else if (hasil === "habis") {
        popup.alert(T.gagal.habis.judul, T.gagal.habis.pesan);
      } else if (hasil === "batas") {
        popup.alert(T.gagal.batas.judul, T.gagal.batas.pesan);
      } else {
        popup.alert(T.gagal.umum.judul, T.gagal.umum.pesan);
      }
    } catch {
      popup.alert(T.gagal.umum.judul, T.gagal.umum.pesan);
    } finally {
      setMenukarId(null);
    }
  };

  const konfirmasi = (v: Voucher) => {
    if (total < v.biaya) {
      const g = T.gagal.poinKurang(formatRibuan(v.biaya - total));
      popup.alert(g.judul, g.pesan);
      return;
    }
    popup.alert(
      T.konfirmasi.judul,
      T.konfirmasi.pesan(v.judul, formatRibuan(v.biaya)),
      [
        { text: T.konfirmasi.batal, style: "cancel" },
        { text: T.konfirmasi.ya, onPress: () => void proses(v) },
      ],
    );
  };

  // TODO: ganti ke penerapan voucher di checkout setelah fitur pesanan ada
  const pakai = () =>
    popup.alert(T.milik.caraPakai.judul, T.milik.caraPakai.pesan, [
      { text: T.milik.caraPakai.tutup, style: "cancel" },
      { text: T.milik.caraPakai.belanja, onPress: () => router.navigate("/") },
    ]);

  const segera = () =>
    popup.alert(TEKS.poin.segera.judul, TEKS.poin.segera.pesan);

  const kepala = (
    <View style={styles.kepala}>
      <HeroVoucher
        total={total}
        tingkat={TINGKAT_MEMBER}
        onPressRiwayat={segera}
        onPressKlaim={() => router.navigate("/poin")}
      />
      <TabVoucher aktif={tab} jumlahMilik={jumlah.aktif} onChange={setTab} />
      {tab === "saya" ? (
        <FilterStatus aktif={filter} jumlah={jumlah} onChange={setFilter} />
      ) : null}
    </View>
  );

  const isiStyle = [styles.isi, { paddingBottom: spacing.xl + insets.bottom }];

  const pemisah = () => <View style={{ height: spacing.md }} />;

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={T.judul} />

      {memuatPoin || memuatVoucher ? (
        <ScreenState loading />
      ) : tab === "tukar" ? (
        <FlatList
          data={katalog}
          keyExtractor={(v) => v.id}
          renderItem={({ item }) => (
            <KartuVoucher
              voucher={item}
              menukar={menukarId === item.id}
              onTukar={() => konfirmasi(item)}
            />
          )}
          ListHeaderComponent={kepala}
          ListEmptyComponent={<ScreenState message={T.kosongKatalog} />}
          ItemSeparatorComponent={pemisah}
          contentContainerStyle={isiStyle}
        />
      ) : (
        <FlatList
          data={dataMilik}
          keyExtractor={(i) => i.milik.uid}
          renderItem={({ item }) => (
            <KuponSaya
              voucher={item.voucher}
              milik={item.milik}
              sekarang={sekarang}
              onPakai={pakai}
            />
          )}
          ListHeaderComponent={kepala}
          ListEmptyComponent={
            <ScreenState
              message={
                milik.length === 0 ? T.milik.kosong : T.milik.kosongFilter
              }
            />
          }
          ListFooterComponent={<SyaratKetentuan />}
          ItemSeparatorComponent={pemisah}
          contentContainerStyle={isiStyle}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  isi: { padding: spacing.lg, paddingBottom: spacing.xl },
  kepala: { gap: spacing.md, marginBottom: spacing.md },
});
