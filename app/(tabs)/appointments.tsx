
import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../../lib/supabase"
import { useTheme } from "../../context/ThemeContext"
import { format } from "date-fns"
import * as React from "react"

interface Booking {
  id: string
  therapist_id: string
  session_date: string
  duration_minutes: number
  status: string
  notes: string
  therapist_name?: string
  therapist_type?: string
}

const AppointmentsScreen = () => {
  const router = useRouter()
  const { isDarkTheme, theme } = useTheme()
  const [appointments, setAppointments] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        Alert.alert("Error", "You must be logged in to view appointments")
        router.replace("../")
        return
      }

      // Fetch bookings for the current user
      // In a real app, you would join with therapist profiles to get therapist details
      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("user_id", user.id)
        .order("session_date", { ascending: true })

      if (error) throw error

      // For this example, we'll add placeholder therapist names
      // In a real app, you would join with therapist profiles table
      const appointmentsWithTherapistInfo = data.map((booking: any) => ({
        id: booking.id,
        therapist_id: booking.therapist_id,
        session_date: booking.session_date,
        duration_minutes: booking.duration_minutes,
        status: booking.status,
        notes: booking.notes,
        therapist_name: booking.notes?.replace("Appointment with ", "") || "Therapist",
        therapist_type: "Therapist",
      }))

      setAppointments(appointmentsWithTherapistInfo)
    } catch (error) {
      console.error("Error fetching appointments:", error)
      Alert.alert("Error", "Failed to load appointments")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return "#4CAF50" // Green
      case "completed":
        return "#2196F3" // Blue
      case "cancelled":
        return "#F44336" // Red
      default:
        return "#FF9800" // Orange for other statuses
    }
  }

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, "MMM dd, yyyy • h:mm a")
    } catch (error) {
      return dateString
    }
  }

  const renderAppointmentItem = ({ item }: { item: Booking }) => (
    <TouchableOpacity
      style={[styles.appointmentCard, { backgroundColor: theme.background }]}
      onPress={() =>
        router.push({
          pathname: "/appointmentDetails",
          params: { id: item.id },
        })
      }
    >
      <View style={styles.appointmentHeader}>
        <Text style={[styles.therapistName, { color: theme.text }]}>{item.therapist_name}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <Text style={[styles.therapistType, { color: theme.secondary }]}>{item.therapist_type}</Text>

      <View style={styles.appointmentDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={theme.secondary} />
          <Text style={[styles.detailText, { color: theme.text }]}>{formatAppointmentDate(item.session_date)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color={theme.secondary} />
          <Text style={[styles.detailText, { color: theme.text }]}>{item.duration_minutes} minutes</Text>
        </View>
      </View>

      <View style={styles.appointmentFooter}>
        {item.status === "scheduled" && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary }]}
              onPress={() => router.push("../video-call")}
            >
              <Ionicons name="videocam" size={16} color="#FFF" />
              <Text style={styles.actionButtonText}>Join Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#F44336" }]}
              onPress={() =>
                Alert.alert("Cancel Appointment", "Are you sure you want to cancel this appointment?", [
                  { text: "No", style: "cancel" },
                  {
                    text: "Yes",
                    style: "destructive",
                    onPress: () => {
                      // Add cancellation logic here
                      Alert.alert("Appointment cancelled")
                    },
                  },
                ])
              }
            >
              <Ionicons name="close-circle" size={16} color="#FFF" />
              <Text style={styles.actionButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.text }]}>Loading appointments...</Text>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>My Appointments</Text>
      </View>

      {appointments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar" size={80} color={theme.secondary} />
          <Text style={[styles.emptyText, { color: theme.text }]}>No appointments found</Text>
          <TouchableOpacity
            style={[styles.bookButton, { backgroundColor: theme.primary }]}
            onPress={() => router.push("../therapistList")}
          >
            <Text style={[styles.bookButtonText, { color: theme.buttonText }]}>BOOK AN APPOINTMENT</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id}
          renderItem={renderAppointmentItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  header: {
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  listContainer: {
    paddingBottom: 20,
  },
  appointmentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  therapistName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  therapistType: {
    fontSize: 14,
    marginBottom: 10,
  },
  appointmentDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 14,
  },
  appointmentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    flex: 0.48,
  },
  actionButtonText: {
    color: "#FFF",
    marginLeft: 5,
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 10,
    marginBottom: 20,
  },
  bookButton: {
    backgroundColor: "#2C2C72",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default AppointmentsScreen
