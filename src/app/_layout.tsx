import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { OturumBekleniyor } from "@/components/OturumBekleniyor";
import { OturumSaglayici, useOturum } from "@/context/OturumContext";
import { useBildirimYonlendirme } from "@/lib/push";

// Gezinme yapısı, kayıtlı oturum geri yüklendikten sonra kurulur. Böylece sayfa yenilendiğinde (web) ya da
// uygulama bir bağlantıyla açıldığında açılan adres korunur; kullanıcı ana sayfaya atılmaz.
function Gezinme() {
  const { hazir, rol } = useOturum();
  useBildirimYonlendirme(hazir ? rol : null); // push bildirimine dokununca ilgili iş açılır
  if (!hazir) return <OturumBekleniyor />;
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
