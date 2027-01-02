import { Amiri_400Regular } from "@expo-google-fonts/amiri/400Regular";
import { EBGaramond_500Medium } from "@expo-google-fonts/eb-garamond/500Medium";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import Feather from "@expo/vector-icons/Feather";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AudioProvider } from "@/lib/audio";
import { SettingsProvider, useSettings } from "@/lib/settings";
import { useColors } from "@/ui/theme";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fonts, fontError] = useFonts({
    Quran: require("../../assets/fonts/quran.ttf"),
    Amiri: Amiri_400Regular, // Arabic digits: the Quran font draws them blank
    Garamond: EBGaramond_500Medium,
    Inter: Inter_400Regular,
    InterMedium: Inter_500Medium,
    ...Feather.font, // the bookmark inside the Arabic text
  });
  const [ready, setReady] = useState(false);
  const show = ready && (fonts || !!fontError);

  useEffect(() => { if (show) SplashScreen.hideAsync(); }, [show]);

  return (
    <SafeAreaProvider>
      <SettingsProvider onReady={() => setReady(true)}>
        <AudioProvider>{show && <Nav />}</AudioProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function Nav() {
  const c = useColors();
  const { s } = useSettings();
  return (
    <>
      <StatusBar style={s.theme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
    </>
  );
}
