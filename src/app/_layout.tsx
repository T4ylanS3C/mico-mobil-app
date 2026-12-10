import { Fraunces_600SemiBold, useFonts } from "@expo-google-fonts/fraunces";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { OturumBekleniyor } from "@/components/OturumBekleniyor";
import { OturumSaglayici, useOturum } from "@/context/OturumContext";
import { useBildirimYonlendirme } from "@/lib/push";

// Gezinme yapısı, kayıtlı oturum geri yüklendikten sonra kurulur. Böylece sayfa yenilendiğinde (web) ya da
// uygulama bir bağlantıyla açıldığında açılan adres korunur; kullanıcı ana sayfaya atılmaz.
function Gezinme() {
  const { hazir, rol } = useOturum();
  // Başlık yazı tipi: yüklenene kadar (ya da yüklenemezse en fazla ~sistem) bekleme ekranı gösterilir.
  const [yaziTipi, yaziTipiHatasi] = useFonts({ Fraunces_600SemiBold });
  useBildirimYonlendirme(hazir ? rol : null); // push bildirimine dokununca ilgili iş açılır
  if (!hazir || (!yaziTipi && !yaziTipiHatasi)) return <OturumBekleniyor />;
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function KokDuzen() {
  return (
    <OturumSaglayici>
      <StatusBar style="dark" />
      <Gezinme />
    </OturumSaglayici>
  );
}
