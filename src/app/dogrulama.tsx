import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { GeriBasligi } from "@/components/GeriBasligi";
import { MetinGirdisi } from "@/components/MetinGirdisi";
import { useOturum } from "@/context/OturumContext";
import { otpDogrula, otpIste } from "@/lib/api/auth";
import { StatusBar } from "expo-status-bar";
import { renk } from "@/theme";

// Kod doğrulama (POST /api/auth/otp/verify): başarılıysa oturum açılır, rolüne göre akışa gidilir.
export default function Dogrulama() {
  const router = useRouter();
  const { girisTamamla } = useOturum();
  const { telefon, bekle, devKod } = useLocalSearchParams<{ telefon: string; bekle?: string; devKod?: string }>();

  const [kod, setKod] = useState(devKod ?? "");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [saniye, setSaniye] = useState(Number(bekle) || 60);

  // "Tekrar gönder" için geri sayım.
  useEffect(() => {
    if (saniye <= 0) return;
    const zamanlayici = setTimeout(() => setSaniye((s) => s - 1), 1000);
    return () => clearTimeout(zamanlayici);
  }, [saniye]);

  const dogrula = async () => {
    setHata(null);
    setYukleniyor(true);
    try {
      const tokenlar = await otpDogrula(telefon, kod.trim());
      await girisTamamla(tokenlar);
      router.replace("/");
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Kod doğrulanamadı.");
    } finally {
      setYukleniyor(false);
    }
  };

  const tekrarGonder = async () => {
    setHata(null);
    try {
      const sonuc = await otpIste(telefon);
      setSaniye(sonuc.resendAfterSeconds);
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Kod gönderilemedi.");
    }
  };

  return (
    <Ekran koyu>
      <StatusBar style="light" />
      <GeriBasligi koyu baslik="Kodu doğrulayın" />
      <Text style={styles.soluk}>{telefon} numarasına gönderilen kodu girin.</Text>

      <MetinGirdisi
        koyu
        etiket="Doğrulama kodu"
        value={kod}
        onChangeText={setKod}
        placeholder="123456"
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        maxLength={8}
      />
      {hata ? <Text style={styles.hata}>{hata}</Text> : null}
      <Dugme yazi="Giriş yap" basildi={dogrula} yukleniyor={yukleniyor} pasif={kod.trim().length < 4} />
      <Dugme
        ikincil
        koyu
        yazi={saniye > 0 ? `Tekrar gönder (${saniye} sn)` : "Kodu tekrar gönder"}
        basildi={tekrarGonder}
        pasif={saniye > 0}
      />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  hata: { color: "#FF9B85", fontWeight: "600" },
  soluk: { fontSize: 13, color: renk.koyuUzeriSoluk },
});
