import React, { useRef, useMemo, useCallback, useEffect, useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  Animated,
  ActivityIndicator,
} from "react-native";
import { BlurView } from "expo-blur";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useTheme } from "../context/ThemeContext";
import axios from "axios";
//import { QUOTES_X_API_KEY } from "@env";
import { supabase } from "../lib/supabase";

const Sleep1Image = require("../assets/images/Music2.png");
const DoctorImage = require("../assets/images/Music3.png");
const HobbyImage = require("../assets/images/Music2.png");
const ExerciseImage = require("../assets/images/Music3.png");
const MusicImage = require("../assets/images/Music2.png");
const jamendoClientId = process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID || "demo";

const { width, height } = Dimensions.get("window");

type ItemData = {
  id: string;
  image: any;
  description: string;
  charges: string;
};

type MusicItemData = ItemData & {
  audioUrl?: string;
  artist?: string;
  duration?: string;
  imageUrl?: string;
};

type TrackItem = {
  id: string;
  name: string;
  artist: string;
  duration: string;
  imageUrl: string;
  audioUrl: string;
};

type ScrollPositions = {
  services: number;
  exercises: number;
  music: number;
  therapist: number;
};

export default function DashboardScreen() {
  const router = useRouter();
  const { isDarkTheme, theme, toggleTheme } = useTheme();
  const [quotes, setQuotes] = useState<{ q: string; a: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [musicLoading, setMusicLoading] = useState<boolean>(true);
  const [user, setUser] = useState<{ full_name: string } | null>(null);
  const [firstName, setFirstName] = useState<string>("Guest");
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [personalizedMusicData, setPersonalizedMusicData] = useState<MusicItemData[]>([]);

  const [scrollPositions, setScrollPositions] = useState<ScrollPositions>({
    services: 0,
    exercises: 0,
    music: 0,
    therapist: 0,
  });

  const scrollY = useRef(new Animated.Value(0)).current;

  const exercisesRef = useRef<FlatList<ItemData>>(null);
  const musicRef = useRef<FlatList<MusicItemData>>(null);
  const therapistRef = useRef<FlatList<ItemData>>(null);
  

  // Function to determine music tags based on assessment results
  const determineMusicTags = async (profileId: string): Promise<string> => {
    try {
      // Fetch the user's assessment results from your database
      const { data: results, error } = await supabase
        .from('assessment_results')
        .select(`
          question_id,
          selected_value,
          assessment_questions(question_text)
        `)
        .eq('profile_id', profileId);
        
      if (error) throw error;
      
      if (!results || results.length === 0) {
        // Return default tags if no assessment results
        return 'calm';
      }
      
      // Calculate average score
      const totalScore = results.reduce((sum, result) => sum + result.selected_value, 0);
      const avgScore = totalScore / results.length;
      
      // Map average scores to music tags
      if (avgScore <= 2) {
        // Lower scores might indicate need for uplifting music
        return 'positive';
      } else if (avgScore <= 3) {
        // Medium scores might indicate balanced music
        return 'relaxing';
      } else {
        // Higher scores might indicate preference for calming music
        return 'calm';
      }
    } catch (error) {
      console.error('Error determining music tags:', error);
      return 'calm'; // Default fallback
    }
  };

  // Format seconds to MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Fetch personalized music tracks
  const fetchMusic = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
      setMusicLoading(true);
      
      // Get the current user's profile ID
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const profileId = authUser?.id;
      
      // Default to demo tags if no profile
      let musicTags = 'meditation calm'; 
      
      if (profileId) {
        // Get personalized music tags based on assessment results
        musicTags = await determineMusicTags(profileId);
      }
      
      // Encode the tags for URL
      const encodedTags = encodeURIComponent(musicTags);
      
      console.log("Fetching music with tags:", musicTags);
      
      const response = await fetch(
        `https://api.jamendo.com/v3.0/tracks/?client_id=${jamendoClientId}&format=jsonpretty&tags=${encodedTags}&limit=10`,
        { signal: controller.signal }
      );

      clearTimeout(timeoutId); // Clear timeout if request is successful

      if (!response.ok) {
        throw new Error(`API responded with status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.results || !Array.isArray(data.results)) {
        console.error("Unexpected API response format:", data);
        throw new Error("Unexpected API response format");
      }

      console.log(`Received ${data.results.length} tracks from API`);

      // Map API response correctly
      const mappedTracks: TrackItem[] = data.results.map((track: any) => ({
        id: track.id || String(Math.random()),
        name: track.name || "Unknown Track",
        artist: track.artist_name || "Unknown Artist",
        duration: formatDuration(track.duration || 0),
        imageUrl: track.album_id ? 
          `https://usercontent.jamendo.com/?type=album&id=${track.album_id}&width=300` : 
          null,
        audioUrl: track.audio || "",
      }));

      setTracks(mappedTracks);
      
      // Convert to format for FlatList with fallback images
      const musicDataItems: MusicItemData[] = mappedTracks.map((track) => ({
        id: track.id,
        image: track.imageUrl ? { uri: track.imageUrl } : MusicImage,
        description: track.name,
        charges: track.artist,
        audioUrl: track.audioUrl,
        artist: track.artist,
        duration: track.duration,
        imageUrl: track.imageUrl,
      }));
      
      console.log(`Prepared ${musicDataItems.length} items for music data`);
      setPersonalizedMusicData(musicDataItems);
    } catch (error) {
      console.error("Error fetching music tracks:", error);
      // Use default music data if API fails
      setPersonalizedMusicData(musicData);
    } finally {
      setMusicLoading(false);
    }
  };

  useEffect(() => {
    async function getUserProfile() {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        
        if (authUser) {
          const { data, error } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', authUser.id)
            .single();
            
          if (error) {
            console.error('Error fetching user profile:', error);
          } else if (data) {
            setUser(data);
            
            if (data.full_name) {
              const names = data.full_name.trim().split(' ');
              setFirstName(names[0]);
            }
          }
        }
      } catch (error) {
        console.error('Error getting user:', error);
      }
    }
    
    getUserProfile();
    fetchMusic(); // Fetch personalized music
  }, []);

  useEffect(() => { fetchQuotes(); }, []);
  
  const fetchQuotes = async () => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    try {
      setLoading(true);
      clearTimeout(timeoutId);
      setQuotes([{ q: "Life is what happens when you're busy making other plans.", a: "John Lennon" }]);
    } catch (error) {
      console.error("Error fetching quotes:", error);
    } finally { 
      setLoading(false); 
    }
    
    return () => {
      isMounted = false;
    };
  };
  
  const backgroundColor = useMemo(
    () => isDarkTheme ? "#1C1C4D" : "#94cef7",
    [isDarkTheme]
  );

  // Changed from "services" to "therapists"
  const therapists: ItemData[] = useMemo(
    () => [
      {
        id: "1",
        image: Sleep1Image,
        description: "No upcoming session",
        charges: "$50/session",
      },
    ],
    []
  );

  const exercises: ItemData[] = useMemo(
    () => [
      {
        id: "1",
        image: ExerciseImage,
        description: "Morning Stretches",
        charges: "5 minutes",
      },
      {
        id: "2",
        image: ExerciseImage,
        description: "Breathing Exercises",
        charges: "10 minutes",
      },
      {
        id: "3",
        image: ExerciseImage,
        description: "Light Yoga",
        charges: "15 minutes",
      },
      {
        id: "4",
        image: ExerciseImage,
        description: "Mindful Walking",
        charges: "20 minutes",
      },
    ],
    []
  );

  const musicData: ItemData[] = useMemo(
    () => [
      {
        id: "1",
        image: MusicImage,
        description: "Relaxing Piano",
        charges: "30 minutes",
      },
      {
        id: "2",
        image: MusicImage,
        description: "Nature Sounds",
        charges: "45 minutes",
      },
      {
        id: "3",
        image: MusicImage,
        description: "Meditation Music",
        charges: "60 minutes",
      },
      {
        id: "4",
        image: MusicImage,
        description: "Sleep Sounds",
        charges: "8 hours",
      },
    ],
    []
  );
    

  const renderIconsContainer = useCallback(() => (
    <View style={styles.iconsContainer}>
      <TouchableOpacity onPress={() => router.push("/(tabs)/SOS")}>
        <BlurView intensity={10} style={styles.SOSglassCircle} tint="light">
          <Text style={styles.sos}>SOS</Text>
        </BlurView>
      </TouchableOpacity>
      <TouchableOpacity onPress={toggleTheme}>
        <BlurView intensity={10} style={styles.glassCircle} tint="light">
          <Feather name={isDarkTheme ? "sun" : "moon"} size={22} color={theme.buttonText} />
        </BlurView>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => router.push("/chatbot")}
        style={styles.chatbotButton}
      >
        <BlurView intensity={10} style={[styles.glassCircle, { zIndex: 10 }]} tint="light">
          <AntDesign name="aliwangwang" size={22} color={theme.buttonText} />
        </BlurView>
      </TouchableOpacity>
    </View>
  ), [isDarkTheme, theme.buttonText, router, toggleTheme]);

  // Basic item renderer
  const renderItem = useCallback(({ item, index }: { item: ItemData; index: number }) => {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Image source={item.image} style={styles.image} />
        <View style={styles.servicesText}>
          <Text style={[styles.description, { color: theme.text }]}>{item.description}</Text>
          <Text style={[styles.charges, { color: theme.secondary }]}>{item.charges}</Text>
        </View>
      </View>
    );
  }, [theme]);
  
  // Therapist item renderer with Book a Session button
  const renderTherapistItem = useCallback(({ item, index }: { item: ItemData; index: number }) => {
    return (
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <Image source={item.image} style={styles.image} />
        <View style={styles.servicesText}>
          <Text style={[styles.description, { color: theme.text }]}>{item.description}</Text>
          <Text style={[styles.charges, { color: theme.secondary }]}>{item.charges}</Text>
          <TouchableOpacity 
            style={styles.bookButton}
            onPress={() => router.push("/therapistList")}
          >
            <Text style={styles.bookButtonText}>Book a session</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [theme, router]);
  
  // Music item renderer with navigation to music player
  const renderMusicItem = useCallback(({ item, index }: { item: MusicItemData; index: number }) => {
    const handleMusicNavigation = () => {
      // Make sure we have valid data or defaults before navigating
      const track: TrackItem = {
        id: item.id || String(Math.random()),
        name: item.description || "Unknown Track",
        artist: item.artist || item.charges || "Unknown Artist",
        duration: item.duration || "3:30",
        imageUrl: item.imageUrl || "",
        audioUrl: item.audioUrl || "",
      };
      
      console.log("Navigating to music player with track:", track);
      
      router.push({
        pathname: "/(tabs)/music/musicPlayer",
        params: { track: JSON.stringify(track) },
      });
    };
    
    // Use a default image if imageUrl is empty
    const imageSource = item.imageUrl ? { uri: item.imageUrl } : item.image;
    
    return (
      <TouchableOpacity onPress={handleMusicNavigation}>
        <View style={[styles.card, { backgroundColor: theme.card }]}>
          <Image 
            source={imageSource} 
            style={styles.image}
            defaultSource={MusicImage} // Fallback image
          />
          <View style={styles.servicesText}>
            <Text style={[styles.description, { color: theme.text }]}>{item.description}</Text>
            <Text style={[styles.charges, { color: theme.secondary }]}>{item.artist || item.charges}</Text>
              {item.duration && (
                <Text style={[styles.duration, { color: theme.secondary }]}>{item.duration}</Text>
              )}
            </View>
        </View>
      </TouchableOpacity>
    );
  }, [theme, router]);

  const scrollFlatList = (ref: React.RefObject<FlatList<ItemData | MusicItemData>>, listName: keyof ScrollPositions) => {
    if (ref && ref.current) {
      const cardWidth = width * 0.8 + 20;
      const newPosition = scrollPositions[listName] + cardWidth;
      
      setScrollPositions(prev => ({
        ...prev,
        [listName]: newPosition
      }));
      
      ref.current.scrollToOffset({ offset: newPosition, animated: true });
    }
  };

  // Custom render section for therapist to center the card
  const renderTherapistSection = useCallback(() => (
    <>
      <View style={styles.servicesContainer}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>My Therapist</Text>
      </View>
      <View style={styles.therapistCardContainer}>
        {therapists.map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: theme.card }]}>
            <Image source={item.image} style={styles.image} />
            <View style={styles.servicesText}>
              <Text style={[styles.description, { color: theme.text }]}>{item.description}</Text>
              <Text style={[styles.charges, { color: theme.secondary }]}>{item.charges}</Text>
              <TouchableOpacity 
                style={styles.bookButton}
                onPress={() => router.push("/therapistList")}
              >
                <Text style={styles.bookButtonText}>Book a session</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </>
  ), [theme, router, therapists]);

  const renderSection = useCallback(
    (
      title: string,
      flatListRef: React.RefObject<FlatList<ItemData | MusicItemData>> | null,
      listName: keyof ScrollPositions | null,
      data: ItemData[] | MusicItemData[] | null = null,
      navigateTo: (() => void) | null = null,
      customRenderItem: any = null,
      isLoading: boolean = false
    ) => (
      <>
        <View style={styles.servicesContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
          {data && flatListRef && listName ? (
            <TouchableOpacity onPress={() => scrollFlatList(flatListRef, listName)}>
              {/* <BlurView intensity={10} style={styles.glassCircle} tint="light">
                <MaterialIcons name="arrow-right-alt" size={20} color={theme.buttonText} />
              </BlurView> */}
            </TouchableOpacity>
          ) : navigateTo && (
            <TouchableOpacity onPress={navigateTo}>
              <BlurView intensity={10} style={styles.glassCircle} tint="light">
                <MaterialIcons name="arrow-right-alt" size={20} color={theme.buttonText} />
              </BlurView>
            </TouchableOpacity>
          )}
        </View>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : data && flatListRef && listName && (
          <FlatList
            ref={flatListRef as any}
            data={data}
            renderItem={customRenderItem || renderItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
            onScroll={(e) => {
              const position = e.nativeEvent.contentOffset.x;
              setScrollPositions(prev => ({
                ...prev,
                [listName]: position
              }));
            }}
            scrollEventThrottle={16}
          />
        )}
      </>
    ),
    [theme, renderItem, scrollPositions]
  );
  
  const renderTestRectangles = useCallback(() => (
    <View style={styles.testRectanglesContainer}>
      <TouchableOpacity 
        style={[styles.testRectangle, { backgroundColor: isDarkTheme ? '#3a3a8c' : '#5ab1f0' }]}
        onPress={() => router.push("/BAI")}
      >
        <Text style={styles.testRectangleText}>BAISS test</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.testRectangle, { backgroundColor: isDarkTheme ? '#3a3a8c' : '#5ab1f0' }]}
        onPress={() => router.push("/DASS")}
      >
        <Text style={styles.testRectangleText}>DAIS test</Text>
      </TouchableOpacity>
    </View>
  ), [isDarkTheme, router]);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar barStyle={isDarkTheme ? "light-content" : "dark-content"} backgroundColor={theme.background} />
        <Animated.ScrollView
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: false,
          })}
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <View style={styles.topBar}>
            <View style={styles.greetingContainer}>
              <Text style={[styles.greeting, { color: theme.text }]} numberOfLines={1} ellipsizeMode="tail">
                Hi, {firstName}!
              </Text>
            </View>
            {renderIconsContainer()}
          </View>

          <View style={styles.textContainer}>
            <Text style={[styles.text, { color: theme.text }]}>Digital Care for</Text>
            <Text style={[styles.text, { color: theme.text }]}>your health</Text>
          </View>

          <View style={[styles.separator, { backgroundColor: theme.border }]} />
          
          {quotes.length > 0 && (
            <View style={styles.quoteContainer}>
              <Text style={[styles.quoteText, { color: theme.text }]}>{quotes[0].q}</Text>
              <Text style={[styles.quoteAuthor, { color: theme.secondary }]}>- {quotes[0].a}</Text>
            </View>
          )}

          {renderTestRectangles()}
          
          {/* Using custom therapist section with centered card */}
          {renderTherapistSection()}
          
          <View style={styles.recommendedContainer}>
            <Text style={[styles.recommendedTitle, { color: theme.text }]}>Recommended for you</Text>
          </View>
          
          {renderSection("Exercises", exercisesRef, "exercises", exercises)}
          {renderSection(
            "Personalized Music", 
            musicRef, 
            "music", 
            personalizedMusicData.length > 0 ? personalizedMusicData : musicData,
            () => router.push("/(tabs)/music/musicPlayer"),
            renderMusicItem,
            musicLoading
          )}
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    zIndex: 5,
  },
  greetingContainer: {
    flex: 1,
    maxWidth: '60%',
    marginRight: 10,
  },
  textContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  text: {
    color: "white",
    fontSize: 30,
    fontWeight: "500",
  },
  greeting: {
    fontSize: 30,
    color: "white",
    fontWeight: "400",
  },
  iconsContainer: {
    flexDirection: "row",
    zIndex: 5,
    flexShrink: 0,
  },
  chatbotButton: {
    zIndex: 10,
  },
  glassCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    marginLeft: 10,
    zIndex: 5,
  },
  separator: {
    height: 1,
    backgroundColor: "white",
    marginVertical: 10,
  },
  servicesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginVertical: 10,
  },
  sectionTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "500",
  },
  flatListContent: {
    paddingHorizontal: 10,
  },
  // New container for centered therapist card
  therapistCardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    width: '100%',
  },
  card: {
    flexDirection: "row",
    borderRadius: 20,
    marginHorizontal: 10,
    padding: 10,
    width: width * 0.8,
    height: height * 0.2,
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 7,
  },
  image: {
    width: width * 0.2,
    height: height * 0.15,
    borderRadius: 10,
    marginRight: 10,
  },
  servicesText: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  charges: {
    fontSize: 14,
    color: "#2b3d4d",
  },
  duration: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  sos: {
    fontSize: 18,
    color: "white",
  },
  SOSglassCircle: {
    width: 70,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    marginLeft: 10,
    zIndex: 5,
  },
  quoteContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  quoteText: {
    fontSize: 18,
    fontStyle: "italic",
    textAlign: "center",
  },
  quoteAuthor: {
    fontSize: 16,
    textAlign: "right",
    marginTop: 10,
  },
  testRectanglesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    marginVertical: 15,
  },
  testRectangle: {
    width: width * 0.45,
    height: 80,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  testRectangleText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  recommendedContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginTop: 10,
  },
  recommendedTitle: {
    color: "white",
    fontSize: 28,
    fontWeight: "600",
  },
  loadingContainer: {
    height: height * 0.2,
    justifyContent: "center",
    alignItems: "center",
  },
  // New styles for the Book a Session button
  bookButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  bookButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  },
});
