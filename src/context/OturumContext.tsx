import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { oturumuKapat as apiCikis, tokenYenile } from "@/lib/api/auth";
import { ApiHatasi } from "@/lib/api/client";
import { jetonYonetici } from "@/lib/api/jetonYonetici";
import type { Kullanici, Tokenlar } from "@/lib/api/tipler";
import { refreshTokenOku, refreshTokenSil, refreshTokenYaz } from "@/lib/depo";
import { pushKaydi, pushKaydiniSil } from "@/lib/push";

// Mobilde yalnızca Müşteri ve Usta akışı var; Admin web panelinde kalır.
export type Rol = "Customer" | "Technician";

type Oturum = {
  hazir: boolean; // açılışta kayıtlı oturum denetlendi mi
  kullanici: Kullanici | null;
  rol: Rol | null;
  girisTamamla: (tokenlar: Tokenlar) => Promise<void>;
  onizlemeGirisi: (rol: Rol) => void; // yalnız geliştirmede; canlıya bağlanmaz
  cikisYap: () => Promise<void>;
};

const OturumContext = createContext<Oturum | null>(null);

// Refresh token'ı döndürüp (rotasyon) yeni access token alır; başarısızsa kayıtlı token silinir.
async function yenileVeKaydet(): Promise<string | null> {
  const eski = await refreshTokenOku();
  if (!eski) return null;
  try {
    const t = await tokenYenile(eski);
    await refreshTokenYaz(t.refreshToken);
    jetonYonetici.erisimAyarla(t.accessToken);
    return t.accessToken;
  } catch (e) {
    if (e instanceof ApiHatasi) await refreshTokenSil(); // reddedildi: oturum bitmiş
    return null;
  }
}

export function OturumSaglayici({ children }: { children: ReactNode }) {
  const [kullanici, setKullanici] = useState<Kullanici | null>(null);
  const [hazir, setHazir] = useState(false);

  useEffect(() => {
    jetonYonetici.kaydet(yenileVeKaydet, () => {
      void refreshTokenSil();
      setKullanici(null);
    });

    // Açılışta kayıtlı refresh token varsa sessizce oturumu geri getirir.
    (async () => {
      const eski = await refreshTokenOku();
      if (eski) {
        try {
          const t = await tokenYenile(eski);
          if (t.user.role !== "Admin") {
            await refreshTokenYaz(t.refreshToken);
            jetonYonetici.erisimAyarla(t.accessToken);
            setKullanici(t.user);
          }
        } catch (e) {
          if (e instanceof ApiHatasi) await refreshTokenSil(); // ağ hatasında token korunur
        }
      }
      setHazir(true);
    })();
  }, []);

  const girisTamamla = useCallback(async (t: Tokenlar) => {
    if (t.user.role === "Admin") {
      // Sunucu token üretti ama mobilde yönetici akışı yok: oturumu hemen kapat.
      try {
        await apiCikis(t.refreshToken);
      } catch {
        // kapatılamazsa token zaten saklanmıyor
      }
      throw new Error("Yönetici hesapları mobil uygulamadan giriş yapamaz, web panelini kullanın.");
    }
    await refreshTokenYaz(t.refreshToken);
    jetonYonetici.erisimAyarla(t.accessToken);
    setKullanici(t.user);
  }, []);

  const onizlemeGirisi = useCallback((rol: Rol) => {
    setKullanici({
      id: "onizleme",
      fullName: "Önizleme",
      phoneNumber: null,
      email: null,
      role: rol,
      isProfileComplete: true,
    });
  }, []);

  // Gerçek oturum açılınca (önizleme değil) cihazı push bildirimleri için kaydet.
  useEffect(() => {
    if (kullanici && kullanici.id !== "onizleme" && kullanici.role !== "Admin") void pushKaydi();
  }, [kullanici?.id]);

  const cikisYap = useCallback(async () => {
    await pushKaydiniSil(); // oturum kapanmadan, yetkiyle silinmeli
    const rt = await refreshTokenOku();
    if (rt && jetonYonetici.erisimOku()) {
      try {
        await apiCikis(rt);
      } catch {
        // Sunucuya ulaşılamasa da cihazdaki oturum kapanır.
      }
    }
    await refreshTokenSil();
    jetonYonetici.erisimAyarla(null);
    setKullanici(null);
  }, []);

  const deger = useMemo<Oturum>(
    () => ({
      hazir,
      kullanici,
      rol: kullanici && kullanici.role !== "Admin" ? kullanici.role : null,
      girisTamamla,
      onizlemeGirisi,
      cikisYap,
    }),
    [hazir, kullanici, girisTamamla, onizlemeGirisi, cikisYap],
  );

  return <OturumContext.Provider value={deger}>{children}</OturumContext.Provider>;
}

export function useOturum() {
  const baglam = useContext(OturumContext);
  if (!baglam) throw new Error("useOturum, OturumSaglayici içinde kullanılmalı.");
  return baglam;
}
