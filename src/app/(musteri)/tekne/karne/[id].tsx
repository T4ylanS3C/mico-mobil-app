import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { GeriBasligi } from "@/components/GeriBasligi";
import { GiderBolumu } from "@/components/karne/GiderBolumu";
import { MotorSaatiBolumu } from "@/components/karne/MotorSaatiBolumu";
import { ServisBolumu } from "@/components/karne/ServisBolumu";
import { VeriDurumu } from "@/components/VeriDurumu";
import { tekneGetir } from "@/lib/api/tekneler";
import { useOdaktaYenile, useVeri } from "@/lib/useVeri";
import { bosluk, renk, yaricap, yazi } from "@/theme";

// Tekne karnesi: tekne özeti, motor saati, servis geçmişi ve giderler.
export default function TekneKarnesi() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const getir = useCallback(() => tekneGetir(id), [id]);
  const tekne = useVeri(getir);
  useOdaktaYenile(tekne.yenile); // düzenleme / tekne ekleme ekranından dönünce güncel veri
  const t = tekne.veri;

  return (
    <Ekran>
      <GeriBasligi baslik={t?.name ?? "Tekne karnesi"} />
      <VeriDurumu yukleniyor={tekne.yukleniyor && !t} hata={tekne.hata} yenile={tekne.yenile} />

      {t ? (
        <>
          <View style={styles.ust}>
            <Text style={styles.ad}>{t.name}</Text>
            <Text style={styles.alt}>
              {[t.manufacturer, t.model, t.lengthInMeters ? `${t.lengthInMeters} m` : null, t.productionYear]
                .filter(Boolean)
                .join(" · ") || "Ayrıntı girilmemiş"}
            </Text>
            <Text style={styles.alt}>{[t.homeMarinaName, t.berthNumber].filter(Boolean).join(" · ") || "Marina seçilmemiş"}</Text>
          </View>

          <MotorSaatiBolumu tekne={t} yenile={tekne.yenile} />
          <ServisBolumu tekneId={t.id} />
          <GiderBolumu tekneId={t.id} />

          <Dugme ikincil yazi="Tekne bilgilerini düzenle" basildi={() => router.push({ pathname: "/(musteri)/tekne/[id]", params: { id: t.id } })} />
        </>
      ) : null}
    </Ekran>
  );
}

const styles = StyleSheet.create({
  ust: { gap: 4, backgroundColor: renk.birincilKoyu, borderRadius: yaricap.lg, padding: bosluk.xl },
  ad: { color: "#fff", fontSize: 26, fontWeight: "800" },
  alt: { color: renk.koyuUzeriSoluk, fontSize: 14 },
});
