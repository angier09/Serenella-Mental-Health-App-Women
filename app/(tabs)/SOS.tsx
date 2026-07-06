import React, { useState, useRef, useEffect, useMemo, useCallback } from "react"; 
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext"; // Import theme
import * as SMS from 'expo-sms'; // For sending SMS
import emailjs from '@emailjs/react-native'; // For sending emails
import * as Location from "expo-location";
import { supabase } from "../../lib/supabase"


const EMAILJS_PUBLIC_KEY = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY || "";
const EMAILJS_SERVICE_ID = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID || "";

const SOSScreen: React.FC = () => {
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme();
  const animation = useRef(new Animated.Value(1)).current;
  const [testAddress, setAddress] = useState("Fetching your location...");
  const latestAddressRef = useRef(testAddress); // Ref to store the latest address
  const [emergencyContacts, setEmergencyContacts] = useState<{ phone_number: string | null; sos_email: string | null }[]>([]);
  const [userProfile, setUserProfile] = useState<{ id: string; email: string } | null>(null);

  // Optimized ripple animation using useCallback to avoid re-initialization
  const startRippleAnimation = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: 2,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(animation, {
          toValue: 1,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animation]);

  const fetchUserAndContacts = async () => {
    try {
      // Get current authenticated user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        console.log('No authenticated user');
        return;
      }

      // First get the user's profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('id', user.id)
        .single();

      console.log('User Profile:', profileData);
      if (profileError || !profileData) {
        console.error('Error fetching profile:', profileError);
        return;
      }

      setUserProfile(profileData);

      // Now get emergency contacts using profile_id
      const { data: contactsData, error: contactsError } = await supabase
        .from('emergency_contacts')
        .select('phone_number, sos_email')
        .eq('profile_id', profileData.id);
      console.log('Emergency Contacts:', contactsData);
      if (!contactsError && contactsData) {
        setEmergencyContacts(contactsData);
      }
    } catch (error) {
      console.error('Error in fetchUserAndContacts:', error);
    }
  };

  useEffect(() => {
    fetchUserAndContacts();
    startRippleAnimation();
  }, [startRippleAnimation]);

  // Memoized ripple style to avoid re-computation
  const rippleStyle = useMemo(
    () => ({
      transform: [{ scale: animation }, { translateY: -40 }], // Adjusted ripple position upwards
      opacity: animation.interpolate({
        inputRange: [1, 2],
        outputRange: [0.5, 0],
      }),
    }),
    [animation]
  );


  // Fetch location with abort controller
  const getLocation = async () => {
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 60000); // 60 seconds timeout

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission to access location was denied");
        setAddress("Location permission denied");
        return;
      }
      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = location.coords;
      let geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocode.length > 0) {
        const { city, region, country, street, name } = geocode[0];
        const formattedAddress = `${street || name}, ${city}, ${region}, ${country}`;
        console.log("Fetched address:", formattedAddress);
        setAddress(formattedAddress);
        latestAddressRef.current = formattedAddress; // Update the ref
      } else {
        setAddress("Address not found");
        latestAddressRef.current = "Address not found"; // Update the ref

      }
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        console.log("Location request timed out");
        setAddress("Location request timed out");
      } else {
        console.error("Error fetching location:", error);
        setAddress("Location can't be fetched due to Network error!");
        latestAddressRef.current = "Location can't be fetched due to Network error!";
      }
    } finally {
      clearTimeout(timeoutId);
    }
  };
  
  const sendEmailWithTimeout = (from_email: string, to_email: string, timeoutDuration = 60000) => {
    console.log('From Email:', from_email);
    console.log('To Email:', to_email);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error("Email request timed out"));
      }, timeoutDuration);
      if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) {
        clearTimeout(timer);
        reject(new Error("EmailJS environment variables are missing"));
        return;
      }

      const testAddress = latestAddressRef.current;
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
      emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          message: `Help me!! I need your support. My current location is: ${testAddress}`,
          from_email: from_email, // Pass from_email
          to_email: to_email,     // Pass to_email
        },
        { publicKey: EMAILJS_PUBLIC_KEY }
      )
      .then((response) => {
        clearTimeout(timer);
        resolve(response);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
    });
  };

  const sendSOSAlert = async () => {
    // Fetch location
    await getLocation();
    const testAddress = latestAddressRef.current;
  
    if (!userProfile) {
      console.log('User profile not loaded');
      return;
    }
  
    if (
      !testAddress ||
      testAddress === 'Location permission denied' ||
      testAddress === 'Address not found' ||
      testAddress === 'Location request timed out' ||
      testAddress === "Location can't be fetched due to Network error!"
    ) {
      console.log('Location not fetched properly');
      return;
    }
  
    // Filter valid phone numbers and emails
    const validPhoneNumbers = emergencyContacts
      .map(contact => contact.phone_number)
      .filter(Boolean) as string[];
  
    const validEmails = emergencyContacts
      .map(contact => contact.sos_email) // Use sos_email from emergency_contacts
      .filter(Boolean) as string[];
  
    console.log("Phone Numbers:", validPhoneNumbers);
    console.log("Emails:", validEmails);
  
    // Send SMS
    if (validPhoneNumbers.length > 0) {
      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        try {
          const { result } = await SMS.sendSMSAsync(
            validPhoneNumbers,
            `Help me!! I need your support. My current location is: ${testAddress}`
          );
          console.log('SMS sent successfully to:', validPhoneNumbers);
        } catch (smsError) {
          console.error('Failed to send SMS:', smsError);
        }
      } else {
        console.log('SMS is not available on this device.');
      }
    }
  
    // Send Emails
    if (validEmails.length > 0) {
      try {
        await Promise.all(validEmails.map(to_email => 
          sendEmailWithTimeout(userProfile.email, to_email, 60000) // Pass from_email and to_email
        ));
        console.log('Emails sent successfully to:', validEmails);
      } catch (emailError) {
        console.error('Error sending emails:', emailError);
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/dashboard")}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.userName}>Marva Shahid</Text>
        <Image
          source={require("../../assets/images/User1.png")}
          style={styles.userImage}
        />
      </View>

      {/* SOS Section */}
      <View style={styles.sosContainer}>
        <Animated.View style={[styles.ripple, rippleStyle, { backgroundColor: theme.primary }]} />
        <TouchableOpacity style={styles.sosButton} onPress={sendSOSAlert}>
          <Text style={styles.sosText}>SOS</Text>
        </TouchableOpacity>
        <Text style={styles.emergencyText}>Are you in emergency?</Text>
        <Text style={[styles.descriptionText, { color: theme.secondary }]}>
          Press the button above; help will reach you soon.
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.addressHeader}>Your current address</Text>
        <View style={styles.addressContainer}>
          <Image
            source={require("../../assets/images/User1.png")} // Replace with user image
            style={styles.footerImage}
          />
          <Text style={styles.addressText}>
            {testAddress}
          </Text>
        </View>
      </View>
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
  userName: {
    fontSize: 20,
    color: "#ffffff",
    fontWeight: "bold",
    flex: 1,
    textAlign: "center", 
  },
  userImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  sosContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  sosButton: {
    width: 150,
    height: 150,
    backgroundColor: "#2C2C72",
    borderRadius: 75,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  sosText: {
    fontSize: 24,
    color: "#ffffff",
    fontWeight: "bold",
  },
  ripple: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#2C2C72",
    zIndex: 1,
  },
  emergencyText: {
    fontSize: 20,
    color: "#ffffff",
    marginTop: 25,
    fontWeight: "bold",
  },
  descriptionText: {
    fontSize: 18,
    color: "#a9a9d0",
    textAlign: "center",
    marginTop: 10,
  },
  footer: {
    paddingBottom: 20,
  },
  addressHeader: {
    fontSize: 16,
    color: "#ffffff",
    marginBottom: 10,
  },
  addressContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  footerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  addressText: {
    fontSize: 14,
    color: "#333",
    flexShrink: 1,
  },
});

export default SOSScreen;
