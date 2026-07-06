import React from "react";
import { Text } from "react-native";
import { useFonts } from "expo-font";
import { RockSalt_400Regular } from "@expo-google-fonts/rock-salt";
import AppLoading from "expo-app-loading";

export default function App() {
  const [fontsLoaded] = useFonts({
    RockSalt: RockSalt_400Regular,
  });

  if (!fontsLoaded) {
    return <AppLoading />;
  }

  return (
    <Text style={{ fontFamily: "RockSalt", fontSize: 24 }}>
      Hello, Rock Salt!
    </Text>
  );
}
