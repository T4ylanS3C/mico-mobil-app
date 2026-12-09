import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { BosDurum } from "@/components/BosDurum";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { EkranBasligi } from "@/components/EkranBasligi";
import { KategoriCipleri } from "@/components/KategoriCipleri";
import { TalepKarti } from "@/components/TalepKarti";
import { VeriDurumu } from "@/components/VeriDurumu";
import { useOturum } from "@/context/OturumContext";
import { talepleriGetir, type TalepKapsami } from "@/lib/api/talepler";
import { useVeri } from "@/lib/useVeri";

const sekmeler = [
  { id: "Active", ad: "Aktif" },
  { id: "Past", ad: "Geçmiş" },
];

// İşlerim: devam eden ve sonlanmış talepler (GET /api/requests?scope=...). Ekrana dönülünce tazelenir.
export default function Islerim() {
  const router = useRouter();
  const { kullanici } = useOturum();
  const onizleme = kullanici?.id === "onizleme";
  const [kapsam, setKapsam] = useState<TalepKapsami>("Active");

  const getir = useCallback(
    () => (onizleme ? Promise.reject(new Error("Önizleme modunda işler yüklenmez, gerçek girişle deneyin.")) : talepleriGetir(kapsam)),
    [onizleme, kapsam],
  );
  const talepler = useVeri(getir);

  const { yenile } = talepler;
  useFocusEffect(
    useCallback(() => {
      yenile();
    }, [yenile]),
  );

  const liste = talepler.veri ?? [];

  return (
    <Ekran yenile={talepler.yenile}>
      <EkranBasligi baslik="Hizmetlerim" takvim={() => router.push("/(musteri)/takvim")} />
      <KategoriCipleri cipler={sekmeler} secili={kapsam} sec={(id) => id && setKapsam(id as TalepKapsami)} />

      <VeriDurumu yukleniyor={talepler.yukleniyor && !talepler.veri} hata={talepler.hata} yenile={talepler.yenile} />

      {talepler.veri && liste.length === 0 ? (
        <>
          <BosDurum
            simge="anchor"
            baslik={kapsam === "Active" ? "Devam eden hizmetiniz yok" : "Geçmiş hizmetiniz yok"}
            aciklama={
              kapsam === "Active"
                ? "Bir hizmet seçip keşif talebi oluşturduğunuzda burada görünecek."
                : "Tamamlanan ve iptal edilen hizmetleriniz burada listelenir."
            }
          />
          <Dugme ikincil yazi="Hizmetlere göz at" basildi={() => router.push("/(musteri)/(sekmeler)/hizmetler")} />
        </>
      ) : (
        liste.map((t) => (
          <TalepKarti key={t.id} talep={t} basildi={() => router.push({ pathname: "/(musteri)/is/[id]", params: { id: t.id } })} />
        ))
      )}
    </Ekran>
  );
}
