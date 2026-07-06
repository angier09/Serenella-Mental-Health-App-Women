import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useTheme } from "../context/ThemeContext"
import { supabase } from "../lib/supabase"
import React from "react"

// Define the therapist data type based on your actual table structure
type TherapistProfileData = {
  id: string
  education?: string
  is_verified?: boolean
  years_of_experience?: number
  license_number?: string
  cnic_number?: string
  hourly_rate?: number
  type?: string
  // Add any other fields from your therapist_profiles table
}

// Fallback images for when database images aren't available
const doctorFemaleImage = require("../assets/images/doctor-f.png")
const doctorMaleImage = require("../assets/images/Doctor-m.png")

const TherapistPage = () => {
  const router = useRouter()
  const { isDarkTheme, theme } = useTheme()
  const [selectedFilter, setSelectedFilter] = useState("All")
  const [therapists, setTherapists] = useState<TherapistProfileData[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch therapists from Supabase
  useEffect(() => {
    fetchTherapists()
  }, [selectedFilter])

  // Modify the fetchTherapists function to filter at the database level
  const fetchTherapists = async () => {
    try {

      setLoading(true)

      const { data: authData } = await supabase.auth.getSession()
      console.log("Auth session:", authData)

      // Create a query to the therapist_profiles table
      const { data: allData } = await supabase.from("therapist_profiles").select("*")
      console.log("All data without filters:", allData)

      // 3. Then try your filtered query
      let query = supabase.from("therapist_profiles").select("*")
      if (selectedFilter !== "All") {
        query = query.eq("type", selectedFilter.toLowerCase())
        console.log("Applied filter:", selectedFilter.toLowerCase())
      }

      // Execute the query
      const { data, error } = await query

      if (error) {
        console.error("Error fetching therapists:", error)
        return
      }

      if (data) {
        setTherapists(data)
        console.log(data)
      }
    } catch (error) {
      console.error("Error in fetchTherapists:", error)
    } finally {
      setLoading(false)
    }
  }

  // Remove the client-side filtering function since we're now filtering at the database level
  // and replace it with a simple function that returns all therapists
  const getFilteredTherapists = () => {
    return therapists
  }

  // Determine image source based on therapist data
  const getImageSource = (therapist: TherapistProfileData) => {
    // Since we don't have avatar_url in the therapist_profiles table,
    // we'll use default images based on the therapist type or other criteria

    // This is a placeholder logic - adjust based on your actual data
    const isFemalePsychologist = therapist.type === "Psychologist"
    return isFemalePsychologist ? doctorFemaleImage : doctorMaleImage
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/dashboard")}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerText, { color: theme.text }]}>Therapist Page</Text>
      </View>

      {/* Title */}
      <Text style={[styles.title, { color: theme.text }]}>Who are you looking for?</Text>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === "All" && styles.selectedButton]}
          onPress={() => setSelectedFilter("All")}
        >
          <Text style={[styles.filterText, selectedFilter === "All" && styles.selectedText]}>All</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === "Psychologist" && styles.selectedButton]}
          onPress={() => setSelectedFilter("Psychologist")}
        >
          <Text style={[styles.filterText, selectedFilter === "Psychologist" && styles.selectedText]}>
            Psychologist
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, selectedFilter === "Psychiatrist" && styles.selectedButton]}
          onPress={() => setSelectedFilter("Psychiatrist")}
        >
          <Text style={[styles.filterText, selectedFilter === "Psychiatrist" && styles.selectedText]}>
            Psychiatrist
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loading indicator or FlatList of Therapists */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary || "#FFFFFF"} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading therapists...</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredTherapists()}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.doctorCard, { backgroundColor: theme.card }]}
              onPress={() =>
                router.push({
                  pathname: "/therapistInfo",
                  params: {
                    id: item.id,
                    education: item.education || "Not specified",
                    experience: item.years_of_experience?.toString() || "0",
                    hourlyRate: item.hourly_rate?.toString() || "50",
                    isVerified: item.is_verified ? "true" : "false",
                    type: item.type || "Therapist",
                  },
                })
              }
            >
              <Image source={getImageSource(item)} style={styles.doctorImage} />
              <View style={styles.doctorInfo}>
                <Text style={[styles.doctorName, { color: theme.text }]}>
                  {/* Display therapist ID or other identifier since we don't have names */}
                  Therapist #{item.id.substring(0, 8)}
                </Text>
                <Text style={[styles.doctorType, { color: theme.secondary }]}>
                  {item.type || "Therapist"} • ${item.hourly_rate || 50}/hr
                </Text>
                {item.is_verified && (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>Verified</Text>
                  </View>
                )}
                {item.years_of_experience && (
                  <Text style={[styles.experienceText, { color: theme.secondary }]}>
                    {item.years_of_experience} years experience
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.text }]}>
                No therapists found. Please try a different filter.
              </Text>
            </View>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C1C4D",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
  },
  headerText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  filterButton: {
    backgroundColor: "#5C5C9D",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  selectedButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#5C5C9D",
  },
  filterText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  selectedText: {
    color: "#5C5C9D",
  },
  doctorCard: {
    flexDirection: "row",
    backgroundColor: "#2C2C72",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  doctorImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  doctorInfo: {
    flex: 1,
    justifyContent: "center",
  },
  doctorName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  doctorType: {
    color: "#A9A9D0",
    fontSize: 14,
    marginTop: 5,
  },
  experienceText: {
    color: "#A9A9D0",
    fontSize: 12,
    marginTop: 3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#FFFFFF",
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
  },
  emptyText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "center",
  },
  verifiedBadge: {
    backgroundColor: "#3498db",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    marginTop: 5,
    alignSelf: "flex-start",
  },
  verifiedText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
})

export default TherapistPage
