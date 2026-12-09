// Uygulamanın renkleri ve ölçüleri. Renk değişikliği yalnız buradan yapılır (devir raporu 16.6).
// Tema: antrasit + deniz turkuazı. Butonlarda ve metinde kullanılan turkuaz (#0A7F8B), beyaz yazıyla
// WCAG AA kontrastını (4.5:1) sağlayacak kadar koyudur; daha parlak ton (#0E9AA7) simge ve süslemelerde kullanılır.
export const renk = {
  birincil: "#0A7F8B", // ana düğmeler, seçili sekme yazısı, bağlantılar (beyaz üstünde 4.75:1)
  birincilParlak: "#0E9AA7", // simgeler, orta buton, yenileme göstergesi
  birincilAcik: "#EAF6F7", // okunmamış bildirim, seçili kart zemini
  birincilKoyu: "#1F2A37", // antrasit: başlık alanları, seçili çip ve sekme
  koyuUzeriSoluk: "#A9C7CB", // antrasit zemin üstündeki ikincil yazı (8:1)
  arkaplan: "#F3F8F8",
  kart: "#FFFFFF",
  kenarlik: "#E1E8EA",
  metin: "#1F2A37",
  metinSoluk: "#637381",
  cipArkaplan: "#E3F5F6",
  vurgu: "#E8541E", // bildirim zili
  basari: "#2E9E6B",
  hata: "#D64545",
} as const;

export const bosluk = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const yaricap = { sm: 10, md: 16, lg: 24, tam: 999 } as const;

export const yazi = {
  baslik: { fontSize: 24, fontWeight: "800" as const, color: renk.metin },
  altBaslik: { fontSize: 17, fontWeight: "700" as const, color: renk.metin },
  govde: { fontSize: 15, color: renk.metin },
  soluk: { fontSize: 13, color: renk.metinSoluk },
};
