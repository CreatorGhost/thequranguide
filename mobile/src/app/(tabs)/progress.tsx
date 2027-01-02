import { View } from "react-native";
import { TOTAL_PAGES } from "@/lib/quran";
import { day, readDays, streak, useSettings } from "@/lib/settings";
import { Card, IconButton, Progress, Screen } from "@/ui/kit";
import { T, useColors } from "@/ui/theme";

export default function ProgressScreen() {
  const { s, set } = useSettings();
  const c = useColors();
  const read = Object.keys(s.pages).length;
  const today = Object.values(s.pages).filter((d) => d === day()).length;
  const days = readDays(s);
  const run = streak(days);
  const left = Math.ceil((TOTAL_PAGES - read) / s.goal);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });

  return (
    <Screen title="Progress">
      <Card style={{ gap: 12 }}>
        <T v="title">{read} <T c="muted">of {TOTAL_PAGES} pages</T></T>
        <Progress value={read / TOTAL_PAGES} />
        <T v="small" c="muted">{read === TOTAL_PAGES ? "You have completed the Quran." : `About ${left} days left at ${s.goal} pages a day`}</T>
      </Card>

      <View style={{ marginTop: 16 }}>
        <Card style={{ gap: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T v="label">{run ? `${run} day${run > 1 ? "s" : ""} in a row` : "Last 7 days"}</T>
            <T v="small" c="muted">{today} of {s.goal} pages today</T>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {week.map((d) => {
              const on = days.has(day(d));
              return (
                <View key={day(d)} style={{ alignItems: "center", gap: 6 }} accessible accessibilityLabel={`${d.toLocaleDateString("en", { weekday: "long" })}, ${on ? "read" : "not read"}`}>
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: on ? c.gold : c.raised }} />
                  <T v="small" c={day(d) === day() ? "gold" : "muted"}>{d.toLocaleDateString("en", { weekday: "narrow" })}</T>
                </View>
              );
            })}
          </View>
        </Card>
      </View>

      <View style={{ marginTop: 16 }}>
        <Card style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12 }}>
          <T v="label" style={{ flex: 1 }}>Daily goal</T>
          <IconButton name="minus" label="Fewer pages" onPress={() => set({ goal: Math.max(1, s.goal - 1) })} />
          <T v="label" style={{ minWidth: 72, textAlign: "center" }}>{s.goal} page{s.goal > 1 ? "s" : ""}</T>
          <IconButton name="plus" label="More pages" onPress={() => set({ goal: Math.min(60, s.goal + 1) })} />
        </Card>
      </View>
      <T v="small" c="muted" style={{ marginTop: 20 }}>Press the bookmark beside an ayah to save “Read till here” with the date and time. The pages you finished are counted here. Your progress stays on this phone.</T>
    </Screen>
  );
}
