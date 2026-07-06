import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

export default function TherapistProfile() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [experience, setExperience] = useState("");
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset[]>([]);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset[]>([]);

  const handleFilePicker = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
    });
    if (!result.canceled) {
      setFile(result.assets);
    }
  };

  const handlePhotoPicker = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setPhoto(result.assets);
    }
  };

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name is required");
      return false;
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return false;
    }
    if (!experience.trim() || isNaN(Number(experience))) {
      Alert.alert(
        "Error",
        "Please enter a valid number for years of experience"
      );
      return false;
    }
    if (file.length === 0) {
      Alert.alert("Error", "Please upload your license");
      return false;
    }
    if (photo.length === 0) {
      Alert.alert("Error", "Please upload a passport size photo");
      return false;
    }
    return true;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      // Proceed with form submission
      Alert.alert("Success", "Form submitted successfully");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/dashboard")}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.titles}>Join Serenella</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardText}>
          Attention therapists! Want to grow your practice and connect with more
          clients? Our app can help. Fill out the form below to connect with and
          start receiving new client leads every month. Let us help you take
          your therapy practice to the next level!
        </Text>
      </View>

      <View style={[styles.card, styles.contact]}>
        <Text style={styles.formTitle}>Contact Form</Text>
        <Text style={styles.label}>Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="Your Name"
          value={name}
          onChangeText={(text) => setName(text)}
        />
        <Text style={styles.label}>Email *</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          keyboardType="email-address"
          value={email}
          onChangeText={(text) => setEmail(text)}
        />
        <Text style={styles.label}>Years of Experience *</Text>
        <TextInput
          style={styles.input}
          placeholder="Number of Years of Experience"
          keyboardType="numeric"
          value={experience}
          onChangeText={(text) => setExperience(text)}
        />
        <Text style={styles.label}>License (PDF or Image) *</Text>
        <TouchableOpacity
          style={styles.fileButton}
          onPress={() => handleFilePicker()}
        >
          <Text style={styles.fileButtonText}>
            {file.length > 0 ? "Change License File" : "Upload License"}
          </Text>
        </TouchableOpacity>
        {file.length > 0 && <Text style={styles.fileName}>{file[0].name}</Text>}
        <Text style={styles.label}>Passport Size Photo (Image) *</Text>
        <TouchableOpacity
          style={styles.photoButton}
          onPress={() => handlePhotoPicker()}
        >
          <Text style={styles.photoButtonText}>
            {photo.length > 0 ? "Change Photo" : "Upload Passport Size Photo"}
          </Text>
        </TouchableOpacity>
        {photo.length > 0 && (
          <Image source={{ uri: photo[0].uri }} style={styles.photoImage} />
        )}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#1C1C4D",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 16,
  },
  titles: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  card: {
    padding: 16,
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: "#f4f4f4",
    elevation: 3,
  },
  cardText: {
    fontSize: 16,
    color: "#333",
    lineHeight: 24,
  },
  contact: {
    backgroundColor: "#ffffff",
  },
  formTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#2C2C72",
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#2C2C72",
  },
  input: {
    height: 40,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: "#2C2C72",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  fileButton: {
    backgroundColor: "#4A4A9E",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  fileButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  fileName: {
    fontSize: 14,
    color: "#4A4A9E",
    marginBottom: 16,
  },
  photoButton: {
    backgroundColor: "#4A4A9E",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 8,
  },
  photoButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  photoImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginBottom: 16,
    alignSelf: "center",
  },
});
