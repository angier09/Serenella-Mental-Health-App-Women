import React, { useState, useEffect, useCallback } from "react"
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
import { Link } from "expo-router"
import { useRouter } from "expo-router"
import 'react-native-url-polyfill/auto';
import { supabase } from "../lib/supabase"
import { Ionicons } from "@expo/vector-icons";

const { height } = Dimensions.get("window")

const LoginScreen = () => {
  const router = useRouter()
  const [isUser, setIsUser] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  })

  const clearInputs = useCallback(() => {
    setEmail("")
    setPassword("")
    setErrors({
      email: "",
      password: "",
    })
  }, [])

  useEffect(() => {
    clearInputs()
    // We're removing the automatic session check/redirect
    // Users should explicitly log in on this page
  }, [clearInputs])

  const validateForm = () => {
    let isValid = true
    const newErrors = { email: "", password: "" }

    if (!email) {
      newErrors.email = "Email is required"
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Email is invalid"
      isValid = false
    }

    if (!password) {
      newErrors.password = "Password is required"
      isValid = false
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const resendConfirmationEmail = async (userEmail: string) => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: userEmail,
      })
      
      if (error) throw error
      
      Alert.alert(
        "Confirmation Email Sent",
        "Please check your email inbox and follow the link to verify your account."
      )
    } catch (error: any) {
      console.error("Error resending confirmation email:", error)
      Alert.alert("Error", error.message || "Failed to resend confirmation email")
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async () => {
    if (!validateForm()) return

    setLoading(true)

    try {
      // First, sign out any existing session to prevent token conflicts
      await supabase.auth.signOut()
      
      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        // Check if the error is related to email confirmation
        if (error.message?.includes("Email not confirmed")) {
          Alert.alert(
            "Email Not Confirmed",
            "Your email has not been confirmed. Would you like to resend the confirmation email?",
            [
              {
                text: "Cancel",
                style: "cancel",
                onPress: () => setLoading(false)
              },
              {
                text: "Resend",
                onPress: () => resendConfirmationEmail(email)
              }
            ]
          )
          return
        }
        throw error
      }

      if (!data.session || !data.user) {
        Alert.alert("Error", "Failed to sign in")
        setLoading(false)
        return
      }

      console.log("Auth user ID:", data.user.id)
      console.log("Session established:", !!data.session)

       
      if (isUser)
      {
      // Check user profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single()

      if (profileError) {
        throw new Error(`Error fetching user profile: ${profileError.message}`)
      }

      if (!profileData) {
        await supabase.auth.signOut()
        Alert.alert(
          "Account Not Found",
          "We couldn't find your account in our system. Please sign up to create an account.",
          [
            {
              text: "OK",
              onPress: () => router.replace("/signup"),
            },
          ]
        )
        setLoading(false)
        return
      }

      console.log("Profile data:", profileData)
    }
    

      // For therapists, check verification status
      if (!isUser) {
        const { data: therapistData, error: therapistError } = await supabase
          .from("therapist_profiles")
          .select("is_verified")
          .eq("id", data.user.id)
          .maybeSingle()

        console.log("Therapist data:", therapistData)

        if (therapistError) {
          throw new Error(`Error fetching therapist profile: ${therapistError.message}`)
        }

        if (!therapistData) {
          await supabase.auth.signOut()
          Alert.alert(
            "Incomplete Registration",
            "Your therapist profile is incomplete. Please complete your registration.",
            [
              {
                text: "OK",
                onPress: () => router.replace("/signup"),
              },
            ]
          )
          setLoading(false)
          return
        }

        if (!therapistData.is_verified) {
          Alert.alert("Account Pending", "Your account is still pending approval. Please wait for admin confirmation.")
          await supabase.auth.signOut()
          setLoading(false)
          return
        }
      }

      // Check if assessment is completed for users
      if (isUser) {
        const { data: assessmentData, error: assessmentError } = await supabase
          .from("assessment_results")
          .select("id")
          .eq("profile_id", data.user.id)
          .limit(1)

        if (assessmentError) {
          throw new Error(`Error checking assessment completion: ${assessmentError.message}`)
        }

        if (!assessmentData || assessmentData.length === 0) {
          clearInputs()
          router.replace("/assessment")
          return
        }
      }

      // Redirect to appropriate dashboard
      clearInputs()
      router.replace(isUser ? "/dashboard" : "/therapistDashboard")
    } catch (error: any) {
      console.error("Login error:", error)

      if (error.message?.includes("Invalid login credentials")) {
        Alert.alert(
          "Login Failed",
          "Invalid email or password. Please try again or sign up if you don't have an account.",
        )
      } else if (error.message?.includes("Invalid refresh token")) {
        console.log("Handling refresh token error")
        await supabase.auth.signOut()
        Alert.alert(
          "Session Error",
          "There was a problem with your session. Please try logging in again."
        )
      } else {
        Alert.alert("Login Failed", error.message || "An error occurred during login")
      }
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

          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, isUser && styles.activeToggle]}
              onPress={() => {
                setIsUser(true)
                clearInputs()
              }}
            >
              <Text style={[styles.toggleText, isUser && styles.activeToggleText]}>User</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !isUser && styles.activeToggle]}
              onPress={() => {
                setIsUser(false)
                clearInputs()
              }}
            >
              <Text style={[styles.toggleText, !isUser && styles.activeToggleText]}>Therapist</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.welcomeText}>Welcome Back!</Text>
            <Text style={styles.loginText}>Login to your {isUser ? "User" : "Therapist"} Account</Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

            <TouchableOpacity style={styles.forgotPassword} onPress={() => router.replace("/forgotPassword")}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </TouchableOpacity>

            <View style={styles.signUpContainer}>
              <Text style={styles.signUpText}>Don't have an Account? </Text>
              <TouchableOpacity>
                <Link href="/signup" style={styles.signUpLink}>
                  Sign up
                </Link>
              </TouchableOpacity>
            </View>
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
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#f3f8ff",
    borderRadius: 20,
    marginBottom: 20,
  },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  activeToggle: {
    backgroundColor: "#2C2C72",
  },
  toggleText: {
    fontSize: 14,
    color: "#666",
  },
  activeToggleText: {
    color: "#fff",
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
  welcomeText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
  },
  loginText: {
    fontSize: 16,
    color: "#666",
    marginVertical: 10,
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
  forgotPassword: {
    alignSelf: "flex-end",
    marginVertical: 5,
  },
  forgotPasswordText: {
    fontSize: 12,
    color: "#6c8af6",
  },
  loginButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#2C2C72",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  loginButtonDisabled: {
    backgroundColor: "#b0c4de",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  signUpContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  signUpText: {
    fontSize: 14,
    color: "#666",
  },
  signUpLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2C2C72",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    alignSelf: "flex-start",
    marginBottom: 5,
  },
})

export default LoginScreen