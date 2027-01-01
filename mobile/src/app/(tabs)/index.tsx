import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { getCuratedSurahNumbers } from "@content/surah-insights";
import { BISMILLAH, surahInfo } from "@/lib/quran";
import { day, useSettings } from "@/lib/settings";
import { DisplaySheet } from "@/ui/DisplaySheet";
import { Button, Card, IconButton, Progress, Screen } from "@/ui/kit";
import { Arabic, T } from "@/ui/theme";

const POPULAR = [36, 67, 18, 55];

export default function Home() {
  const { s } = useSettings();
  const [display, setDisplay] = useState(false);
  const last = s.last ?? { surah: 1, ayah: 1 };
  const info = surahInfo(last.surah);
  const today = Object.values(s.pages).filter((d) => d === day()).length;

  return (
    <Screen title="The Quran Guide" right={<IconButton name="sliders" label="Text size and theme" onPress={() => setDisplay(true)} />}>
      <Card style={{ alignItems: "center", paddingVertical: 28 }}>
        <Arabic size={26} style={{ textAlign: "center" }}>{BISMILLAH}</Arabic>
        <Arabic name size={44} style={{ textAlign: "center", marginTop: 4 }}>{info.name}</Arabic>
        <T v="heading">{info.englishName}</T>
        <T v="small" c="muted" style={{ marginBottom: 20 }}>
          {s.last ? `Ayah ${last.ayah} of ${info.numberOfAyahs}` : `${info.englishNameTranslation} · ${info.numberOfAyahs} ayahs`}
        </T>
        <Button title={s.last ? "Continue reading" : "Start reading"} icon="book-open" onPress={() => router.push(`/read/${last.surah}?ayah=${last.ayah}`)} />
      </Card>

      <View style={{ marginTop: 20 }}>
        <Card onPress={() => router.push("/progress")} style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T v="label">Today</T>
            <T v="small" c="muted">{today} of {s.goal} pages</T>
          </View>
          <Progress value={today / s.goal} />
        </Card>
      </View>

      <T v="heading" accessibilityRole="header" style={{ marginTop: 32, marginBottom: 12 }}>Often read</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {POPULAR.map((n) => (
          <View key={n} style={{ flexBasis: "47%", flexGrow: 1 }}>
            <Card onPress={() => router.push(`/read/${n}`)} style={{ padding: 16 }}>
              <Arabic name size={26} style={{ textAlign: "left" }}>{surahInfo(n).name}</Arabic>
              <T v="label">{surahInfo(n).englishName}</T>
              <T v="small" c="muted">{surahInfo(n).englishNameTranslation}</T>
            </Card>
          </View>
        ))}
      </View>

      <T v="heading" accessibilityRole="header" style={{ marginTop: 32 }}>Understand a surah</T>
      <T c="soft" style={{ marginBottom: 12 }}>Its story and message, in plain words.</T>
      <View style={{ gap: 12 }}>
        {getCuratedSurahNumbers().map((n) => (
          <Card key={n} onPress={() => router.push(`/insight/${n}`)} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 14 }}>
            <View style={{ flex: 1 }}>
              <T v="label">{surahInfo(n).englishName}</T>
              <T v="small" c="muted">{surahInfo(n).englishNameTranslation}</T>
            </View>
            <Arabic name size={26}>{surahInfo(n).name}</Arabic>
          </Card>
        ))}
      </View>
      <DisplaySheet open={display} onClose={() => setDisplay(false)} />
    </Screen>
  );
}
