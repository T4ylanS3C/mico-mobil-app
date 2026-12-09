import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { EkranBasligi } from "@/components/EkranBasligi";
import { KategoriCipleri } from "@/components/KategoriCipleri";
import { TercihSatiri } from "@/components/TercihSatiri";
import { VeriDurumu } from "@/components/VeriDurumu";
import { useOturum } from "@/context/OturumContext";
import { profilGetir, profilGuncelle } from "@/lib/api/hesap";
import type { Dil, Profil } from "@/lib/api/tipler";
import { useVeri } from "@/lib/useVeri";
import { bosluk, renk, yaricap, yazi } from "@/theme";

const rolAdi: Record<string, string> = { Customer: "Müşteri", Technician: "Usta" };
const diller = [
  { id: "Turkish", ad: "Türkçe" },
  { id: "English", ad: "English" },
];

// Profil: ad soyad ve bildirim tercihleri (GET/PUT /api/users/me). Değişiklikler otomatik kaydedilir.
// Müşteri ve usta akışında aynı ekran kullanılır.
export function ProfilEkrani() {
  const { kullanici, cikisYap } = useOturum();
  const router = useRouter();
  const onizleme = kullanici?.id === "onizleme";

  const getir = useCallback(
    () => (onizleme ? Promise.reject(new Error("Önizleme modunda profil yüklenmez, gerçek girişle deneyin.")) : profilGetir()),
    [onizleme],
  );
  const sunucu = useVeri(getir);

  const [profil, setProfil] = useState<Profil | null>(null);
  const [ad, setAd] = useState("");
  const [durum, setDurum] = useState<"bos" | "kaydediliyor" | "kaydedildi" | "hata">("bos");
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    if (sunucu.veri) {
      setProfil(sunucu.veri);
      setAd(sunucu.veri.fullName);
    }
  }, [sunucu.veri]);

  // Backend tüm alanları ister: değişen alan mevcut değerlerin üstüne yazılıp bütünü gönderilir.
  const kaydet = async (degisiklik: Partial<Profil>) => {
    if (!profil) return;
    const onceki = profil;
    const sonraki = { ...profil, ...degisiklik };
    setProfil(sonraki);
    setDurum("kaydediliyor");
    setHata(null);
    try {
      const yeni = await profilGuncelle({
        fullName: sonraki.fullName,
        avatarAssetId: sonraki.avatarAssetId,
        smsNotificationsEnabled: sonraki.smsNotificationsEnabled,
        emailNotificationsEnabled: sonraki.emailNotificationsEnabled,
        preferredLanguage: sonraki.preferredLanguage,
        calendarDigestEnabled: sonraki.calendarDigestEnabled,
      });
      setProfil(yeni);
      setAd(yeni.fullName);
      setDurum("kaydedildi");
    } catch (e) {
      setProfil(onceki); // başarısızsa eski değere dön
      setAd(onceki.fullName);
      setHata(e instanceof Error ? e.message : "Kaydedilemedi.");
      setDurum("hata");
    }
  };

  const adiKaydet = () => {
    const temiz = ad.trim();
    if (profil && temiz.length >= 2 && temiz !== profil.fullName) void kaydet({ fullName: temiz });
  };

  const cikis = async () => {
    await cikisYap();
    router.replace("/");
  };

  const bas = (profil?.fullName || ad || "?").trim().charAt(0).toLocaleUpperCase("tr-TR");

  return (
    <Ekran>
      <EkranBasligi baslik="Profil" />
      <VeriDurumu yukleniyor={sunucu.yukleniyor} hata={sunucu.hata} yenile={sunucu.yenile} />

      {profil ? (
        <>
          <View style={styles.ust}>
            <View style={styles.avatar}>
              <Text style={styles.avatarYazi}>{bas}</Text>
            </View>
            <View style={styles.ustMetin}>
              <Text style={styles.ustAd}>{profil.fullName || "Adınızı girin"}</Text>
              <Text style={styles.ustAlt}>
                {rolAdi[profil.role] ?? profil.role}
                {profil.phoneNumber ? ` · ${profil.phoneNumber}` : ""}
              </Text>
            </View>
          </View>

          {!profil.fullName ? (
            <View style={styles.uyari}>
              <MaterialCommunityIcons name="information-outline" size={20} color={renk.birincil} />
              <Text style={[yazi.govde, styles.uyariYazi]}>
                Profiliniz henüz tamamlanmadı. Adınızı girin, otomatik kaydedilir. Usta ve operasyon ekibi sizi bu adla görecek.
              </Text>
            </View>
          ) : null}

          <View style={styles.kutu}>
            <Text style={styles.bolum}>AD SOYAD</Text>
            <TextInput
              value={ad}
              onChangeText={setAd}
              onEndEditing={adiKaydet}
              placeholder="Adınız ve soyadınız"
              placeholderTextColor={renk.metinSoluk}
              autoCorrect={false}
              style={styles.girdi}
            />
          </View>

          <View style={styles.kutu}>
            <Text style={styles.bolum}>İLETİŞİM TERCİHLERİ</Text>
            <TercihSatiri
              baslik="SMS ile bilgilendir"
              aciklama="Usta atandığında, teklif verildiğinde ve iş tamamlandığında kısa mesaj gönderilir."
              not={profil.phoneNumber ? undefined : "Numarayı eklemeden SMS gönderilemez."}
              deger={profil.smsNotificationsEnabled}
              degisti={(v) => kaydet({ smsNotificationsEnabled: v })}
            />
            <TercihSatiri
              baslik="E-posta ile bilgilendir"
              aciklama="Aynı bildirimler e-posta adresinize iletilir."
              deger={profil.emailNotificationsEnabled}
              degisti={(v) => kaydet({ emailNotificationsEnabled: v })}
            />
            <TercihSatiri
              baslik="Takvim ile bilgilendir"
              aciklama="O gün işiniz varsa sabah 06:00'da e-posta ile hatırlatılır."
              deger={profil.calendarDigestEnabled}
              degisti={(v) => kaydet({ calendarDigestEnabled: v })}
            />
            <Text style={yazi.soluk}>
              Ödeme ve güvenlikle ilgili zorunlu bildirimler bu tercihlerden bağımsız olarak gönderilir.
            </Text>
          </View>

          <View style={styles.kutu}>
            <Text style={styles.bolum}>BİLDİRİM DİLİ</Text>
            <KategoriCipleri
              cipler={diller}
              secili={profil.preferredLanguage}
              sec={(id) => id && void kaydet({ preferredLanguage: id as Dil })}
            />
          </View>

          <Text style={[yazi.soluk, durum === "hata" && { color: renk.hata }]}>
            {durum === "kaydediliyor" ? "Kaydediliyor…" : durum === "kaydedildi" ? "Kaydedildi." : durum === "hata" ? hata : ""}
          </Text>
        </>
      ) : null}

      <Pressable style={styles.bagRow} onPress={() => router.push("/kvkk")} accessibilityRole="link">
        <MaterialCommunityIcons name="shield-account-outline" size={22} color={renk.birincil} />
        <Text style={[yazi.govde, styles.bagYazi]}>Kişisel verilerin işlenmesi (KVKK)</Text>
        <MaterialCommunityIcons name="chevron-right" size={22} color={renk.metinSoluk} />
      </Pressable>

      <Dugme ikincil yazi="Çıkış yap" basildi={cikis} />
    </Ekran>
  );
}

const styles = StyleSheet.create({
  bagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: bosluk.md,
    backgroundColor: renk.kart,
    borderRadius: yaricap.lg,
    borderWidth: 1,
    borderColor: renk.kenarlik,
    padding: bosluk.lg,
  },
  bagYazi: { flex: 1, fontWeight: "600" },
  ust: {
    flexDirection: "row",
    alignItems: "center",
    gap: bosluk.md,
    backgroundColor: renk.birincilKoyu,
    borderRadius: yaricap.lg,
    padding: bosluk.xl,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: yaricap.md,
    backgroundColor: renk.birincil,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarYazi: { color: "#fff", fontSize: 22, fontWeight: "800" },
  ustMetin: { flex: 1, gap: 2 },
  ustAd: { color: "#fff", fontSize: 20, fontWeight: "800" },
  ustAlt: { color: renk.koyuUzeriSoluk, fontSize: 13 },
  uyari: {
    flexDirection: "row",
    gap: bosluk.sm,
    backgroundColor: renk.cipArkaplan,
    borderRadius: yaricap.md,
    padding: bosluk.md,
    alignItems: "flex-start",
  },
  uyariYazi: { flex: 1, fontSize: 14 },
  kutu: {
    backgroundColor: renk.kart,
    borderRadius: yaricap.md,
    borderWidth: 1,
    borderColor: renk.kenarlik,
    padding: bosluk.lg,
    gap: bosluk.lg,
  },
  bolum: { fontSize: 12, fontWeight: "700", letterSpacing: 1.2, color: renk.metinSoluk },
  girdi: {
    backgroundColor: renk.arkaplan,
    borderColor: renk.kenarlik,
    borderWidth: 1,
    borderRadius: yaricap.md,
    paddingHorizontal: bosluk.lg,
    height: 50,
    fontSize: 16,
    color: renk.metin,
  },
});
