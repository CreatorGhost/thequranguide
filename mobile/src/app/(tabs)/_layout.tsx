import Feather from "@expo/vector-icons/Feather";
import { Tabs } from "expo-router";
import type { IconName } from "@/ui/kit";
import { FONT, useColors } from "@/ui/theme";

const TABS: [string, string, IconName][] = [
  ["index", "Home", "home"],
  ["quran", "Quran", "book-open"],
  ["insights", "Insights", "compass"],
  ["duas", "Duas", "heart"],
  ["progress", "Progress", "check-circle"],
];

export default function TabLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.gold,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, elevation: 0 },
        tabBarLabelStyle: { fontFamily: FONT.uiMedium, fontSize: 12 },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarAccessibilityLabel: title, tabBarIcon: ({ focused }) => <Feather name={icon} size={22} color={focused ? c.gold : c.muted} /> }} />
      ))}
    </Tabs>
  );
}
