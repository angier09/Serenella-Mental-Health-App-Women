// import React, { useState } from "react";
// import {
//   StyleSheet,
//   Text,
//   View,
//   TextInput,
//   TouchableOpacity,
//   Image,
//   StatusBar,
//   KeyboardAvoidingView,
//   Platform,
//   ScrollView,
//   Alert,
// } from "react-native";
// import { Link } from "expo-router";
// import { useRouter } from "expo-router";
// import { FIREBASE_AUTH } from "../firebaseConfig";
// import { sendPasswordResetEmail } from "firebase/auth";

// const ForgotPasswordScreen = () => {
//   const [email, setEmail] = useState("");
//   const [error, setError] = useState("");
//   const router = useRouter();
//   const auth = FIREBASE_AUTH;

//   const handleResetPassword = async () => {
//     if (!email) {
//       setError("Email is required");
//       return;
//     }
//     try {
//       await sendPasswordResetEmail(auth, email);
//       Alert.alert(
//         "Password Reset Email Sent",
//         "Check your email for instructions to reset your password.",
//         [{ text: "OK", onPress: () => router.replace("/") }]
//       );
//     } catch (error) {
//       setError("Failed to send password reset email. Please try again.");
//       console.error(error);
//     }
//   };

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
//     >
//       <StatusBar barStyle="light-content" backgroundColor="#1C1C4D" />
//       <ScrollView
//         contentContainerStyle={styles.scrollViewContent}
//         bounces={false}
//       >
//         <View style={styles.innerContainer}>
//           <View style={styles.imageContainer}>
//             <Image
//               source={require("../assets/images/meditation.jpg")}
//               style={styles.image}
//             />
//           </View>

//           <View style={styles.formContainer}>
//             <Text style={styles.titleText}>Forgot Password</Text>
//             <Text style={styles.subtitleText}>
//               Enter your email to reset your password
//             </Text>

//             <TextInput
//               style={styles.input}
//               placeholder="Email"
//               placeholderTextColor="#666"
//               keyboardType="email-address"
//               value={email}
//               onChangeText={setEmail}
//             />
//             {error ? <Text style={styles.errorText}>{error}</Text> : null}

//             <TouchableOpacity
//               style={styles.resetButton}
//               onPress={handleResetPassword}
//             >
//               <Text style={styles.resetButtonText}>Reset Password</Text>
//             </TouchableOpacity>

//             <View style={styles.loginContainer}>
//               <Text style={styles.loginText}>Remember your password? </Text>
//               <TouchableOpacity>
//                 <Link href="/" style={styles.loginLink}>
//                   Log In
//                 </Link>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#1C1C4D",
//   },
//   scrollViewContent: {
//     flexGrow: 1,
//   },
//   innerContainer: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 20,
//   },
//   imageContainer: {
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   image: {
//     width: 150,
//     height: 150,
//     resizeMode: "contain",
//   },
//   formContainer: {
//     width: "85%",
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 20,
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 5 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 10,
//   },
//   titleText: {
//     fontSize: 24,
//     fontWeight: "bold",
//     color: "#333",
//     marginBottom: 10,
//   },
//   subtitleText: {
//     fontSize: 16,
//     color: "#666",
//     marginBottom: 20,
//     textAlign: "center",
//   },
//   input: {
//     width: "100%",
//     height: 50,
//     backgroundColor: "#f3f8ff",
//     borderRadius: 10,
//     paddingHorizontal: 15,
//     marginVertical: 10,
//     fontSize: 14,
//   },
//   resetButton: {
//     width: "100%",
//     height: 50,
//     backgroundColor: "#2C2C72",
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     marginVertical: 20,
//   },
//   resetButtonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "bold",
//   },
//   loginContainer: {
//     flexDirection: "row",
//     marginTop: 10,
//   },
//   loginText: {
//     fontSize: 14,
//     color: "#666",
//   },
//   loginLink: {
//     fontSize: 14,
//     fontWeight: "bold",
//     color: "#2C2C72",
//   },
//   errorText: {
//     color: "red",
//     fontSize: 12,
//     marginTop: 5,
//     marginBottom: 5,
//   },
// });

// export default ForgotPasswordScreen;
"use client"

import { useState } from "react"
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native"
import { useRouter } from "expo-router"
import { supabase } from "../lib/supabase"

const { height } = Dimensions.get("window")

const ForgotPasswordScreen = () => {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [error, setError] = useState("")

  const validateEmail = () => {
    if (!email) {
      setError("Email is required")
      return false
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Email is invalid")
      return false
    }
    setError("")
    return true
  }

  const handleResetPassword = async () => {
    if (!validateEmail()) return

    setLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: "yourapp://reset-password",
      })

      if (error) throw error

      setEmailSent(true)
      Alert.alert("Email Sent", "Check your email for a password reset link")
    } catch (error: any) {
      console.error("Password reset error:", error)
      Alert.alert("Error", error.message || "Failed to send reset email")
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1C1C4D" />
      <ScrollView contentContainerStyle={styles.scrollViewContent} bounces={false}>
        <View style={styles.innerContainer}>
          <View style={styles.imageContainer}>
            <Image source={require("../assets/images/meditation.jpg")} style={styles.image} />
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.titleText}>Forgot Password</Text>
            <Text style={styles.subtitleText}>
              Enter your email address and we'll send you a link to reset your password
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              editable={!emailSent}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {emailSent ? (
              <View style={styles.successContainer}>
                <Text style={styles.successText}>Reset link sent! Check your email inbox.</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                  <Text style={styles.backButtonText}>Back to Login</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.resetButton, loading && styles.resetButtonDisabled]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.resetButtonText}>Reset Password</Text>
                )}
              </TouchableOpacity>
            )}

            {!emailSent && (
              <TouchableOpacity style={styles.backLink} onPress={() => router.replace('/')}>
                <Text style={styles.backLinkText}>Back to Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C1C4D",
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  innerContainer: {
    flex: 1,
    minHeight: height,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  image: {
    width: 150,
    height: 150,
    resizeMode: "contain",
  },
  formContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  titleText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  subtitleText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#f3f8ff",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginVertical: 10,
    fontSize: 14,
  },
  resetButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#2C2C72",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  resetButtonDisabled: {
    backgroundColor: "#b0c4de",
  },
  resetButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  backLink: {
    marginTop: 10,
  },
  backLinkText: {
    fontSize: 14,
    color: "#6c8af6",
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginTop: 5,
  },
  successContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  successText: {
    fontSize: 14,
    color: "green",
    textAlign: "center",
    marginBottom: 20,
  },
  backButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#2C2C72",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default ForgotPasswordScreen

