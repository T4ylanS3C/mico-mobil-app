import { useRouter } from "expo-router";
import { useState } from "react";
import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { MetinGirdisi } from "@/components/MetinGirdisi";
import { useOturum } from "@/context/OturumContext";
import { otpIste } from "@/lib/api/auth";
import { bosluk, renk, yazi } from "@/theme";

// Giriş: telefon numarasına SMS kodu istenir (POST /api/auth/otp/request).
export default function Giris() {
  const router = useRouter();
  const { onizlemeGirisi } = useOturum();
  const [telefon, setTelefon] = useState("");
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const kodGonder = async () => {
    const sade = telefon.replace(/\D/g, "");
    if (sade.length < 10) {
      setHata("Geçerli bir telefon numarası girin.");
      return;
    }
    setHata(null);
    setYukleniyor(true);
    try {
      const sonuc = await otpIste(telefon.trim());
      router.push({
        pathname: "/dogrulama",
        params: {
          telefon: telefon.trim(),
          bekle: String(sonuc.resendAfterSeconds),
          // Geliştirme ortamında backend kodu yanıtta da döner; yalnız geliştirme derlemesinde otomatik doldurulur.
          devKod: __DEV__ && sonuc.devCode ? sonuc.devCode : "",
        },
      });
    } catch (e) {
      setHata(e instanceof Error ? e.message : "Kod gönderilemedi.");
    } finally {
      setYukleniyor(false);
    }
  };

  const onizle = (rol: "Customer" | "Technician") => {
    onizlemeGirisi(rol);
    router.replace("/");
  };

  return (
    <Ekran>
      <View style={styles.ust}>
        <Image source={require("../../assets/images/icon.png")} style={styles.logo} accessibilityLabel="Miço Usta logosu" />
        <Text style={styles.marka}>Miço Usta</Text>
        <Text style={yazi.soluk}>Telefon numaranızla giriş yapın. Size SMS ile tek kullanımlık bir kod göndereceğiz.</Text>
      </View>

      <MetinGirdisi
        etiket="Telefon"
        value={telefon}
        onChangeText={setTelefon}
        placeholder="05xx xxx xx xx"
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
      />
      {hata ? <Text style={styles.hata}>{hata}</Text> : null}
      <Dugme yazi="Kod gönder" basildi={kodGonder} yukleniyor={yukleniyor} pasif={telefon.trim().length === 0} />
      <Text style={yazi.soluk}>
        Giriş yaparak kişisel verilerinizin{" "}
        <Text style={styles.bag} onPress={() => router.push("/kvkk")} accessibilityRole="link">
          aydınlatma metninde
        </Text>{" "}
        açıklandığı şekilde işleneceğini bilirsiniz.
      </Text>

      {__DEV__ ? (
        <View style={styles.onizleme}>
          <Text style={styles.onizlemeBaslik}>GELİŞTİRME — ÇEVRİMDIŞI ÖNİZLEME</Text>
          <Text style={yazi.soluk}>Canlı sisteme bağlanmaz; yalnızca ekranları gezmek içindir.</Text>
          <Dugme ikincil yazi="Tekne sahibi önizlemesi" basildi={() => onizle("Customer")} />
          <Dugme ikincil yazi="Usta önizlemesi" basildi={() => onizle("Technician")} />
        </View>
      ) : null}
    </Ekran>
  );
}

const styles = StyleSheet.create({
  ust: { gap: bosluk.sm, marginTop: bosluk.xxl },
  logo: { width: 72, height: 72, borderRadius: 18 },
  marka: { fontSize: 34, fontWeight: "800", color: renk.metin },
  hata: { color: renk.hata, fontWeight: "600" },
  bag: { color: renk.birincil, fontWeight: "700", textDecorationLine: "underline" },
  onizleme: { marginTop: bosluk.xl, gap: bosluk.sm, borderTopWidth: 1, borderTopColor: renk.kenarlik, paddingTop: bosluk.lg },
  onizlemeBaslik: { fontSize: 12, fontWeight: "700", letterSpacing: 1, color: renk.metinSoluk },
});
