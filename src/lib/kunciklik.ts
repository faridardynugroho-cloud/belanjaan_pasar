// Pengunci klik global: satu tombol hanya memproses satu klik dalam satu waktu.
// Dipasang sekali di _layout.tsx, otomatis berlaku untuk Pressable & Touchable.

const JEDA_MS = 800;

// Tandai handler yang BOLEH ditekan berulang cepat (contoh: tombol + dan -).
const KLIK_CEPAT = "__klikCepat";

export function klikCepat<T extends (...args: any[]) => unknown>(fn: T): T {
  (fn as any)[KLIK_CEPAT] = true;
  return fn;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Pressability = require("react-native/Libraries/Pressability/Pressability").default;

if (!Pressability.prototype.__kunciKlikTerpasang) {
  Pressability.prototype.__kunciKlikTerpasang = true;

  const configureAsli = Pressability.prototype.configure;

  Pressability.prototype.configure = function (config: any) {
    const onPressAsli = config?.onPress;

    // Tidak ada onPress, atau ditandai klikCepat: biarkan apa adanya.
    if (typeof onPressAsli !== "function" || onPressAsli[KLIK_CEPAT]) {
      return configureAsli.call(this, config);
    }

    const self = this;
    const onPressAman = function (event: unknown) {
      if (self.__sedangKlik) return; // klik ke-2 dst diabaikan

      self.__sedangKlik = true;
      const buka = () => {
        self.__sedangKlik = false;
      };

      let hasil: any;
      try {
        hasil = onPressAsli(event);
      } catch (e) {
        buka();
        throw e;
      }

      if (hasil && typeof hasil.then === "function") {
        // Handler async: kunci sampai selesai, lalu jeda singkat.
        const lepas = () => setTimeout(buka, 300);
        hasil.then(lepas, lepas);
      } else {
        setTimeout(buka, JEDA_MS);
      }
      return hasil;
    };

    return configureAsli.call(this, { ...config, onPress: onPressAman });
  };
}