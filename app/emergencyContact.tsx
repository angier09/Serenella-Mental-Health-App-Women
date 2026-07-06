import React from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { AntDesign, Ionicons } from "@expo/vector-icons";
//import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext"; // Import theme


const AddContactScreen: React.FC = () => {
  //const navigation = useNavigation();
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme(); // Access theme from context

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/(tabs)/SOS")}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <AntDesign name="team" size={50} color="#FFFFFF" />
        </View>
        {/* Title */}
        <Text style={styles.title}>Add your emergency contact</Text>
        {/* Description */}
        <Text style={[styles.description, { color: theme.secondary }]}>
          Your safety is our top priority. By adding a trusted emergency
          contact, you ensure that help is always within reach when you need it
          the most. Whether it's a family member or close friend, adding their
          contact can make a difference in critical moments. Together, let's
          take a step towards ensuring your well-being and peace of mind.
        </Text>
      </View>

      {/* Footer */}
      <TouchableOpacity style={styles.addButton}>
        <Text style={styles.addButtonText}>Add Contact</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C1C4D",
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 30,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 100,
    height: 100,
    backgroundColor: "#2C2C72",
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    color: "#FFFFFF",
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: "#A9A9D0",
    paddingHorizontal: 20,
    marginTop: 10,
    textAlign: "justify",
  },
  addButton: {
    backgroundColor: "#2C2C72",
    paddingVertical: 15,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  addButtonText: {
    fontSize: 16,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});

export default AddContactScreen;
