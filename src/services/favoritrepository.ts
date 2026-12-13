import { ambilJson, hapusJson, ubahJson } from "@/services/api";

/**
 * Favorit disimpan di server per akun. Kuncinya product_id (bukan market_product_id),
 * jadi favorit tetap ada walau pelanggan pindah pasar. PUT dan DELETE bersifat idempotent.
 */
export interface FavoritRepository {
  ambilSemua(): Promise<number[]>;
  tambah(idProduk: number): Promise<void>;
  hapus(idProduk: number): Promise<void>;
}

const favoritApi: FavoritRepository = {
  async ambilSemua() {
    const res = await ambilJson<{ data: number[] }>("/api/customer/favorites");
    return res.data;
  },

  async tambah(idProduk) {
    await ubahJson(`/api/customer/favorites/${idProduk}`);
  },

  async hapus(idProduk) {
    await hapusJson(`/api/customer/favorites/${idProduk}`);
  },
};

export const favoritRepository: FavoritRepository = favoritApi;