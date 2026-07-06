import React, { useMemo, useCallback, useState, useEffect } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "../../../context/ThemeContext";
import { Audio } from "expo-av";

enum AudioLoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  LOADED = 'LOADED',
  ERROR = 'ERROR'
}

interface Track {
  audioUrl: string;
  imageUrl: string;
  title: string;
  artist?: string;
  sound?: Audio.Sound;
}

const MusicPlayer = () => {
  const router = useRouter();
  const { track } = useLocalSearchParams();
  const parsedTrack = useMemo(() => track ? JSON.parse(track as string) : null, [track]);
  const { theme } = useTheme();

  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [audioState, setAudioState] = useState<{
    loadingState: AudioLoadingState;
    isPlaying: boolean;
    duration: number;
    position: number;
    error: string | null;
  }>({
    loadingState: AudioLoadingState.IDLE,
    isPlaying: false,
    duration: 0,
    position: 0,
    error: null
  });

  useEffect(() => {
    let loadTimeout: NodeJS.Timeout;

    const loadAudioWithTimeout = async () => {
      setAudioState(prev => ({
        ...prev,
        loadingState: AudioLoadingState.LOADING,
        error: null
      }));

      try {
        loadTimeout = setTimeout(() => {
          throw new Error("Sound loading timed out");
        }, 30000);

        const { status } = await Audio.requestPermissionsAsync();
        if (status !== "granted") {
          throw new Error("Audio permission not granted");
        }

        await loadSound(parsedTrack?.audioUrl);
        clearTimeout(loadTimeout);
      } catch (error) {
        clearTimeout(loadTimeout);
        handleLoadError(error);
      }
    };

    if (parsedTrack?.audioUrl) {
      loadAudioWithTimeout();
    }

    return () => {
      clearTimeout(loadTimeout);
      unloadSound();
    };
  }, [parsedTrack]);

  const loadSound = async (url?: string) => {
    if (!url) {
      throw new Error("No audio URL provided");
    }

    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: false },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setAudioState(prev => ({
        ...prev,
        loadingState: AudioLoadingState.LOADED,
        isPlaying: false,
        error: null
      }));

      await newSound.playAsync();
    } catch (error) {
      handleLoadError(error);
    }
  };

  const handleLoadError = (error: any) => {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    setAudioState(prev => ({
      ...prev,
      loadingState: AudioLoadingState.ERROR,
      error: errorMessage
    }));

    Alert.alert(
      "Audio Loading Error", 
      "Unable to load audio. Please try again or choose another track.",
      [{ text: "OK", onPress: () => router.replace("/(tabs)/music/sleepMusic") }]
    );

    console.error("Audio loading error:", errorMessage);
  };

  const unloadSound = async () => {
    //console.log("Sound in unloadSound",sound);
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }
      
      setSound(null);
      setAudioState({
        loadingState: AudioLoadingState.IDLE,
        isPlaying: false,
        duration: 0,
        position: 0,
        error: null
      });
    } catch (error) {
      console.error("Error unloading sound:", error);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setAudioState(prev => ({
        ...prev,
        duration: status.durationMillis || 0,
        position: status.positionMillis || 0,
        isPlaying: status.isPlaying
      }));
    }
  };

  const handlePlayPause = async () => {
    if (!sound || audioState.loadingState !== AudioLoadingState.LOADED) return;
    try {
      audioState.isPlaying 
        ? await sound.pauseAsync() 
        : await sound.playAsync();
    } catch (error) {
      console.error("Playback toggle error:", error);
    }
  };
;

  // Updated handleBackPress to include 'sound' in its dependencies so it uses the latest value
  const handleBackPress = useCallback(async () => {
    //console.log("Sound in handle back press", sound);
    try {
      await unloadSound();
      router.replace("/(tabs)/music/sleepMusic");
    } catch (error) {
      console.error("Error during back navigation:", error);
      router.replace("/(tabs)/music/sleepMusic");
    }
  }, [router, sound]);

  const handleSkipBack = async () => {
    if (sound) await sound.setPositionAsync(0);
  };

  const handleSkipForward = async () => {
    if (sound) {
      const newPos = audioState.position + 15000;
      if (newPos < audioState.duration) await sound.setPositionAsync(newPos);
    }
  };

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = ((millis % 60000) / 1000).toFixed(0);
    return `${minutes}:${Number(seconds) < 10 ? "0" : ""}${seconds}`;
  };

  if (audioState.loadingState === AudioLoadingState.LOADING) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.text} />
        <Text style={{ color: theme.text, marginTop: 10 }}>Loading audio...</Text>
      </View>
    );
  }

  if (audioState.loadingState === AudioLoadingState.ERROR) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'red', textAlign: 'center' }}>
          {audioState.error || "Failed to load audio"}
        </Text>
        <TouchableOpacity onPress={() => router.replace("/(tabs)/music/sleepMusic")}>
          <Text style={{ color: theme.text, marginTop: 10 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progress = audioState.duration 
    ? (audioState.position / audioState.duration) * 100 
    : 0;

  return ( 
    <View style={[styles.container, { backgroundColor: theme.background }]}> 
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.imageContainer}>
        <Image source={{ uri: parsedTrack?.imageUrl }} style={styles.image} />
      </View>

      <Text style={[styles.title, { color: theme.text }]}>{parsedTrack?.title}</Text>
      <Text style={[styles.subtitle, { color: theme.border }]}>{parsedTrack?.artist || "SLEEP MUSIC"}</Text>

      <View style={[styles.progressBarContainer, { backgroundColor: theme.inputText }]}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>
      <View style={styles.timeContainer}>
        <Text style={[styles.time, { color: theme.border }]}>{formatTime(audioState.position)}</Text>
        <Text style={[styles.time, { color: theme.border }]}>{formatTime(audioState.duration)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={handleSkipBack}>
          <Ionicons name="play-skip-back" size={32} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handlePlayPause}>
          <Ionicons name={audioState.isPlaying ? "pause" : "play"} size={40} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSkipForward}>
          <Ionicons name="play-skip-forward" size={32} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 40,
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  image: {
    width: 300,
    height: 300,
    borderRadius: 10,
  },
  title: {
    fontSize: 22,
    textAlign: "center",
    marginTop: 10,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  progressBarContainer: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginHorizontal: 20,
    marginBottom: 10,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "white",
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginBottom: 20,
  },
  time: {
    fontSize: 14,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    marginTop: 20,
  },
});

export default MusicPlayer;

