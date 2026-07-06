import { Tabs } from "expo-router";
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from "@expo/vector-icons";
import { View } from "react-native";
import React from "react";

export default function TabLayout() {
  // Create a custom tab bar component to handle equal spacing
  const TabBarIcon = (props: {
    name: React.ComponentProps<typeof Ionicons>["name"] | React.ComponentProps<typeof MaterialCommunityIcons>["name"] | React.ComponentProps<typeof FontAwesome5>["name"];
    color: string;
    size: number;
    fontFamily: "Ionicons" | "MaterialCommunityIcons" | "FontAwesome5";
  }) => {
    const { name, color, size, fontFamily } = props;
    
    if (fontFamily === "Ionicons") {
      return <Ionicons name={name as any} size={size} color={color} />;
    } else if (fontFamily === "MaterialCommunityIcons") {
      return <MaterialCommunityIcons name={name as any} size={size} color={color} />;
    } else {
      return <FontAwesome5 name={name as any} size={size} color={color} />;
    }
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#1E88E5", // Active tab color
        tabBarInactiveTintColor: "#888", // Inactive tab color
        tabBarStyle: {
          paddingBottom: 5,
          paddingTop: 5,
          height: 60
        
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 3,
        },
        tabBarItemStyle: {
          flex: 1, // Equal width for each tab
        },
        headerShown: false, // Hide header globally
      }}
    >
   
      <Tabs.Screen
        name="moods/mood1"
        options={{ 
          
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />
      <Tabs.Screen
        name="moods/mood2"
        options={{ 
     
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />

      {/* Music Player tab */}
      <Tabs.Screen
        name="music/musicPlayer"
        options={{
          title: "Music",
          tabBarLabel: "Music",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <TabBarIcon name="musical-notes" size={size} color={color} fontFamily="Ionicons" />
          ),
        }}
      />
      <Tabs.Screen
        name="music/sleepMusic"
        options={{ 
     
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />

      {/* SOS tab */}
      <Tabs.Screen
        name="SOS"
        options={{
          title: "SOS",
          tabBarLabel: "SOS",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <TabBarIcon name="hands-helping" size={size} color={color} fontFamily="FontAwesome5" />
          ),
        }}
      />

      {/* Hidden tabs */}
      <Tabs.Screen
        name="welcome"
        options={{ 
      
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />
      <Tabs.Screen
        name="payment"
        options={{ 
  
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />
        <Tabs.Screen
        name="appointments"
        options={{ 
  
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />
        <Tabs.Screen
        name="appointmentDetails"
        options={{ 
  
          tabBarButton: () => null, 
          headerShown: false 
        }}
      />
      
      {/* Hobbies tab
      <Tabs.Screen
        name="hobbies"
        options={{
          title: "Hobbies",
          tabBarLabel: "Hobbies",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="bike" size={size} color={color} fontFamily="MaterialCommunityIcons" />
          ),
        }}
      /> */}
       {/* <Tabs.Screen
        name="chatbot"
        options={{
          title: "Chat",
          tabBarLabel: "Chat",
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="chat" size={size} color={color} fontFamily="MaterialCommunityIcons" />
          ),
        }}
      /> */}
    </Tabs>
  );
}