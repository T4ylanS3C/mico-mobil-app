
import { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Dugme } from "@/components/Dugme";
import { Ekran } from "@/components/Ekran";
import { GeriBasligi } from "@/components/GeriBasligi";
import { KategoriCipleri } from "@/components/KategoriCipleri";
import { MarinaKarti } from "@/components/MarinaKarti";
import { VeriDurumu } from "@/components/VeriDurumu";
import { marinalariGetir } from "@/lib/api/marinalar";
import { konumAl, mesafeKm, type Nokta } from "@/lib/konum";
import { useVeri } from "@/lib/useVeri";
import { bosluk, renk, yaricap, yazi } from "@/theme";

const gorunumler = [
  { id: "liste", ad: "Liste" },
  { id: "harita", ad: "Harita" },
];

export default function Marinalar() {
  const marinalar = useVeri(marinalariGetir);

  const [gorunum, setGorunum] = useState<string>("liste");
  const [sehir, setSehir] = useState<string | null>(null);
  const harita = useRef<MapView>(null);

  const [konum, setKonum] = useState<Nokta | null>(null);
  const [konumHata, setKonumHata] = useState<string | null>(null);
  const [konumAliniyor, setKonumAliniyor] = useState(false);

  const marinaListesi = marinalar.veri ?? [];

  const sehirler = useMemo(
    () =>
      [...new Set(marinaListesi.map((m) => m.city))].sort(
        (a, b) => a.localeCompare(b, "tr"),
      ),
    [marinaListesi],
  );

  // Konum açıksa marinaların mesafelerini hesapla.
  const mesafeler = useMemo(() => {
    const sonuc = new Map<string, number>();

    if (konum) {
      for (const m of marinaListesi) {
        if (m.latitude !== null && m.longitude !== null) {
          sonuc.set(
            m.id,
            mesafeKm(konum, {
              lat: m.latitude,
              lon: m.longitude,
            }),
          );
        }
      }
    }

    return sonuc;
  }, [konum, marinaListesi]);

  // Şehir filtresi ve yakınlık sıralaması.
  const gorunenler = useMemo(() => {
    const liste = marinaListesi.filter(
      (m) => !sehir || m.city === sehir,
    );

    if (!konum) return liste;

    return [...liste].sort(
      (a, b) =>
        (mesafeler.get(a.id) ?? Infinity) -
        (mesafeler.get(b.id) ?? Infinity),
    );
  }, [marinaListesi, sehir, konum, mesafeler]);

  const konumlular = useMemo(
    () =>
      gorunenler.filter(
        (m) => m.latitude !== null && m.longitude !== null,
      ),
    [gorunenler],
  );

  // Kullanıcının konumunu al.
  const yakinimdaki = async () => {
    if (konum) {
      setKonum(null);
      return;
    }

    setKonumHata(null);
    setKonumAliniyor(true);

    try {
      setKonum(await konumAl());
    } catch (e) {
      setKonumHata(
        e instanceof Error ? e.message : "Konum alınamadı.",
      );
    } finally {
      setKonumAliniyor(false);
    }
  };

  // Filtre değişince haritayı görünen marinalara odakla.
  useEffect(() => {
    if (gorunum !== "harita" || konumlular.length === 0) return;

    const zamanlayici = setTimeout(() => {
      harita.current?.fitToCoordinates(
        konumlular.map((m) => ({
          latitude: m.latitude as number,
          longitude: m.longitude as number,
        })),
        {
          edgePadding: {
            top: 60,
            right: 60,
            bottom: 60,
            left: 60,
          },
          animated: true,
        },
      );
    }, 300);

    return () => clearTimeout(zamanlayici);
  }, [gorunum, konumlular]);

  return (
    <Ekran>
      <GeriBasligi baslik="Marinalar ve Çekek Yerleri" />

      <Text style={yazi.soluk}>
        Hizmet verdiğimiz marinalar ve çekek hizmetleri hakkında bilgi.
      </Text>

      <VeriDurumu
        yukleniyor={marinalar.yukleniyor}
        hata={marinalar.hata}
        yenile={marinalar.yenile}
      />

      {marinalar.veri ? (
        <>
          <KategoriCipleri
            cipler={gorunumler}
            secili={gorunum}
            sec={(id) => id && setGorunum(id)}
          />

          {sehirler.length > 1 ? (
            <KategoriCipleri
              cipler={[
                { id: null, ad: "Tüm şehirler" },
                ...sehirler.map((s) => ({
                  id: s,
                  ad: s,
                })),
              ]}
              secili={sehir}
              sec={setSehir}
            />
          ) : null}

          <Dugme
            ikincil
            yazi={
              konum
                ? "Konum sıralamasını kapat"
                : "Bana yakın marinalar"
            }
            basildi={yakinimdaki}
            yukleniyor={konumAliniyor}
          />

          {konumHata ? (
            <Text style={styles.hata}>
              {konumHata}
            </Text>
          ) : null}

          {gorunum === "harita" ? (
            <View style={styles.haritaKutusu}>
              <MapView
                ref={harita}
                style={styles.harita}
                initialRegion={{
                  latitude: 40.95,
                  longitude: 29.1,
                  latitudeDelta: 0.7,
                  longitudeDelta: 0.9,
                }}
              >
                {konumlular.map((m) => (
                  <Marker
                    key={m.id}
                    coordinate={{
                      latitude: m.latitude as number,
                      longitude: m.longitude as number,
                    }}
                    title={m.name}
                    description={[m.district, m.city]
                      .filter(Boolean)
                      .join(", ")}
                    pinColor={renk.birincil}
                  />
                ))}
              </MapView>
            </View>
          ) : (
            <>
              <Text style={styles.baslik}>Marinalar</Text>

              {gorunenler.length > 0 ? (
                gorunenler.map((m) => (
                  <MarinaKarti
                    key={m.id}
                    marina={m}
                    mesafeKm={mesafeler.get(m.id)}
                  />
                ))
              ) : (
                <Text style={styles.bosMesaj}>
                  Bu şehirde kayıtlı marina bulunmuyor.
                </Text>
              )}
            </>
          )}

          <View style={styles.cekekKarti}>
            <Text style={styles.cekekBaslik}>
              Çekek Hizmetleri
            </Text>

            <Text style={styles.cekekAciklama}>
              Miço Usta'nın kendisine ait sabit çekek yeri
              bulunmamaktadır. Marmara ve Ege bölgelerindeki
              marinalarda, özellikle Tuzla pilot bölgesinde,
              teknenizin çekek ve teknik servis süreçleri için
              destek sunulmaktadır.
            </Text>
          </View>
        </>
      ) : null}
    </Ekran>
  );
}

const styles = StyleSheet.create({
  haritaKutusu: {
    height: 440,
    borderRadius: yaricap.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: renk.kenarlik,
  },
  harita: {
    flex: 1,
  },
  baslik: {
    fontSize: 18,
    fontWeight: "700",
    color: renk.metin,
    marginTop: bosluk.md,
    marginBottom: bosluk.sm,
  },
  cekekKarti: {
    backgroundColor: renk.kart,
    borderWidth: 1,
    borderColor: renk.kenarlik,
    borderRadius: yaricap.md,
    padding: bosluk.md,
    marginTop: bosluk.md,
    marginBottom: bosluk.md,
  },
  cekekBaslik: {
    fontSize: 17,
    fontWeight: "700",
    color: renk.metin,
    marginBottom: bosluk.sm,
  },
  cekekAciklama: {
    fontSize: 14,
    lineHeight: 22,
    color: renk.metinSoluk,
  },
  bosMesaj: {
    color: renk.metinSoluk,
    marginBottom: bosluk.md,
  },
  hata: {
    color: renk.hata,
    fontWeight: "600",
  },
});
