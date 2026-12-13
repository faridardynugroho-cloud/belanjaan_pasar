import { StatusPoin } from "@/types/poin";

// Satu siklus klaim = 7 hari (sama dengan config/poin.php di backend)
export const HARI_SIKLUS = 7;

// Keadaan sebelum data dari server tiba, atau saat belum masuk
export const STATUS_POIN_KOSONG: StatusPoin = {
  total: 0,
  hariIni: 1,
  hariBesok: 2,
  fase: "bisa",
  hariTerklaim: 0,
  tanggalKlaimTerakhir: null,
  hari: [],
};