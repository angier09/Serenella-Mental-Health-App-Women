import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../../lib/supabase"
import { useTheme } from "../../context/ThemeContext"
import { format } from "date-fns"
import React from "react"

interface AppointmentDetails {
  id: string
  therapist_id: string
  session_date: string
  duration_minutes: number
  status: string
  notes: string
  meeting_link?: string
  created_at: string
  updated_at: string
  // Therapist details (from join)
  therapist_name?: string
  therapist_type?: string
  therapist_image_url?: string
  therapist_education?: string
  therapist_years_experience?: number
  therapist_hourly_rate?: number
  therapist_is_verified?: boolean
}

const AppointmentDetailsScreen = () => {
  const router = useRouter()
  const { isDarkTheme, theme } = useTheme()
  const { id } = useLocalSearchParams()

  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelingAppointment, setCancelingAppointment] = useState(false)

  useEffect(() => {
    fetchAppointmentDetails()
  }, [id])

  const fetchAppointmentDetails = async () => {
    if (!id) {
      Alert.alert("Error", "Appointment ID is missing")
      router.back()
      return
    }

    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        Alert.alert("Error", "You must be logged in to view appointment details")
        router.replace("../")
        return
      }

      // Fetch the appointment with therapist details
      // In a real app, you would join with therapist_profiles table
      const { data, error } = await supabase.from("bookings").select("*").eq("id", id).eq("user_id", user.id).single()

      if (error) throw error

      if (!data) {
        Alert.alert("Error", "Appointment not found")
        router.back()
        return
      }

      // In a real app, you would fetch therapist details here
      // For this example, we'll extract the therapist name from notes
      // and add placeholder data
      const therapistName = data.notes.replace("Appointment with ", "") || "Therapist"

      // Fetch therapist details if you have the therapist_id
      let therapistDetails = {}
      try {
        const { data: therapistData, error: therapistError } = await supabase
          .from("therapist_profiles")
          .select("*")
          .eq("id", data.therapist_id)
          .single()

        if (!therapistError && therapistData) {
          therapistDetails = {
            therapist_name: therapistData.name || therapistName,
            therapist_type: therapistData.type || "Therapist",
            therapist_image_url: therapistData.image_url,
            therapist_education: therapistData.education,
            therapist_years_experience: therapistData.years_of_experience,
            therapist_hourly_rate: therapistData.hourly_rate,
            therapist_is_verified: therapistData.is_verified,
          }
        }
      } catch (e) {
        console.error("Error fetching therapist details:", e)
        // Continue with placeholder data if therapist fetch fails
      }

      // Combine appointment data with therapist details
      setAppointment({
        ...data,
        therapist_name: therapistName,
        therapist_type: "Therapist",
        ...therapistDetails,
      })
    } catch (error) {
      console.error("Error fetching appointment details:", error)
      Alert.alert("Error", "Failed to load appointment details")
      router.back()
    } finally {
      setLoading(false)
    }
  }

  const cancelAppointment = async () => {
    if (!appointment) return

    Alert.alert("Cancel Appointment", "Are you sure you want to cancel this appointment?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes",
        style: "destructive",
        onPress: async () => {
          setCancelingAppointment(true)
          try {
            const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", appointment.id)

            if (error) throw error

            // Update local state
            setAppointment({
              ...appointment,
              status: "cancelled",
            })

            Alert.alert("Success", "Your appointment has been cancelled")
          } catch (error) {
            console.error("Error cancelling appointment:", error)
            Alert.alert("Error", "Failed to cancel appointment")
          } finally {
            setCancelingAppointment(false)
          }
        },
      },
    ])
  }

  const rescheduleAppointment = () => {
    if (!appointment) return

    // Navigate to reschedule screen or show modal
    // For this example, we'll just navigate back to the therapist info page
    router.push({
      pathname: "../therapistInfo",
      params: { id: appointment.therapist_id },
    })
  }

  const formatAppointmentDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, "EEEE, MMMM d, yyyy")
    } catch (error) {
      return "Invalid date"
    }
  }

  const formatAppointmentTime = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, "h:mm a")
    } catch (error) {
      return "Invalid time"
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

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.text }]}>Loading appointment details...</Text>
      </View>
    )
  }

  if (!appointment) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.text }]}>Appointment not found</Text>
        <TouchableOpacity style={[styles.backButton, { backgroundColor: theme.primary }]} onPress={() => router.back()}>
          <Text style={[styles.backButtonText, { color: theme.buttonText }]}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Appointment Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Status Banner */}
        <View style={[styles.statusBanner, { backgroundColor: getStatusColor(appointment.status) }]}>
          <Text style={styles.statusText}>
            {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
          </Text>
        </View>

        {/* Appointment Card */}
        <View style={[styles.card, { backgroundColor: theme.background }]}>
          <View style={styles.dateTimeContainer}>
            <View style={styles.dateContainer}>
              <Text style={[styles.dateLabel, { color: theme.secondary }]}>Date</Text>
              <Text style={[styles.dateValue, { color: theme.text }]}>
                {formatAppointmentDate(appointment.session_date)}
              </Text>
            </View>
            <View style={styles.timeContainer}>
              <Text style={[styles.timeLabel, { color: theme.secondary }]}>Time</Text>
              <Text style={[styles.timeValue, { color: theme.text }]}>
                {formatAppointmentTime(appointment.session_date)}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.durationContainer}>
            <Text style={[styles.durationLabel, { color: theme.secondary }]}>Duration</Text>
            <Text style={[styles.durationValue, { color: theme.text }]}>{appointment.duration_minutes} minutes</Text>
          </View>

          {appointment.meeting_link && (
            <>
              <View style={styles.divider} />
              <View style={styles.meetingLinkContainer}>
                <Text style={[styles.meetingLinkLabel, { color: theme.secondary }]}>Meeting Link</Text>
                <TouchableOpacity>
                  <Text style={[styles.meetingLinkValue, { color: theme.primary }]}>{appointment.meeting_link}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

        {/* Therapist Card */}
        <View style={[styles.card, { backgroundColor: theme.background }]}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Therapist</Text>

          <View style={styles.therapistContainer}>
            {appointment.therapist_image_url ? (
              <Image source={{ uri: appointment.therapist_image_url }} style={styles.therapistImage} />
            ) : (
              <View style={[styles.therapistImagePlaceholder, { backgroundColor: theme.secondary }]}>
                <Text style={styles.therapistImagePlaceholderText}>{appointment.therapist_name?.charAt(0) || "T"}</Text>
              </View>
            )}

            <View style={styles.therapistInfo}>
              <Text style={[styles.therapistName, { color: theme.text }]}>{appointment.therapist_name}</Text>
              <Text style={[styles.therapistType, { color: theme.secondary }]}>{appointment.therapist_type}</Text>

              {appointment.therapist_is_verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={12} color="#fff" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
          </View>

          {appointment.therapist_education && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.text }]}>Education:</Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>{appointment.therapist_education}</Text>
            </View>
          )}

          {appointment.therapist_years_experience && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.text }]}>Experience:</Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>
                {appointment.therapist_years_experience} years
              </Text>
            </View>
          )}

          {appointment.therapist_hourly_rate && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.text }]}>Hourly Rate:</Text>
              <Text style={[styles.infoValue, { color: theme.text }]}>${appointment.therapist_hourly_rate}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.viewProfileButton, { borderColor: theme.primary }]}
            onPress={() =>
              router.push({
                pathname: "../therapistInfo",
                params: { id: appointment.therapist_id },
              })
            }
          >
            <Text style={[styles.viewProfileButtonText, { color: theme.primary }]}>View Full Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Notes Card */}
        {appointment.notes && (
          <View style={[styles.card, { backgroundColor: theme.background }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Notes</Text>
            <Text style={[styles.notesText, { color: theme.text }]}>{appointment.notes}</Text>
          </View>
        )}

        {/* Action Buttons */}
        {appointment.status === "scheduled" && (
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.primary }]}
              onPress={() => router.push("../video-call")}
            >
              <Ionicons name="videocam" size={20} color="#FFF" />
              <Text style={styles.actionButtonText}>Join Video Call</Text>
            </TouchableOpacity>

            <View style={styles.secondaryActionsContainer}>
              <TouchableOpacity
                style={[styles.secondaryActionButton, { borderColor: theme.primary }]}
                onPress={rescheduleAppointment}
              >
                <Ionicons name="calendar" size={20} color={theme.primary} />
                <Text style={[styles.secondaryActionButtonText, { color: theme.primary }]}>Reschedule</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryActionButton, { borderColor: "#F44336" }]}
                onPress={cancelAppointment}
                disabled={cancelingAppointment}
              >
                {cancelingAppointment ? (
                  <ActivityIndicator size="small" color="#F44336" />
                ) : (
                  <>
                    <Ionicons name="close-circle" size={20} color="#F44336" />
                    <Text style={[styles.secondaryActionButtonText, { color: "#F44336" }]}>Cancel</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {appointment.status === "cancelled" && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary, marginTop: 20 }]}
            onPress={() =>
              router.push({
                pathname: "../therapistInfo",
                params: { id: appointment.therapist_id },
              })
            }
          >
            <Ionicons name="calendar" size={20} color="#FFF" />
            <Text style={styles.actionButtonText}>Book New Appointment</Text>
          </TouchableOpacity>
        )}

        {appointment.status === "completed" && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary, marginTop: 20 }]}
            onPress={() =>
              router.push({
                pathname: "../therapistInfo",
                params: { id: appointment.therapist_id },
              })
            }
          >
            <Ionicons name="calendar" size={20} color="#FFF" />
            <Text style={styles.actionButtonText}>Book Follow-up Session</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
  errorText: {
    fontSize: 18,
    marginBottom: 20,
  },
  backButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  statusBanner: {
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: "center",
  },
  statusText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  dateTimeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dateContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: "#777",
    marginBottom: 5,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  timeContainer: {
    flex: 1,
    alignItems: "flex-end",
  },
  timeLabel: {
    fontSize: 14,
    color: "#777",
    marginBottom: 5,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 15,
  },
  durationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  durationLabel: {
    fontSize: 14,
    color: "#777",
  },
  durationValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  meetingLinkContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meetingLinkLabel: {
    fontSize: 14,
    color: "#777",
  },
  meetingLinkValue: {
    fontSize: 16,
    fontWeight: "500",
    color: "#2C2C72",
    textDecorationLine: "underline",
  },
  therapistContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  therapistImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  therapistImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#2C2C72",
    justifyContent: "center",
    alignItems: "center",
  },
  therapistImagePlaceholderText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "bold",
  },
  therapistInfo: {
    marginLeft: 15,
    flex: 1,
  },
  therapistName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  therapistType: {
    fontSize: 14,
    color: "#777",
    marginBottom: 5,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4CAF50",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  verifiedText: {
    color: "#fff",
    marginLeft: 3,
    fontSize: 10,
    fontWeight: "bold",
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "bold",
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    flex: 1,
  },
  viewProfileButton: {
    borderWidth: 1,
    borderColor: "#2C2C72",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
    marginTop: 15,
  },
  viewProfileButtonText: {
    color: "#2C2C72",
    fontSize: 14,
    fontWeight: "500",
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionButtonsContainer: {
    marginBottom: 30,
  },
  actionButton: {
    backgroundColor: "#2C2C72",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  actionButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
  secondaryActionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  secondaryActionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    flex: 0.48,
  },
  secondaryActionButtonText: {
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 8,
  },
})

export default AppointmentDetailsScreen
