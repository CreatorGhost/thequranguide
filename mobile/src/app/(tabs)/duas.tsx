import { useState } from "react";
import { BackHandler, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { DUA_CATEGORIES } from "@content/duas";
import { spaced } from "@/lib/quran";
import { Card, IconButton, Screen } from "@/ui/kit";
import { Arabic, T } from "@/ui/theme";

export default function Duas() {
  const [id, setId] = useState<string | null>(null);
  const cat = DUA_CATEGORIES.find((x) => x.id === id);

  useFocusEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (id ? (setId(null), true) : false));
    return () => sub.remove();
  });

  if (cat)
    return (
      <Screen key={cat.id} title={cat.name} right={<IconButton name="x" label="All duas" onPress={() => setId(null)} />}>
        <View style={{ gap: 16 }}>
          {cat.duas.map((d) => (
            <Card key={d.reference + d.arabic}>
              <Arabic size={28} style={{ textAlign: "right" }}>{spaced(d.arabic)}</Arabic>
              <T v="meaning" style={{ marginTop: 12 }}>{d.translation}</T>
              <T v="small" c="muted" style={{ marginTop: 8 }}>{d.reference}</T>
            </Card>
          ))}
        </View>
      </Screen>
    );

  return (
    <Screen title="Duas">
      <T c="soft" style={{ marginBottom: 20 }}>Supplications from the Quran, grouped by what you need.</T>
      <View style={{ gap: 12 }}>
        {DUA_CATEGORIES.map((x) => (
          <Card key={x.id} onPress={() => setId(x.id)} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <T v="label">{x.name}</T>
              <T v="small" c="muted">{x.description}</T>
            </View>
            <T v="small" c="gold">{x.duas.length}</T>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
