import { router } from "expo-router";
import { View } from "react-native";
import { getCuratedSurahNumbers } from "@content/surah-insights";
import { surahInfo } from "@/lib/quran";
import { Card, Screen } from "@/ui/kit";
import { Arabic, T } from "@/ui/theme";

export default function Insights() {
  return (
    <Screen title="Insights">
      <T c="soft" style={{ marginBottom: 20 }}>When a surah was revealed, who it speaks to, and what it asks of you.</T>
      <View style={{ gap: 16 }}>
        {getCuratedSurahNumbers().map((n) => (
          <Card key={n} onPress={() => router.push(`/insight/${n}`)} style={{ alignItems: "center", paddingVertical: 24 }}>
            <Arabic name size={40}>{surahInfo(n).name}</Arabic>
            <T v="heading">{surahInfo(n).englishName}</T>
            <T v="small" c="muted">{surahInfo(n).englishNameTranslation}</T>
          </Card>
        ))}
      </View>
      <T v="small" c="muted" style={{ marginTop: 24, textAlign: "center" }}>More guides are being written.</T>
    </Screen>
  );
}
