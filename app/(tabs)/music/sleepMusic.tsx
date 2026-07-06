

import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../../../context/ThemeContext"; // Import theme context

type TrackItem = {
  id: string;
  name: string;
  artist: string;
  duration: string;
  imageUrl: string;
  audioUrl: string;
};

const jamendoClientId = process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID || "demo";

const SleepMusicScreen: React.FC = () => {
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme();
  const [tracks, setTracks] = useState<TrackItem[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchMusic();
  }, []);

  const fetchMusic = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
      setLoading(true);
      const response = await fetch(
        `https://api.jamendo.com/v3.0/tracks/?client_id=${jamendoClientId}&format=jsonpretty&tags=meditation%20calm&limit=200`,
        { signal: controller.signal }
      );

      clearTimeout(timeoutId); // Clear timeout if request is successful

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json().catch(() => {
        throw new Error("Invalid JSON response");
      });

      if (!data.results || !Array.isArray(data.results)) {
        throw new Error("Unexpected API response format");
      }

      // Map API response correctly
      const mappedTracks: TrackItem[] = data.results.map((track: any) => ({
        id: track.id,
        name: track.name,
        artist: track.artist_name,
        duration: formatDuration(track.duration),
        imageUrl: `https://usercontent.jamendo.com/?type=album&id=${track.album_id}&width=300`,
        audioUrl: track.audio,
      }));

      setTracks(mappedTracks);
    } catch (error) {
      //console.error("Error fetching music tracks:", error);
      alert("Network error! Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  // Convert seconds to MM:SS format
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleNavigation = (track: TrackItem) => {
    // Pass track data to the music player
    router.push({
      pathname: "/(tabs)/music/musicPlayer",
      params: { track: JSON.stringify(track) },
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/dashboard")}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerText}>Meditation Music</Text>
      </View>

      {tracks && (
        <FlatList
          data={tracks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => handleNavigation(item)}>
              <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardArtist}>{item.artist}</Text>
                <Text style={styles.cardDuration}>{item.duration}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C1C4D",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerText: {
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
    marginRight: 100,
  },
  list: {
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "#2C2C72",
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  cardText: {
    marginLeft: 15,
    flex: 1,
  },
  cardTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cardArtist: {
    color: "#dcdcff",
    fontSize: 14,
    marginTop: 2,
  },
  cardDuration: {
    color: "#a9a9d0",
    fontSize: 12,
    marginTop: 5,
  },
});

export default SleepMusicScreen;
