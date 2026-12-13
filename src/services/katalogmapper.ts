import type {
  DetailProdukApi,
  HalamanProdukApi,
  KategoriApi,
  ProdukApi,
} from "@/types/katalogapi";
import type { Produk } from "@/types/produk";

// Produk dari API = Produk + info tambahan yang belum punya tempat di tipe Produk.
export type ProdukKatalog = Produk & {
  idProduk?: number;
  idPasar: number;
  idKategori: number;
  namaKategori: string;
  ratingRata: number;
  jumlahRating: number;
  promoBerakhirPada?: string; // ISO 8601, hanya dari endpoint detail
};

export type PasarKatalog = { id: number; nama: string; jarakKm: number };

export type HalamanKatalog = {
  produk: ProdukKatalog[];
  halaman: number;
  totalHalaman: number;
  total: number;
  adaBerikutnya: boolean;
  pasar: PasarKatalog;
};

export type ChipKategori = { id: string; label: string };

// Tahan terhadap angka yang datang sebagai string ("25000.00") atau null.
function angka(nilai: unknown): number | undefined {
  if (nilai === null || nilai === undefined || nilai === "") return undefined;
  const n = typeof nilai === "number" ? nilai : Number(nilai);
  return Number.isFinite(n) ? n : undefined;
}

export function petaProduk(api: ProdukApi): ProdukKatalog {
  const harga = angka(api.final_price) ?? 0;
  const coret = angka(api.original_price);
  const adaPromo = coret !== undefined && coret > harga;
  const berat = angka(api.weight_grams);
  const kategori = String(api.category.category_id);

  return {
    id: String(api.market_product_id),
    nama: api.name,
    harga,
    hargaCoret: adaPromo ? coret : undefined,
    persenDiskon: adaPromo
      ? (angka(api.discount_percent) ?? undefined)
      : undefined,
    satuan: api.unit || undefined,
    toko: api.market.name,
    gambar: api.image_url ? { uri: api.image_url } : undefined,
    deskripsi: api.description ?? undefined,
    stok: angka(api.stock) ?? 0,
    tag: adaPromo ? [kategori, "promo"] : [kategori],
    beratBersihGram: berat !== undefined && berat > 0 ? berat : undefined,
    
    idProduk: api.product_id,
    idPasar: api.market.market_id,
    idKategori: api.category.category_id,
    namaKategori: api.category.name,
    ratingRata: angka(api.rating_avg) ?? 0,
    jumlahRating: angka(api.rating_count) ?? 0,
    promoBerakhirPada: api.discount_ends_at ?? undefined,
  };
}

export function petaHalaman(api: HalamanProdukApi): HalamanKatalog {
  return {
    produk: api.data.map(petaProduk),
    halaman: api.meta.current_page,
    totalHalaman: api.meta.last_page,
    total: api.meta.total,
    adaBerikutnya: api.links.next !== null,
    pasar: {
      id: api.market.market_id,
      nama: api.market.name,
      jarakKm: angka(api.market.distance_km) ?? 0,
    },
  };
}

export function petaDetail(api: DetailProdukApi): ProdukKatalog {
  return petaProduk(api.data);
}

export function petaKategori(api: KategoriApi): ChipKategori {
  return { id: String(api.category_id), label: api.name };
}
