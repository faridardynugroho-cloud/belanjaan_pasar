import { ambilJson } from "@/services/api";

export type TujuanBanner = "product" | "category" | "url" | "none";

type BannerApi = {
  banner_id: number;
  title: string;
  image_url: string | null;
  target_type: TujuanBanner;
  target_value: string | null;
};

export type Banner = {
  id: string;
  judul: string;
  gambar: { uri: string };
  tujuan: TujuanBanner;
  nilai?: string; // product: market_product_id, category: category_id, url: tautan
};

export async function muatBanner(
  pasarId?: number,
  sinyal?: AbortSignal,
): Promise<Banner[]> {
  const respons = await ambilJson<{ data: BannerApi[] }>(
    "/api/customer/catalog/banners",
    { market_id: pasarId },
    sinyal,
  );

  return respons.data
    .filter((b) => !!b.image_url)
    .map((b) => ({
      id: String(b.banner_id),
      judul: b.title,
      gambar: { uri: b.image_url as string },
      tujuan: b.target_type,
      nilai: b.target_value ?? undefined,
    }));
}
