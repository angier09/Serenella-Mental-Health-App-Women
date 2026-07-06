import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";

// Define the type for the appointment items
type Appointment = {
  id: string;
  name: string;
  time: string;
  image: any; // Use `ImageSourcePropType` for a stricter type if needed
};

export default function TherapistDashboard() {
  const therapist = {
    name: "Zartash Navi",
    specialization: "Psychologist, Therapist",
    image: require('../assets/images/Doctor-m.png'),
    rating: 4.8,
    totalPatients: 10,
  };

  const appointments: Appointment[] = [
    { id: "1", name: "Lisa", time: "5:00 pm", image: require('../assets/images/paitent.png') },
    { id: "2", name: "Anne", time: "6:00 pm", image: require('../assets/images/paitent.png') },
    { id: "3", name: "Rose", time: "8:30 pm", image: require('../assets/images/paitent.png') },
  ];

  const renderHeader = () => (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Therapist Dashboard</Text>
      </View>

      {/* Therapist Profile */}
      <View style={styles.profileSection}>
        <Image source={therapist.image} style={styles.profileImage} />
        <Text style={styles.therapistName}>{therapist.name}</Text>
        <Text style={styles.therapistSpecialization}>{therapist.specialization}</Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{therapist.rating}</Text>
          <Text style={styles.statLabel}>Overall Rating</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{therapist.totalPatients}</Text>
          <Text style={styles.statLabel}>Total Patients</Text>
        </View>
      </View>

      {/* Section Title */}
      <Text style={styles.sectionTitle}>Today's Appointments</Text>
    </>
  );

  const renderAppointment = ({ item }: { item: Appointment }) => (
    <View style={styles.appointmentCard}>
      <View style={styles.appointmentInfo}>
        <Image source={item.image} style={styles.patientImage} />
        <View style={styles.textContainer}>
          <Text style={styles.patientName}>{item.name}</Text>
          <Text style={styles.appointmentTime}>{item.time}</Text>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.cancelButton}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rescheduleButton}>
          <Text style={styles.buttonText}>Reschedule</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={appointments}
        ListHeaderComponent={renderHeader}
        renderItem={renderAppointment}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 40,
  },
  header: {
    backgroundColor: "#5C5C9D",
    alignItems: "center",
    paddingVertical: 20,
  },
  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  profileSection: {
    alignItems: "center",
    marginVertical: 15,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
  },
  therapistName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  therapistSpecialization: {
    fontSize: 16,
    color: "#888",
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginVertical: 20,
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 14,
    color: "#888",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginHorizontal: 15,
    marginVertical: 10,
  },
  listContent: {
    paddingHorizontal: 15,
  },
  appointmentCard: {
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    padding: 15,
    marginVertical: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  appointmentInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  patientImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  appointmentTime: {
    fontSize: 14,
    color: "#888",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  cancelButton: {
    backgroundColor: "#e53935",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  rescheduleButton: {
    backgroundColor: "#6200ea",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
});
