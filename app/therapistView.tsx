import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";


export default function TherapistView() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [therapist, setTherapist] = useState<any>(null);

  //useEffect(() => {
  // const getUser = async () => {
  //   const currentUser = await firebase.auth().currentUser;
  //   if (currentUser) {
  //     setUser(currentUser);
  //     checkTherapistProfile(currentUser.uid);
  //   } else {
  //     router.replace("/login");
  //   }
  //   setIsLoading(false);
  // };

  // const checkTherapistProfile = async (uid: string) => {
  //   try {
  //     const doc = await firebase
  //       .firestore()
  //       .collection("therapists")
  //       .doc(uid)
  //       .get();

  //     if (doc.exists) {
  //       setTherapist(doc.data());
  //     } else {
  //       // Create a default therapist profile if none exists
  //       const profile = {
  //         photoURL: user.photoURL || "",
  //         name: user.displayName || "Unknown Therapist",
  //         bio: "This is the therapist's bio.",
  //         exists: true,
  //         uid: uid,
  //       };
  //       await firebase
  //         .firestore()
  //         .collection("therapists")
  //         .doc(uid)
  //         .set(profile);
  //       setTherapist(profile);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching therapist profile:", error);
  //   }
  // };

  //     getUser();
  //   }, [router, user]);

  //   if (isLoading) {
  //     return (
  //       <View style={styles.loadingContainer}>
  //         <ActivityIndicator size="large" color="#4CAF50" />
  //       </View>
  //     );
  //   }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace("/signup")}
      >
        <Ionicons name="arrow-back" size={24} color="white" />
      </TouchableOpacity>

      <View style={styles.profileCard}>
        <Image
          style={styles.profileImage}
          source={{
            uri: therapist?.photoURL || "../../assets/doctor.jpg",
          }}
        />
        <Text style={styles.profileName}>
          {therapist?.name || "Therapist Name"}
        </Text>
        <Text style={styles.profileBio}>
          {therapist?.bio || "No bio available."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#1C1C4D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  backButton: {
    marginBottom: 16,
  },
  backText: {
    color: "#4CAF50",
    fontSize: 16,
  },
  profileCard: {
    alignItems: "center",
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#f4f4f4",
    elevation: 3,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  profileBio: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
});
