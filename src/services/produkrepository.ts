import { API_URL, ApiError, ambilJson } from "@/services/api";
import {
    petaDetail,
    petaHalaman,
    petaKategori,
    type ChipKategori,
    type PasarKatalog,
    type ProdukKatalog,
} from "@/services/katalogmapper";
import type { Koordinat } from "@/services/lokasi";
import type {
    DaftarKategoriApi,
    DetailProdukApi,
    HalamanProdukApi,
} from "@/types/katalogapi";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Akses katalog produk dari backend (pola sama dengan repository lain).
 * Hasil katalog terakhir disimpan di HP supaya app tetap bisa menampilkan produk saat
 * dibuka tanpa koneksi, dan supaya keranjang / favorit / pesanan bisa mencari produknya.
 */
// Lokasi katalog: titik alamat + pasar pilihan customer (bila ada)
export type LokasiKatalog = Koordinat & { pasarId?: number };

export type Katalog = {
  produk: ProdukKatalog[];
  pasar: PasarKatalog;
  kategori: ChipKategori[]; // hanya kategori yang punya produk di pasar ini
  diperbarui: number;
};

export interface ProdukRepository {
  muatKatalog(lokasi: LokasiKatalog, sinyal?: AbortSignal): Promise<Katalog>;
  muatDetail(id: string, sinyal?: AbortSignal): Promise<ProdukKatalog>;
  bacaCache(): Promise<Katalog | null>;
  simpanCache(katalog: Katalog): Promise<void>;
}

const KUNCI_CACHE = `belanjaan_pasar:katalog:v1:${API_URL}`;
const PER_HALAMAN = 50; // batas maksimum di backend
const MAKS_HALAMAN = 10; // pengaman: paling banyak 500 produk per pasar

async function muatSemuaHalaman(lokasi: LokasiKatalog, sinyal?: AbortSignal) {
  const produk: ProdukKatalog[] = [];
  let pasar: PasarKatalog | null = null;

  for (let halaman = 1; halaman <= MAKS_HALAMAN; halaman++) {
    const respons = await ambilJson<HalamanProdukApi>(
      "/api/customer/catalog/products",
      {
        latitude: lokasi.latitude,
        longitude: lokasi.longitude,
        market_id: lokasi.pasarId,
        per_page: PER_HALAMAN,
        page: halaman,
      },
      sinyal,
    );
    const hasil = petaHalaman(respons);
    produk.push(...hasil.produk);
    pasar = hasil.pasar;
    if (!hasil.adaBerikutnya) break;
  }

  return { produk, pasar: pasar as PasarKatalog };
}

async function muatKategori(
  lokasi: LokasiKatalog,
  sinyal?: AbortSignal,
): Promise<ChipKategori[]> {
  const respons = await ambilJson<DaftarKategoriApi>(
    "/api/customer/catalog/categories",
    {
      latitude: lokasi.latitude,
      longitude: lokasi.longitude,
      market_id: lokasi.pasarId,
    },
    sinyal,
  );
  return respons.data.map(petaKategori);
}

// Cadangan bila /categories gagal: susun dari produk yang ada
function kategoriDariProduk(produk: readonly ProdukKatalog[]): ChipKategori[] {
  const unik = new Map<string, ChipKategori>();
  for (const p of produk) {
    const id = String(p.idKategori);
    if (!unik.has(id)) unik.set(id, { id, label: p.namaKategori });
  }
  return Array.from(unik.values());
}

function valid(x: unknown): x is Katalog {
  if (!x || typeof x !== "object") return false;
  const k = x as Record<string, unknown>;
  return (
    Array.isArray(k.produk) &&
    k.produk.every(
      (p) =>
        !!p &&
        typeof p === "object" &&
        typeof (p as { id?: unknown }).id === "string" &&
        typeof (p as { harga?: unknown }).harga === "number",
    ) &&
    !!k.pasar &&
    typeof k.pasar === "object" &&
    Array.isArray(k.kategori) &&
    typeof k.diperbarui === "number"
  );
}

// Tamu (belum punya alamat / belum memilih pasar) hanya melihat-lihat: bila backend minta memilih
// di antara beberapa pasar, pakai yang terdekat. Customer yang sudah punya alamat selalu memakai
// pasar pilihannya.
async function denganPasarCadangan<T>(
  lokasi: LokasiKatalog,
  jalankan: (l: LokasiKatalog) => Promise<T>,
): Promise<T> {
  try {
    return await jalankan(lokasi);
  } catch (error) {
    if (
      lokasi.pasarId === undefined &&
      error instanceof ApiError &&
      error.kode === "MARKET_CHOICE_REQUIRED"
    ) {
      const pasar = (error.data as { markets?: { market_id: number }[] } | null)
        ?.markets?.[0];
      if (pasar) return jalankan({ ...lokasi, pasarId: pasar.market_id });
    }
    throw error;
  }
}

export const apiProdukRepository: ProdukRepository = {
  async muatKatalog(lokasi, sinyal) {
    return denganPasarCadangan(lokasi, async (l) => {
      const [{ produk, pasar }, kategoriApi] = await Promise.all([
        muatSemuaHalaman(l, sinyal),
        muatKategori(l, sinyal).catch(() => null),
      ]);
      const adaProduk = new Set(produk.map((p) => String(p.idKategori)));
      const kategori = (kategoriApi ?? kategoriDariProduk(produk)).filter((k) =>
        adaProduk.has(k.id),
      );
      return { produk, pasar, kategori, diperbarui: Date.now() };
    });
  },

  async muatDetail(id, sinyal) {
    const respons = await ambilJson<DetailProdukApi>(
      `/api/customer/catalog/products/${encodeURIComponent(id)}`,
      undefined,
      sinyal,
    );
    return petaDetail(respons);
  },

  async bacaCache() {
    try {
      const mentah = await AsyncStorage.getItem(KUNCI_CACHE);
      if (!mentah) return null;
      const parsed: unknown = JSON.parse(mentah);
      return valid(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },

  async simpanCache(katalog) {
    await AsyncStorage.setItem(KUNCI_CACHE, JSON.stringify(katalog));
  },
};

// Ganti baris ini bila perlu implementasi lain (mis. data contoh untuk pengujian).
export const produkRepository: ProdukRepository = apiProdukRepository;
