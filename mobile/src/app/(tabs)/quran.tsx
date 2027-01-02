import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { JUZ } from "@content/juz";
import { markText } from "@content/reading";
import { useSettings } from "@/lib/settings";
import { SURAHS, surahInfo } from "@/lib/quran";
import { Segments, SurahRow } from "@/ui/kit";
import { FONT, T, useColors } from "@/ui/theme";

const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Finds "2:255", a surah number, or a name typed without its hyphens and apostrophes */
function find(q: string) {
  const ref = q.trim().match(/^(\d{1,3})\s*[: ]\s*(\d{1,3})$/);
  if (ref) {
    const s = surahInfo(+ref[1]);
    return s && +ref[2] >= 1 && +ref[2] <= s.numberOfAyahs ? [{ n: s.number, ayah: +ref[2] }] : [];
  }
  const p = plain(q);
  return SURAHS.filter((s) => !q.trim() || String(s.number) === q.trim() || (p && (plain(s.englishName).includes(p) || plain(s.englishNameTranslation).includes(p))) || s.name.includes(q.trim())).map((s) => ({ n: s.number, ayah: 0 }));
}

export default function QuranIndex() {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  const { marks } = useSettings().s;
  const [tab, setTab] = useState<"surah" | "juz">("surah");
  const [q, setQ] = useState("");
  const rows = useMemo(() => find(q), [q]);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: top + 12 }}>
      <View style={{ paddingHorizontal: 20, gap: 16, paddingBottom: 12 }}>
        <T v="title" accessibilityRole="header" style={{ minHeight: 48 }}>Quran</T>
        <Segments value={tab} onChange={setTab} options={[["surah", "Surah"], ["juz", "Para"]]} />
        {tab === "surah" && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, borderRadius: 12, paddingHorizontal: 14 }}>
            <Feather name="search" size={18} color={c.muted} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Surah name, or 2:255"
              placeholderTextColor={c.muted}
              accessibilityLabel="Find a surah or ayah"
              autoCorrect={false}
              style={{ flex: 1, minHeight: 48, fontFamily: FONT.ui, fontSize: 16, color: c.text }}
            />
          </View>
        )}
      </View>
      {tab === "surah" ? (
        <FlatList
          data={rows}
          keyExtractor={(r) => String(r.n)}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          renderItem={({ item }) => (
            <SurahRow n={item.n} note={item.ayah ? `Ayah ${item.ayah}` : marks[item.n] && markText(item.n, marks[item.n])} highlight={!item.ayah && !!marks[item.n]} onPress={() => router.push(`/read/${item.n}${item.ayah ? `?ayah=${item.ayah}` : ""}`)} />
          )}
          ListEmptyComponent={<T c="muted" style={{ padding: 20 }}>Nothing matches “{q}”.</T>}
        />
      ) : (
        <FlatList
          data={JUZ}
          keyExtractor={(j) => String(j.number)}
          renderItem={({ item: j }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/read/${j.startSurah}?ayah=${j.startAyah}`)}
              android_ripple={{ color: c.tint }}
              style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 76, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: c.line }}
            >
              <T v="label" c="gold" style={{ width: 32, textAlign: "center" }}>{j.number}</T>
              <View>
                <T v="label">Para {j.number}</T>
                <T v="small" c="muted">Starts at {surahInfo(j.startSurah).englishName} {j.startSurah}:{j.startAyah}</T>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
