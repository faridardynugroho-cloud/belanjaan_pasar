export type HadiahHarian = {
  hari: number;           // 1..7
  poin: number;
  keterangan?: string;    // hadiah tambahan selain poin (hari bonus)
  bonus?: boolean;        // tampil sebagai kartu lebar "Super Bonus"
};

export type StatusHari =
  | "terklaim"
  | "siap"        // hari ini, belum diklaim
  | "menunggu"    // tidak dipakai lagi (klaim bebas jam), dibiarkan agar komponen HariKlaim tidak berubah
  | "terlewat"    // hari yang sudah lewat tanpa klaim, tidak bisa diklaim lagi
  | "besok"
  | "terkunci";

export type FaseKlaim = "bisa" | "sudah";

// Satu hari dalam siklus 7 hari berjalan, lengkap dengan statusnya dari server
export type HariSiklus = HadiahHarian & {
  tanggal: string;        // "YYYY-MM-DD" (WIB)
  status: StatusHari;
};

// Keadaan poin dari server
export type StatusPoin = {
  total: number;                          // total poin milik pengguna
  hariIni: number;                        // hari ke berapa pada siklus saat ini (1..7)
  hariBesok: number;
  fase: FaseKlaim;                        // bisa = hari ini belum diklaim
  hariTerklaim: number;                   // jumlah hari yang sudah diklaim pada siklus berjalan
  tanggalKlaimTerakhir: string | null;    // "YYYY-MM-DD" (WIB), null = belum pernah klaim
  hari: HariSiklus[];                     // 7 hari siklus berjalan
};