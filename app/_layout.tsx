//
import { ThemeProvider } from "../context/ThemeContext";
import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{ title: "login", headerShown: false }}
        />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="dashboard" options={{ headerShown: false }} />
       
        <Stack.Screen name="assessment" options={{ headerShown: false }} />
        <Stack.Screen name="emergencyContact" options={{ headerShown: false }} />
        <Stack.Screen name="therapistView" options={{ headerShown: false }} />
        <Stack.Screen
          name="therapistApplication"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="chatbot" options={{ headerShown: false }} />
        <Stack.Screen name="h_calendar" options={{ headerShown: false }} />

        <Stack.Screen name="forgotPassword" options={{ headerShown: false }} />
        <Stack.Screen name="therapistDashboard" options={{ headerShown: false }} />
        <Stack.Screen name="therapistList" options={{ headerShown: false }} />
        <Stack.Screen name="therapistInfo" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" options={{ headerShown: false }} />
        <Stack.Screen name="video-call-screen" options={{ headerShown: false }} />
        
      </Stack>
    </ThemeProvider>
  );
}
