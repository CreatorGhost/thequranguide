import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import type { ReactNode } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SURAH_INSIGHTS } from "@content/surah-insights";
import { spaced, surahInfo } from "@/lib/quran";
import { Button, IconButton } from "@/ui/kit";
import { Arabic, T, useColors } from "@/ui/theme";

function Section({ title, children }: { title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ paddingVertical: 28, borderTopWidth: 1, borderColor: c.line, gap: 12 }}>
      <T v="heading" accessibilityRole="header">{title}</T>
      {children}
    </View>
  );
}
const P = ({ children }: { children: ReactNode }) => <T c="soft" style={{ fontSize: 17, lineHeight: 28 }}>{children}</T>;
const Sub = ({ title, children }: { title: string; children: ReactNode }) => (
  <View style={{ marginTop: 8 }}>
    <T v="label" c="gold">{title}</T>
    <P>{children}</P>
  </View>
);

export default function Insight() {
  const n = Number(useLocalSearchParams<{ surah: string }>().surah);
  const c = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const x = SURAH_INSIGHTS[n];
  const info = surahInfo(n);
  if (!x || !info) return null;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: top, paddingHorizontal: 4 }}>
        <IconButton name="arrow-left" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottom + 32 }}>
        <View style={{ alignItems: "center", paddingBottom: 28 }}>
          <Arabic name size={48}>{info.name}</Arabic>
          <T v="title">{info.englishName}</T>
          <T v="small" c="muted" style={{ marginBottom: 20 }}>{x.historicalContext.period} · {info.numberOfAyahs} ayahs</T>
          <Button title="Read this surah" icon="book-open" onPress={() => router.push(`/read/${n}`)} />
        </View>

        <Section title="Historical context">
          <P>{x.historicalContext.background}</P>
          {!!x.historicalContext.occasionOfRevelation && <Sub title="Occasion of revelation">{x.historicalContext.occasionOfRevelation}</Sub>}
        </Section>
        <Section title="Who is Allah addressing?"><P>{x.audience}</P></Section>
        <Section title="Core message"><T v="meaning">{x.coreMessage.thesis}</T></Section>
        <Section title="How the surah flows">
          {x.sections.map((s) => <Sub key={s.verseRange + s.title} title={`${s.verseRange} · ${s.title}`}>{s.summary}</Sub>)}
        </Section>
        {x.stories.length > 0 && (
          <Section title="Stories">
            {x.stories.map((s) => (
              <View key={s.title} style={{ marginBottom: 12 }}>
                <T v="label" c="gold">{s.title} · {s.verseRange}</T>
                <P>{s.narrative}</P>
                <Sub title="Lesson">{s.lesson}</Sub>
              </View>
            ))}
          </Section>
        )}
        <Section title="Notable verses">
          {x.notableVerses.map((v) => (
            <View key={v.ayah} style={{ marginBottom: 20 }}>
              <T v="label" c="gold">Ayah {v.ayah}</T>
              <Arabic size={30} style={{ textAlign: "right" }}>{spaced(v.arabic)}</Arabic>
              <T v="meaning" style={{ marginVertical: 8 }}>{v.translation}</T>
              <Sub title="What the scholars say">{v.tafsirExcerpt}</Sub>
              <Sub title="The Arabic">{v.linguisticNote}</Sub>
              <Sub title="How to apply this">{v.practicalApplication}</Sub>
              <Sub title="Related hadith">{v.relatedHadith}</Sub>
            </View>
          ))}
        </Section>
        <Section title="Scholarly notes"><P>{x.scholarlyNotes}</P></Section>
        <Section title="Key vocabulary">
          {x.keyVocabulary.map((w) => (
            <View key={w.transliteration} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flex: 1 }}>
                  <T v="label">{w.transliteration}</T>
                  <T v="small" c="muted">{w.surfaceMeaning}</T>
                </View>
                <Arabic size={26}>{spaced(w.arabic)}</Arabic>
              </View>
              <P>{w.deeperMeaning}</P>
            </View>
          ))}
        </Section>
      </ScrollView>
    </View>
  );
}
