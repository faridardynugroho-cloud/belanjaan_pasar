import "@/lib/kunciklik";
import { Stack } from "expo-router";
import { PopupHost } from "@/components/ui/popup";
import { AlamatProvider } from "@/context/alamat";
import { FavoritProvider } from "@/context/favorit";
import { KeranjangProvider } from "@/context/keranjang";
import { NgebelanjainProvider } from "@/context/ngebelanjain";
import { PesananProvider } from "@/context/pesanan";
import { PenilaianProvider } from "@/context/penilaian";
import { PoinProvider } from "@/context/poin";
import { ProfilProvider } from "@/context/profil";
import { VoucherProvider } from "@/context/voucher";
import { KatalogProvider } from "@/context/katalog";
import { SesiProvider } from "@/context/sesi";
import SplashAnimasi from "@/components/splashanimasi";

export default function RootLayout() {
  return (
    <SesiProvider>
      <AlamatProvider>
        <KatalogProvider>
          <ProfilProvider>
            <PoinProvider>
              <VoucherProvider>
                <KeranjangProvider>
                  <FavoritProvider>
                    <PesananProvider>
                      <PenilaianProvider>
                        <NgebelanjainProvider>
                          <Stack screenOptions={{ headerShown: false }} />
                          <SplashAnimasi />
                          <PopupHost />
                        </NgebelanjainProvider>
                      </PenilaianProvider>
                    </PesananProvider>
                  </FavoritProvider>
                </KeranjangProvider>
              </VoucherProvider>
            </PoinProvider>
          </ProfilProvider>
        </KatalogProvider>
      </AlamatProvider>
    </SesiProvider>
  );
}
