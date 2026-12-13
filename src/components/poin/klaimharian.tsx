import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "@/theme";
import { TEKS } from "@/data/teks";
import { StatusPoin } from "@/types/poin";
import Button from "@/components/ui/button";
import HariKlaim from "@/components/poin/hariklaim";

type Props = {
  status: StatusPoin;
  menitBerikutnya: number | null; // terisi hanya saat hari ini sudah diklaim
  mengklaim: boolean;
  onKlaim: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");
const durasi = (menit: number) => `${pad(Math.floor(menit / 60))} jam ${pad(menit % 60)} mnt`;

const T = TEKS.poin.klaim;

export default function KlaimHarian({ status, menitBerikutnya, mengklaim, onKlaim }: Props) {
  const bisa = status.fase === "bisa";

  return (
    <View style={styles.card}>
      <Text style={styles.judul}>{T.judul}</Text>
      <Text style={styles.deskripsi}>{T.deskripsi}</Text>

      <View style={styles.grid}>
        {status.hari.map((h) => (
          <HariKlaim key={h.hari} item={h} status={h.status} />
        ))}
      </View>

      <Button
        label={bisa ? T.tombol.bisa : T.tombol.sudah}
        onPress={onKlaim}
        disabled={!bisa}
        loading={mengklaim}
        style={styles.tombol}
      />

      {menitBerikutnya !== null ? (
        <View style={styles.hitung}>
          <Ionicons name="hourglass" size={14} color={colors.dangerDark} />
          <Text style={styles.hitungLabel}>
            {T.hitungMundur.berikutnya}{" "}
            <Text style={styles.hitungNilai}>{durasi(menitBerikutnya)}</Text>
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    elevation: 1,
    shadowColor: colors.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  judul: { fontSize: 20, fontWeight: "800", color: colors.text },
  deskripsi: { fontSize: 13, lineHeight: 18, color: colors.textSoft, marginTop: 4 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
    paddingTop: 36, // ruang untuk lencana "Hari Ini!" yang melayang di atas kotak
    marginBottom: spacing.lg,
  },
  tombol: {
    height: 50,
    borderRadius: 14,
    elevation: 3,
    shadowColor: colors.dark,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  hitung: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: spacing.md,
  },
  hitungLabel: { fontSize: 13, color: colors.muted },
  hitungNilai: { fontWeight: "800", color: colors.text },
});
