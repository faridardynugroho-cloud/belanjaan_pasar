import type { useRouter } from "expo-router";

// Tipe router diambil dari hook-nya, supaya tidak bergantung pada argumen generik Router
type Router = ReturnType<typeof useRouter>;

// Pindah ke layar utama sambil MENGOSONGKAN riwayat navigasi,
// supaya tombol back tidak kembali ke layar login/daftar/welcome.
function resetKe(router: Router, href: "/(tabs)" | "/welcome") {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

export const keBeranda = (router: Router) => resetKe(router, "/(tabs)");
export const keWelcome = (router: Router) => resetKe(router, "/welcome");