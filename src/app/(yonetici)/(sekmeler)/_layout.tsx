import { Tabs } from "expo-router";
import { sekmeSecenekleri } from "@/components/sekmeSecenekleri";
import { sekmeSimgesi } from "@/components/sekmeSimgesi";

// Yönetici alt çubuğu: Panel · Servis emirleri · Yönetim · Profil
export default function YoneticiSekmeleri() {
  return (
    <Tabs screenOptions={sekmeSecenekleri}>
      <Tabs.Screen name="panel" options={{ title: "Panel", tabBarIcon: sekmeSimgesi("view-dashboard-outline") }} />
      <Tabs.Screen name="talepler" options={{ title: "Servis emirleri", tabBarIcon: sekmeSimgesi("clipboard-list-outline") }} />
      <Tabs.Screen name="yonetim" options={{ title: "Yönetim", tabBarIcon: sekmeSimgesi("cog-outline") }} />
      <Tabs.Screen name="profil" options={{ title: "Profil", tabBarIcon: sekmeSimgesi("account-outline") }} />
    </Tabs>
  );
}
