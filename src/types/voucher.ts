// Hanya dua jenis voucher: potongan belanja dan gratis ongkir
export type JenisVoucher = "potongan" | "ongkir";

// Voucher yang tersedia di katalog (nanti dari API)
export type Voucher = {
  id: string;
  jenis: JenisVoucher; // menentukan chip kecil di pojok kiri kartu
  judul: string;
  deskripsi: string;
  biaya: number; // harga dalam poin
  berlakuSampai: string; // "YYYY-MM-DD" (WIB). Lewat tanggal ini voucher hilang dari daftar tukar
  populer?: boolean; // tampilkan pita "Paling Populer"
  kuota: number | null; // sisa kuota; 0 = habis
  batasTercapai?: boolean;

  // Tampilan kupon di "Voucher Saya"
  judulKupon?: string; // judul singkat (kalau beda dari `judul`)
  syaratKupon?: string; // contoh: "Min. Belanja Rp 60.000"
  rincianKupon?: { kiri: string; kanan: string }; // baris info tambahan, contoh cashback
};

// Tipe VoucherMilik: sekarang membawa data voucher-nya sendiri dari server
export type VoucherMilik = {
  uid: string; // id unik kepemilikan (satu voucher boleh ditukar berkali-kali)
  voucherId: string;
  ditukarPada: string; // ISO 8601
  dipakaiPada?: string; // ISO 8601; terisi saat voucher dipakai di pesanan
  voucher: Voucher; // data voucher (katalog hanya memuat yang masih bisa ditukar)
};

export type StatusMilik = "aktif" | "terpakai" | "kedaluwarsa";

export type HasilTukar =
  | "berhasil"
  | "poinKurang"
  | "kedaluwarsa"
  | "habis"
  | "batas"
  | "tidakAda";
