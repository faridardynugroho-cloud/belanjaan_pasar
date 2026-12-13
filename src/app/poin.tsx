import KartuPoin from "@/components/poin/kartupoin";
import KlaimHarian from "@/components/poin/klaimharian";
import HeaderHijau from "@/components/ui/headerhijau";
import ScreenState from "@/components/ui/screenstate";
import { usePoin } from "@/context/poin";
import { HARI_SIKLUS } from "@/data/poin";
import { TEKS } from "@/data/teks";
import { useSekarang } from "@/hooks/usesekarang";
import { colors, spacing } from "@/theme";
import { menitWIB, tanggalWIB } from "@/utils/waktu";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { popup } from "@/components/ui/popup";

export default function PoinScreen() {
  const router = useRouter();
  const { status, total, memuat, klaim, muatUlang } = usePoin();
  const sekarang = useSekarang();
  const [mengklaim, setMengklaim] = useState(false);

  // Ambil data terbaru saat layar dibuka, dan lagi saat ganti hari (tengah malam WIB)
  const hariWIB = tanggalWIB(sekarang);
  useEffect(() => {
    void muatUlang().catch(() => {});
  }, [hariWIB, muatUlang]);

  // Menit sampai klaim berikutnya terbuka (tengah malam WIB); hanya saat hari ini sudah diklaim
  const menitBerikutnya =
    status.fase === "sudah" ? Math.max(0, 24 * 60 - menitWIB(sekarang)) : null;

  const segera = () =>
    popup.alert(TEKS.poin.segera.judul, TEKS.poin.segera.pesan);

  const onKlaim = async () => {
    if (mengklaim) return;
    setMengklaim(true);
    try {
      const hasil = await klaim();
      if (!hasil) return;
      const selesai = hasil.hari === HARI_SIKLUS;
      popup.alert(
        TEKS.poin.klaim.berhasil.judul,
        selesai
          ? `${TEKS.poin.klaim.berhasil.pesan(hasil.poin)}\n${TEKS.poin.klaim.berhasil.siklusSelesai}`
          : TEKS.poin.klaim.berhasil.pesan(hasil.poin),
      );
    } catch {
      popup.alert(TEKS.poin.klaim.gagal.judul, TEKS.poin.klaim.gagal.pesan);
    } finally {
      setMengklaim(false);
    }
  };

  return (
    <View style={styles.screen}>
      <HeaderHijau judul={TEKS.poin.judul} />

      {memuat ? (
        <ScreenState loading />
      ) : (
        <ScrollView contentContainerStyle={styles.isi}>
          <KartuPoin
            total={total}
            onPressTukar={() => router.navigate("/voucher")}
            onPressRiwayat={segera}
          />
          <KlaimHarian
            status={status}
            menitBerikutnya={menitBerikutnya}
            mengklaim={mengklaim}
            onKlaim={onKlaim}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  isi: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xl },
});