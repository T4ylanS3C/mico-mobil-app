import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ekran } from "@/components/Ekran";
import { KategoriKarti } from "@/components/KategoriKarti";
import { VeriDurumu } from "@/components/VeriDurumu";
import { ZilDugmesi } from "@/components/ZilDugmesi";
import { kategorileriGetir } from "@/lib/api/katalog";
import { kategoriSimgesi } from "@/lib/kategoriSimgesi";
import { useVeri } from "@/lib/useVeri";
import { bosluk, renk, yaricap, yazi } from "@/theme";

// Keşfet: karşılama kartı, "Tekne ekleyin" ve kategori ızgarası (GET /api/categories).
export default function Kesfet() {
  const router = useRouter();
  const kategoriler = useVeri(kategorileriGetir);

  // Hizmeti olmayan kategoriler (Güneş Enerji, Diğer) gösterilmez; ızgara iki sütunludur.
  const satirlar = useMemo(() => {
    const liste = (kategoriler.veri ?? []).filter((k) => k.serviceTypeCount > 0);
    const cift: (typeof liste)[] = [];
    for (let i = 0; i < liste.length; i += 2) cift.push(liste.slice(i, i + 2));
    return cift;
  }, [kategoriler.veri]);

  return (
    <Ekran>
      <View style={styles.karsilama}>
        <View>
          <Text style={styles.selam}>İYİ GÜNLER</Text>
          <Text style={styles.karsilamaBaslik}>Hoş geldiniz</Text>
        </View>
        <ZilDugmesi />
      </View>

      <Pressable style={styles.tekneEkle} onPress={() => router.push("/(musteri)/(sekmeler)/teknelerim")}>
        <View style={styles.artiKutusu}>
          <MaterialCommunityIcons name="plus" size={26} color={renk.birincil} />
        </View>
        <View style={styles.tekneMetin}>
          <Text style={yazi.altBaslik}>Tekne ekleyin</Text>
          <Text style={yazi.soluk}>Hizmet talebi oluşturmak için önce teknenizi tanımlayın.</Text>
        </View>
      </Pressable>

      <Pressable style={styles.tekneEkle} onPress={() => router.push("/(musteri)/tarif-et")}>
        <View style={styles.artiKutusu}>
          <MaterialCommunityIcons name="creation" size={26} color={renk.birincil} />
        </View>
        <View style={styles.tekneMetin}>
          <Text style={yazi.altBaslik}>Sorunu tarif edin</Text>
          <Text style={yazi.soluk}>Ne olduğunu yazın, size uygun hizmeti önerelim.</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color={renk.metinSoluk} />
      </Pressable>

      <Text style={styles.bolum}>KATEGORİLER</Text>

      <VeriDurumu yukleniyor={kategoriler.yukleniyor} hata={kategoriler.hata} yenile={kategoriler.yenile} />

      <View style={styles.izgara}>
        {satirlar.map((cift) => (
          <View key={cift[0].id} style={styles.satir}>
            {cift.map((k) => (
              <KategoriKarti
                key={k.id}
                ad={k.name}
                hizmetSayisi={k.serviceTypeCount}
                simge={kategoriSimgesi(k.iconKey)}
                basildi={() =>
                  router.push({ pathname: "/(musteri)/(sekmeler)/hizmetler", params: { kategori: k.id } })
                }
              />
            ))}
            {cift.length === 1 ? <View style={styles.bosKutu} /> : null}
          </View>
        ))}
      </View>

      <Text style={styles.bolum}>MARİNALAR</Text>
      <Pressable style={styles.tekneEkle} onPress={() => router.push("/(musteri)/marinalar")}>
        <View style={styles.artiKutusu}>
          <MaterialCommunityIcons name="map-marker-outline" size={26} color={renk.birincil} />
        </View>
        <View style={styles.tekneMetin}>
          <Text style={yazi.altBaslik}>Marinalar ve çekek yerleri</Text>
          <Text style={yazi.soluk}>Listeden ya da haritadan görün, doğrudan arayın.</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color={renk.metinSoluk} />
      </Pressable>
    </Ekran>
  );
}

const styles = StyleSheet.create({
  karsilama: {
    backgroundColor: renk.birincilKoyu,
    borderRadius: yaricap.lg,
    padding: bosluk.xl,
    paddingTop: bosluk.xxl * 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  selam: { color: renk.koyuUzeriSoluk, fontSize: 12, fontWeight: "700", letterSpacing: 1.5 },
  karsilamaBaslik: { color: "#fff", fontSize: 26, fontWeight: "800", marginTop: bosluk.xs },
  tekneEkle: {
    flexDirection: "row",
    alignItems: "center",
    gap: bosluk.md,
    backgroundColor: renk.kart,
    borderRadius: yaricap.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: renk.kenarlik,
    padding: bosluk.lg,
  },
  artiKutusu: {
    width: 52,
    height: 52,
    borderRadius: yaricap.md,
    backgroundColor: renk.cipArkaplan,
    alignItems: "center",
    justifyContent: "center",
  },
  tekneMetin: { flex: 1, gap: 2 },
  bolum: { fontSize: 12, fontWeight: "700", letterSpacing: 1.2, color: renk.metinSoluk },
  izgara: { gap: bosluk.md },
  satir: { flexDirection: "row", gap: bosluk.md },
  bosKutu: { flex: 1 },
});
