// import { useState, useEffect, useCallback } from "react"
// import {
//   StyleSheet,
//   Text,
//   View,
//   TextInput,
//   TouchableOpacity,
//   Image,
//   StatusBar,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
//   Dimensions,
//   Alert,
// } from "react-native"
// import { Link } from "expo-router"
// import { useRouter, useFocusEffect } from "expo-router"
// import { supabase } from "../lib/supabase"
// import GDPRPopup from "../components/GDPRPopup"
// import AddressForm from "../components/address-form"

// const { height } = Dimensions.get("window")

// const SignUpScreen = () => {
//   const router = useRouter()
//   const [isGDPRPopupVisible, setIsGDPRPopupVisible] = useState(true)
//   const [isUser, setIsUser] = useState(true)
//   const [agree, setAgree] = useState(false)
//   const [loading, setLoading] = useState(false)

//   // Common form states
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [fullName, setFullName] = useState("")
//   const [phoneNumber, setPhoneNumber] = useState("")

//   // Address states
//   const [address, setAddress] = useState("")
//   const [city, setCity] = useState("")
//   const [state, setState] = useState("")
//   const [postalCode, setPostalCode] = useState("")

//   // SOS contact for users
//   const [sosContactName, setSosContactName] = useState("")
//   const [sosContactNumber, setSosContactNumber] = useState("")
//   const [sosContactRelationship, setSosContactRelationship] = useState("")

//   // Therapist specific states
//   const [licenseNumber, setLicenseNumber] = useState("")
//   const [cnicNumber, setCnicNumber] = useState("")

//   // Error states
//   const [errors, setErrors] = useState({
//     fullName: "",
//     email: "",
//     password: "",
//     phoneNumber: "",
//     address: "",
//     city: "",
//     state: "",
//     postalCode: "",
//     licenseNumber: "",
//     cnicNumber: "",
//     sosContactName: "",
//     sosContactNumber: "",
//     sosContactRelationship: "",
//   })

//   const clearForm = useCallback(() => {
//     setEmail("")
//     setPassword("")
//     setFullName("")
//     setPhoneNumber("")
//     setAddress("")
//     setCity("")
//     setState("")
//     setPostalCode("")
//     setLicenseNumber("")
//     setCnicNumber("")
//     setSosContactName("")
//     setSosContactNumber("")
//     setSosContactRelationship("")
//     setErrors({
//       fullName: "",
//       email: "",
//       password: "",
//       phoneNumber: "",
//       address: "",
//       city: "",
//       state: "",
//       postalCode: "",
//       licenseNumber: "",
//       cnicNumber: "",
//       sosContactName: "",
//       sosContactNumber: "",
//       sosContactRelationship: "",
//     })
//     setAgree(false)
//   }, [])

//   // Clear form when component mounts
//   useEffect(() => {
//     clearForm()
//     setIsGDPRPopupVisible(true)
//   }, [clearForm])

//   // Clear form when screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       clearForm()
//     }, [clearForm]),
//   )

//   // Clear form when toggling between user and therapist
//   useEffect(() => {
//     clearForm()
//   }, [clearForm])

//   const validateForm = () => {
//     let isValid = true
//     const newErrors = { ...errors }

//     // Common validations
//     if (!fullName) {
//       newErrors.fullName = "Full Name is required"
//       isValid = false
//     }

//     if (!email) {
//       newErrors.email = "Email is required"
//       isValid = false
//     } else if (!/\S+@\S+\.\S+/.test(email)) {
//       newErrors.email = "Email is invalid"
//       isValid = false
//     }

//     if (!password) {
//       newErrors.password = "Password is required"
//       isValid = false
//     } else if (password.length < 6) {
//       newErrors.password = "Password must be at least 6 characters"
//       isValid = false
//     }

//     if (!phoneNumber) {
//       newErrors.phoneNumber = "Phone number is required"
//       isValid = false
//     } else if (!/^\d{10,}$/.test(phoneNumber.replace(/[^0-9]/g, ""))) {
//       newErrors.phoneNumber = "Please enter a valid phone number"
//       isValid = false
//     }

//     if (!address) {
//       newErrors.address = "Address is required"
//       isValid = false
//     }

//     if (!city) {
//       newErrors.city = "City is required"
//       isValid = false
//     }

//     if (!state) {
//       newErrors.state = "State is required"
//       isValid = false
//     }

//     if (!postalCode) {
//       newErrors.postalCode = "Postal code is required"
//       isValid = false
//     }

//     // User-specific validations
//     if (isUser) {
//       if (!sosContactName) {
//         newErrors.sosContactName = "Emergency contact name is required"
//         isValid = false
//       }

//       if (!sosContactNumber) {
//         newErrors.sosContactNumber = "Emergency contact number is required"
//         isValid = false
//       } else if (!/^\d{10,}$/.test(sosContactNumber.replace(/[^0-9]/g, ""))) {
//         newErrors.sosContactNumber = "Please enter a valid phone number"
//         isValid = false
//       }

//       if (!sosContactRelationship) {
//         newErrors.sosContactRelationship = "Relationship is required"
//         isValid = false
//       }
//     }

//     // Therapist-specific validations
//     if (!isUser) {
//       if (!licenseNumber) {
//         newErrors.licenseNumber = "License number is required"
//         isValid = false
//       } else if (!/^[1-9]{9,}$/.test(licenseNumber)) {
//         newErrors.licenseNumber = "License number should be at least 9 digits and contain only numbers from 1-9"
//         isValid = false
//       }

//       if (!cnicNumber) {
//         newErrors.cnicNumber = "CNIC number is required"
//         isValid = false
//       } else if (!/^\d{13}$/.test(cnicNumber.replace(/[^0-9]/g, ""))) {
//         newErrors.cnicNumber = "CNIC must be 13 digits"
//         isValid = false
//       }
//     }

//     setErrors(newErrors)
//     return isValid
//   }

//   const handleSignUp = async () => {
//     if (!validateForm()) return

//     setLoading(true)

//     try {
//       // 1. Create user in Supabase Auth
//       const { data: authData, error: authError } = await supabase.auth.signUp({
//         email,
//         password,
//         options: {
//           data: {
//             full_name: fullName,
//             phone_number: phoneNumber,
//             address: address,
//             city: city,
//             state: state,
//             postal_code: postalCode,
//             country: "Pakistan",
//             user_type: isUser ? "client" : "therapist",
//           },
//         },
//       })

//       if (authError) throw authError

//       if (!authData.user) {
//         Alert.alert("Error", "Failed to create user account")
//         setLoading(false)
//         return
//       }

//       const userId = authData.user.id

//       // 2. Create profile in profiles table
//       const { error: profileError } = await supabase.from("profiles").insert({
//         id: userId,
//         email,
//         full_name: fullName,
//         phone_number: phoneNumber,
//         address,
//         city,
//         state,
//         postal_code: postalCode,
//         country: "Pakistan",
//         user_type: isUser ? "client" : "therapist",
//         onboarding_completed: false,
//       })

//       if (profileError) {
//         console.error("Profile creation error:", profileError)
//         // Continue anyway to try creating related records
//       }

//       // 3. Handle user-specific or therapist-specific data
//       if (isUser) {
//         // Create emergency contact
//         const { error: emergencyContactError } = await supabase.from("emergency_contacts").insert({
//           profile_id: userId,
//           name: sosContactName,
//           relationship: sosContactRelationship,
//           phone_number: sosContactNumber,
//           is_primary: true,
//         })

//         if (emergencyContactError) {
//           console.error("Emergency contact creation error:", emergencyContactError)
//         }

//         Alert.alert("Success", "Account created successfully! Please check your email to verify your account.")
//         router.replace("/")
//       } else {
//         // Create therapist profile
//         const { error: therapistError } = await supabase.from("therapist_profiles").insert({
//           profile_id: userId,
//           license_number: licenseNumber,
//           is_verified: false,
//           bio: "",
//           education: "",
//           years_of_experience: 0,
//           hourly_rate: 0,
//         })

//         if (therapistError) {
//           console.error("Therapist profile creation error:", therapistError)
//         }

//         Alert.alert(
//           "Success",
//           "Therapist account created successfully! Please check your email to verify your account.",
//         )
//         router.replace("/")
//       }

//       clearForm()
//     } catch (error: any) {
//       console.error("Sign up error:", error)
//       Alert.alert("Error", error.message || "Failed to create account")
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
//     >
//       <StatusBar barStyle="light-content" backgroundColor="#1C1C4D" />
//       <ScrollView contentContainerStyle={styles.scrollViewContent} bounces={false}>
//         <View style={styles.innerContainer}>
//           <View style={styles.imageContainer}>
//             <Image source={require("../assets/images/meditation.jpg")} style={styles.image} />
//           </View>

//           <View style={styles.toggleContainer}>
//             <TouchableOpacity
//               style={[styles.toggleButton, isUser && styles.activeToggle]}
//               onPress={() => setIsUser(true)}
//             >
//               <Text style={[styles.toggleText, isUser && styles.activeToggleText]}>User</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.toggleButton, !isUser && styles.activeToggle]}
//               onPress={() => setIsUser(false)}
//             >
//               <Text style={[styles.toggleText, !isUser && styles.activeToggleText]}>Therapist</Text>
//             </TouchableOpacity>
//           </View>

//           <View style={styles.formContainer}>
//             <Text style={styles.welcomeText}>
//               Welcome to <Text style={styles.serenellaText}>Serenella!</Text>
//             </Text>
//             <Text style={styles.signUpText}>Sign Up</Text>

//             {/* Common Fields for Both User Types */}
//             <TextInput
//               style={styles.input}
//               placeholder="Full Name"
//               placeholderTextColor="#666"
//               value={fullName}
//               onChangeText={setFullName}
//             />
//             {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Email"
//               placeholderTextColor="#666"
//               keyboardType="email-address"
//               value={email}
//               onChangeText={setEmail}
//             />
//             {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Password"
//               placeholderTextColor="#666"
//               secureTextEntry
//               value={password}
//               onChangeText={setPassword}
//             />
//             {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Phone Number"
//               placeholderTextColor="#666"
//               keyboardType="phone-pad"
//               value={phoneNumber}
//               onChangeText={setPhoneNumber}
//             />
//             {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}

//             {/* Address Fields */}
//             <Text style={styles.sectionTitle}>Address Information</Text>
//             <AddressForm
//               address={address}
//               setAddress={setAddress}
//               city={city}
//               setCity={setCity}
//               state={state}
//               setState={setState}
//               postalCode={postalCode}
//               setPostalCode={setPostalCode}
//               errors={{
//                 address: errors.address,
//                 city: errors.city,
//                 state: errors.state,
//                 postalCode: errors.postalCode,
//               }}
//             />

//             {/* User-specific Fields */}
//             {isUser && (
//               <>
//                 <Text style={styles.sectionTitle}>Emergency Contact</Text>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="Emergency Contact Name"
//                   placeholderTextColor="#666"
//                   value={sosContactName}
//                   onChangeText={setSosContactName}
//                 />
//                 {errors.sosContactName ? <Text style={styles.errorText}>{errors.sosContactName}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="Emergency Contact Number"
//                   placeholderTextColor="#666"
//                   keyboardType="phone-pad"
//                   value={sosContactNumber}
//                   onChangeText={setSosContactNumber}
//                 />
//                 {errors.sosContactNumber ? <Text style={styles.errorText}>{errors.sosContactNumber}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="Relationship to Emergency Contact"
//                   placeholderTextColor="#666"
//                   value={sosContactRelationship}
//                   onChangeText={setSosContactRelationship}
//                 />
//                 {errors.sosContactRelationship ? (
//                   <Text style={styles.errorText}>{errors.sosContactRelationship}</Text>
//                 ) : null}
//               </>
//             )}

//             {/* Therapist-specific Fields */}
//             {!isUser && (
//               <>
//                 <Text style={styles.sectionTitle}>Professional Information</Text>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="License Number"
//                   placeholderTextColor="#666"
//                   value={licenseNumber}
//                   onChangeText={setLicenseNumber}
//                 />
//                 {errors.licenseNumber ? <Text style={styles.errorText}>{errors.licenseNumber}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="CNIC Number (13 digits)"
//                   placeholderTextColor="#666"
//                   keyboardType="numeric"
//                   value={cnicNumber}
//                   onChangeText={setCnicNumber}
//                   maxLength={13}
//                 />
//                 {errors.cnicNumber ? <Text style={styles.errorText}>{errors.cnicNumber}</Text> : null}
//               </>
//             )}

//             <View style={styles.checkboxContainer}>
//               <TouchableOpacity
//                 style={[styles.checkbox, agree ? styles.checkboxSelected : styles.checkboxUnselected]}
//                 onPress={() => setAgree(!agree)}
//               >
//                 {agree && <Text style={styles.checkmark}>✔</Text>}
//               </TouchableOpacity>
//               <Text style={styles.checkboxText}>
//                 I agree to the <Text style={styles.link}>Terms & Conditions</Text> and{" "}
//                 <Text style={styles.link}>Privacy Policy</Text>.
//               </Text>
//             </View>

//             <TouchableOpacity
//               style={[styles.signUpButton, (!agree || loading) && styles.signUpButtonDisabled]}
//               disabled={!agree || loading}
//               onPress={handleSignUp}
//             >
//               <Text style={styles.signUpButtonText}>
//                 {loading ? "Processing..." : isUser ? "Sign Up" : "Apply as Therapist"}
//               </Text>
//             </TouchableOpacity>

//             <View style={styles.loginContainer}>
//               <Text style={styles.loginText}>Already have an Account? </Text>
//               <TouchableOpacity>
//                 <Link href="/" style={styles.loginLink}>
//                   Log In
//                 </Link>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//       <GDPRPopup isVisible={isGDPRPopupVisible} onClose={() => setIsGDPRPopupVisible(false)} />
//     </KeyboardAvoidingView>
//   )
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#1C1C4D",
//   },
//   scrollViewContent: {
//     flexGrow: 1,
//   },
//   innerContainer: {
//     minHeight: height,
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
//   toggleContainer: {
//     flexDirection: "row",
//     backgroundColor: "#f3f8ff",
//     borderRadius: 20,
//     marginBottom: 20,
//   },
//   toggleButton: {
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 20,
//   },
//   activeToggle: {
//     backgroundColor: "#2C2C72",
//   },
//   toggleText: {
//     fontSize: 14,
//     color: "#666",
//   },
//   activeToggleText: {
//     color: "#fff",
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
//   welcomeText: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#333",
//     textAlign: "center",
//   },
//   serenellaText: {
//     color: "#6c8af6",
//   },
//   signUpText: {
//     fontSize: 18,
//     color: "#666",
//     fontWeight: "bold",
//     marginVertical: 10,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: "bold",
//     color: "#2C2C72",
//     alignSelf: "flex-start",
//     marginTop: 15,
//     marginBottom: 5,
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
//   checkboxContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginVertical: 10,
//   },
//   checkbox: {
//     width: 20,
//     height: 20,
//     borderWidth: 1,
//     borderRadius: 3,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   checkboxUnselected: {
//     borderColor: "#666",
//   },
//   checkboxSelected: {
//     borderColor: "#6c8af6",
//     backgroundColor: "#6c8af6",
//   },
//   checkmark: {
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 14,
//   },
//   checkboxText: {
//     fontSize: 14,
//     color: "#666",
//     flex: 1,
//     flexWrap: "wrap",
//   },
//   link: {
//     color: "#6c8af6",
//     fontWeight: "bold",
//   },
//   signUpButton: {
//     width: "100%",
//     height: 50,
//     backgroundColor: "#2C2C72",
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     marginVertical: 20,
//   },
//   signUpButtonDisabled: {
//     backgroundColor: "#b0c4de",
//   },
//   signUpButtonText: {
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
//     marginTop: -5,
//     marginBottom: 5,
//   },
// })

// export default SignUpScreen

// import { useState, useEffect, useCallback } from "react"
// import {
//   StyleSheet,
//   Text,
//   View,
//   TextInput,
//   TouchableOpacity,
//   Image,
//   StatusBar,
//   ScrollView,
//   KeyboardAvoidingView,
//   Platform,
//   Dimensions,
//   Alert,
//   ActivityIndicator,
// } from "react-native"
// import { Link } from "expo-router"
// import { useRouter, useFocusEffect } from "expo-router"
// import { supabase } from "../lib/supabase"
// import GDPRPopup from "../components/GDPRPopup"
// import AddressForm from "../components/address-form"

// const { height } = Dimensions.get("window")

// const SignUpScreen = () => {
//   const router = useRouter()
//   const [isGDPRPopupVisible, setIsGDPRPopupVisible] = useState(true)
//   const [isUser, setIsUser] = useState(true)
//   const [agree, setAgree] = useState(false)
//   const [loading, setLoading] = useState(false)

//   // Common form states
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [fullName, setFullName] = useState("")
//   const [phoneNumber, setPhoneNumber] = useState("")

//   // Address states
//   const [address, setAddress] = useState("")
//   const [city, setCity] = useState("")
//   const [state, setState] = useState("")
//   const [postalCode, setPostalCode] = useState("")

//   // SOS contact for users
//   const [sosContactName, setSosContactName] = useState("")
//   const [sosContactNumber, setSosContactNumber] = useState("")
//   const [sosContactRelationship, setSosContactRelationship] = useState("")

//   // Therapist specific states
//   const [licenseNumber, setLicenseNumber] = useState("")
//   const [cnicNumber, setCnicNumber] = useState("")

//   // Error states
//   const [errors, setErrors] = useState({
//     fullName: "",
//     email: "",
//     password: "",
//     phoneNumber: "",
//     address: "",
//     city: "",
//     state: "",
//     postalCode: "",
//     licenseNumber: "",
//     cnicNumber: "",
//     sosContactName: "",
//     sosContactNumber: "",
//     sosContactRelationship: "",
//   })

//   const clearForm = useCallback(() => {
//     setEmail("")
//     setPassword("")
//     setFullName("")
//     setPhoneNumber("")
//     setAddress("")
//     setCity("")
//     setState("")
//     setPostalCode("")
//     setLicenseNumber("")
//     setCnicNumber("")
//     setSosContactName("")
//     setSosContactNumber("")
//     setSosContactRelationship("")
//     setErrors({
//       fullName: "",
//       email: "",
//       password: "",
//       phoneNumber: "",
//       address: "",
//       city: "",
//       state: "",
//       postalCode: "",
//       licenseNumber: "",
//       cnicNumber: "",
//       sosContactName: "",
//       sosContactNumber: "",
//       sosContactRelationship: "",
//     })
//     setAgree(false)
//   }, [])

//   // Clear form when component mounts
//   useEffect(() => {
//     clearForm()
//     setIsGDPRPopupVisible(true)
//   }, [clearForm])

//   // Clear form when screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       clearForm()
//     }, [clearForm]),
//   )

//   // Clear form when toggling between user and therapist
//   useEffect(() => {
//     clearForm()
//   }, [isUser, clearForm])

//   const validateForm = () => {
//     let isValid = true
//     const newErrors = { ...errors }

//     // Common validations
//     if (!fullName) {
//       newErrors.fullName = "Full Name is required"
//       isValid = false
//     }

//     if (!email) {
//       newErrors.email = "Email is required"
//       isValid = false
//     } else if (!/\S+@\S+\.\S+/.test(email)) {
//       newErrors.email = "Email is invalid"
//       isValid = false
//     }

//     if (!password) {
//       newErrors.password = "Password is required"
//       isValid = false
//     } else if (password.length < 6) {
//       newErrors.password = "Password must be at least 6 characters"
//       isValid = false
//     }

//     if (!phoneNumber) {
//       newErrors.phoneNumber = "Phone number is required"
//       isValid = false
//     } else if (!/^\d{10,}$/.test(phoneNumber.replace(/[^0-9]/g, ""))) {
//       newErrors.phoneNumber = "Please enter a valid phone number"
//       isValid = false
//     }

//     if (!address) {
//       newErrors.address = "Address is required"
//       isValid = false
//     }

//     if (!city) {
//       newErrors.city = "City is required"
//       isValid = false
//     }

//     if (!state) {
//       newErrors.state = "State is required"
//       isValid = false
//     }

//     if (!postalCode) {
//       newErrors.postalCode = "Postal code is required"
//       isValid = false
//     }

//     // User-specific validations
//     if (isUser) {
//       if (!sosContactName) {
//         newErrors.sosContactName = "Emergency contact name is required"
//         isValid = false
//       }

//       if (!sosContactNumber) {
//         newErrors.sosContactNumber = "Emergency contact number is required"
//         isValid = false
//       } else if (!/^\d{10,}$/.test(sosContactNumber.replace(/[^0-9]/g, ""))) {
//         newErrors.sosContactNumber = "Please enter a valid phone number"
//         isValid = false
//       }

//       if (!sosContactRelationship) {
//         newErrors.sosContactRelationship = "Relationship is required"
//         isValid = false
//       }
//     }

//     // Therapist-specific validations
//     if (!isUser) {
//       if (!licenseNumber) {
//         newErrors.licenseNumber = "License number is required"
//         isValid = false
//       } else if (!/^[1-9]{9,}$/.test(licenseNumber)) {
//         newErrors.licenseNumber = "License number should be at least 9 digits and contain only numbers from 1-9"
//         isValid = false
//       }

//       if (!cnicNumber) {
//         newErrors.cnicNumber = "CNIC number is required"
//         isValid = false
//       } else if (!/^\d{13}$/.test(cnicNumber.replace(/[^0-9]/g, ""))) {
//         newErrors.cnicNumber = "CNIC must be 13 digits"
//         isValid = false
//       }
//     }

//     setErrors(newErrors)
//     return isValid
//   }

//   // Function to check if a profile exists
//   const checkProfileExists = async (userId: string) => {
//     const { data, error } = await supabase
//       .from("profiles")
//       .select("id")
//       .eq("id", userId)
//       .single()
    
//     if (error) {
//       console.log("Error checking profile:", error)
//       return false
//     }
    
//     return !!data
//   }
//   const handleSignUp = async () => {
//     if (!validateForm()) return
  
//     setLoading(true)
  
//     try {
//       // 1. Create user in Supabase Auth with all necessary metadata
//       const { data: authData, error: authError } = await supabase.auth.signUp({
//         email,
//         password,
//         options: {
//           data: {
//             full_name: fullName,
//             email: email,
//             phone_number: phoneNumber,
//             address: address,
//             city: city,
//             state: state,
//             postal_code: postalCode,
//             country: "Pakistan",
//             user_type: isUser ? "client" : "therapist",
//           },
//         },
//       })
  
//       if (authError) {
//         console.error("Auth error:", authError)
//         Alert.alert("Error", `Authentication error: ${authError.message}`)
//         setLoading(false)
//         return
//       }
  
//       if (!authData.user) {
//         Alert.alert("Error", "Failed to create user account")
//         setLoading(false)
//         return
//       }
  
//       const userId = authData.user.id
//       console.log("User created with ID:", userId)


  
//       // 2. Call the create_profile function
//       const { error: profileError } = await supabase.rpc('create_profile', {
//         user_id: userId,
//         user_email: email,
//         user_full_name: fullName,
//         user_phone_number: phoneNumber,
//         user_address: address,
//         user_city: city,
//         user_state: state,
//         user_postal_code: postalCode,
//         user_country: "Pakistan",
//         user_type: isUser ? "client" : "therapist"
//       })
  
//       if (profileError) {
//         console.error("Profile creation error:", profileError)
//         //Alert.alert("Error", `Failed to create profile: ${profileError.message}`)
//         setLoading(false)
//         return
//       }
  
//       // 3. For therapists, call the create_therapist_profile function
//       if (!isUser) {
//         const { error: therapistError } = await supabase.rpc('create_therapist_profile', {
//           profile_id: userId,
//           license_number: licenseNumber,
//           cnic_number: cnicNumber
//         })
  
//         if (therapistError) {
//           console.error("Therapist profile creation error:", therapistError)
//           // Continue anyway - this is not critical
//         }
//       }
  
//       // 4. For users, call the create_emergency_contact function
//       if (isUser) {
//         const { error: emergencyContactError } = await supabase.rpc('create_emergency_contact', {
//           profile_id: userId,
//           contact_name: sosContactName,
//           contact_relationship: sosContactRelationship,
//           contact_phone: sosContactNumber
//         })
  
//         if (emergencyContactError) {
//           console.error("Emergency contact creation error:", emergencyContactError)
//           // Continue anyway - this is not critical
//         }
//       }
  
//       // Success message
//       Alert.alert(
//         "Account Created",
//         isUser
//           ? "Your account has been created successfully! Please check your email to verify your account."
//           : "Your therapist account has been created successfully! Please check your email to verify your account.",
//         [
//           {
//             text: "OK",
//             onPress: () => {
//               clearForm()
//               router.replace("/")
//             },
//           },
//         ]
//       )
//     } catch (error: any) {
//       console.error("Sign up error:", error)
//       Alert.alert("Error", error.message || "Failed to create account")
//     } finally {
//       setLoading(false)
//     }
//   }
//   // const handleSignUp = async () => {
//   //   if (!validateForm()) return

//   //   setLoading(true)

//   //   try {
//   //     // 1. Create user in Supabase Auth
//   //     const { data: authData, error: authError } = await supabase.auth.signUp({
//   //       email,
//   //       password,
//   //       options: {
//   //         data: {
//   //           full_name: fullName,
//   //           phone_number: phoneNumber,
//   //           address: address,
//   //           city: city,
//   //           state: state,
//   //           postal_code: postalCode,
//   //           country: "Pakistan",
//   //           user_type: isUser ? "client" : "therapist",
//   //         },
//   //       },
//   //     })

//   //     if (authError) {
//   //       console.error("Auth error:", authError)
//   //       throw authError
//   //     }

//   //     if (!authData.user) {
//   //       Alert.alert("Error", "Failed to create user account")
//   //       setLoading(false)
//   //       return
//   //     }

//   //     const userId = authData.user.id
//   //     console.log("User created with ID:", userId)

//   //     // 2. Create profile in profiles table
//   //     const profileData = {
//   //       id: userId,
//   //       email,
//   //       full_name: fullName,
//   //       phone_number: phoneNumber,
//   //       address,
//   //       city,
//   //       state,
//   //       postal_code: postalCode,
//   //       country: "Pakistan",
//   //       user_type: isUser ? "client" : "therapist",
//   //       onboarding_completed: false,
//   //     }

//   //     const { error: profileError } = await supabase.from("profiles").insert([profileData])

//   //     if (profileError) {
//   //       console.error("Profile creation error:", profileError)
//   //       throw new Error(`Failed to create profile: ${profileError.message}`)
//   //     }

//   //     console.log("Profile created successfully")

//   //     // Wait a moment to ensure the profile is committed to the database
//   //     await new Promise(resolve => setTimeout(resolve, 1000))

//   //     // Verify the profile exists before continuing
//   //     const profileExists = await checkProfileExists(userId)
//   //     if (!profileExists) {
//   //       console.log("Profile not found after creation, waiting longer...")
//   //       await new Promise(resolve => setTimeout(resolve, 2000))
//   //     }

//   //     // 3. Handle user-specific or therapist-specific data
//   //     if (isUser) {
//   //       // Create emergency contact
//   //       const emergencyContactData = {
//   //         profile_id: userId,
//   //         name: sosContactName,
//   //         relationship: sosContactRelationship,
//   //         phone_number: sosContactNumber,
//   //         is_primary: true,
//   //       }

//   //       const { error: emergencyContactError } = await supabase.from("emergency_contacts").insert([emergencyContactData])

//   //       if (emergencyContactError) {
//   //         console.error("Emergency contact creation error:", emergencyContactError)
//   //         // Don't throw error, just log it
//   //       } else {
//   //         console.log("Emergency contact created successfully")
//   //       }

//   //       Alert.alert(
//   //         "Success", 
//   //         "Account created successfully! Please check your email to verify your account.",
//   //         [{ text: "OK", onPress: () => router.replace("/") }]
//   //       )
//   //     } else {
//   //       // Create therapist profile
//   //       const therapistData = {
//   //         profile_id: userId,
//   //         license_number: licenseNumber,
//   //         cnic_number: cnicNumber,
//   //         is_verified: false,
//   //         bio: "",
//   //         education: "",
//   //         years_of_experience: 0,
//   //         hourly_rate: 0,
//   //       }

//   //       const { error: therapistError } = await supabase.from("therapist_profiles").insert([therapistData])

//   //       if (therapistError) {
//   //         console.error("Therapist profile creation error:", therapistError)
//   //         // Don't throw error, just log it
//   //       } else {
//   //         console.log("Therapist profile created successfully")
//   //       }

//   //       Alert.alert(
//   //         "Success",
//   //         "Therapist account created successfully! Please check your email to verify your account.",
//   //         [{ text: "OK", onPress: () => router.replace("/") }]
//   //       )
//   //     }

//   //     clearForm()
//   //   } catch (error: any) {
//   //     console.error("Sign up error:", error)
//   //     Alert.alert("Error", error.message || "Failed to create account")
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
//     >
//       <StatusBar barStyle="light-content" backgroundColor="#1C1C4D" />
//       <ScrollView contentContainerStyle={styles.scrollViewContent} bounces={false}>
//         <View style={styles.innerContainer}>
//           <View style={styles.imageContainer}>
//             <Image source={require("../assets/images/meditation.jpg")} style={styles.image} />
//           </View>

//           <View style={styles.toggleContainer}>
//             <TouchableOpacity
//               style={[styles.toggleButton, isUser && styles.activeToggle]}
//               onPress={() => setIsUser(true)}
//             >
//               <Text style={[styles.toggleText, isUser && styles.activeToggleText]}>User</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.toggleButton, !isUser && styles.activeToggle]}
//               onPress={() => setIsUser(false)}
//             >
//               <Text style={[styles.toggleText, !isUser && styles.activeToggleText]}>Therapist</Text>
//             </TouchableOpacity>
//           </View>

//           <View style={styles.formContainer}>
//             <Text style={styles.welcomeText}>
//               Welcome to <Text style={styles.serenellaText}>Serenella!</Text>
//             </Text>
//             <Text style={styles.signUpText}>Sign Up</Text>

//             {/* Common Fields for Both User Types */}
//             <TextInput
//               style={styles.input}
//               placeholder="Full Name"
//               placeholderTextColor="#666"
//               value={fullName}
//               onChangeText={setFullName}
//             />
//             {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Email"
//               placeholderTextColor="#666"
//               keyboardType="email-address"
//               value={email}
//               onChangeText={setEmail}
//               autoCapitalize="none"
//             />
//             {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Password"
//               placeholderTextColor="#666"
//               secureTextEntry
//               value={password}
//               onChangeText={setPassword}
//             />
//             {errors.password ? <Text style={styles.errorText}>{errors.password}</Text> : null}

//             <TextInput
//               style={styles.input}
//               placeholder="Phone Number"
//               placeholderTextColor="#666"
//               keyboardType="phone-pad"
//               value={phoneNumber}
//               onChangeText={setPhoneNumber}
//             />
//             {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}

//             {/* Address Fields */}
//             <Text style={styles.sectionTitle}>Address Information</Text>
//             <AddressForm
//               address={address}
//               setAddress={setAddress}
//               city={city}
//               setCity={setCity}
//               state={state}
//               setState={setState}
//               postalCode={postalCode}
//               setPostalCode={setPostalCode}
//               errors={{
//                 address: errors.address,
//                 city: errors.city,
//                 state: errors.state,
//                 postalCode: errors.postalCode,
//               }}
//             />

//             {/* User-specific Fields */}
//             {isUser && (
//               <>
//                 <Text style={styles.sectionTitle}>Emergency Contact</Text>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="Emergency Contact Name"
//                   placeholderTextColor="#666"
//                   value={sosContactName}
//                   onChangeText={setSosContactName}
//                 />
//                 {errors.sosContactName ? <Text style={styles.errorText}>{errors.sosContactName}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="Emergency Contact Number"
//                   placeholderTextColor="#666"
//                   keyboardType="phone-pad"
//                   value={sosContactNumber}
//                   onChangeText={setSosContactNumber}
//                 />
//                 {errors.sosContactNumber ? <Text style={styles.errorText}>{errors.sosContactNumber}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="Relationship to Emergency Contact"
//                   placeholderTextColor="#666"
//                   value={sosContactRelationship}
//                   onChangeText={setSosContactRelationship}
//                 />
//                 {errors.sosContactRelationship ? (
//                   <Text style={styles.errorText}>{errors.sosContactRelationship}</Text>
//                 ) : null}
//               </>
//             )}

//             {/* Therapist-specific Fields */}
//             {!isUser && (
//               <>
//                 <Text style={styles.sectionTitle}>Professional Information</Text>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="License Number"
//                   placeholderTextColor="#666"
//                   value={licenseNumber}
//                   onChangeText={setLicenseNumber}
//                   keyboardType="numeric"
//                 />
//                 {errors.licenseNumber ? <Text style={styles.errorText}>{errors.licenseNumber}</Text> : null}

//                 <TextInput
//                   style={styles.input}
//                   placeholder="CNIC Number (13 digits)"
//                   placeholderTextColor="#666"
//                   keyboardType="numeric"
//                   value={cnicNumber}
//                   onChangeText={setCnicNumber}
//                   maxLength={13}
//                 />
//                 {errors.cnicNumber ? <Text style={styles.errorText}>{errors.cnicNumber}</Text> : null}
//               </>
//             )}

//             <View style={styles.checkboxContainer}>
//               <TouchableOpacity
//                 style={[styles.checkbox, agree ? styles.checkboxSelected : styles.checkboxUnselected]}
//                 onPress={() => setAgree(!agree)}
//               >
//                 {agree && <Text style={styles.checkmark}>✔</Text>}
//               </TouchableOpacity>
//               <Text style={styles.checkboxText}>
//                 I agree to the <Text style={styles.link}>Terms & Conditions</Text> and{" "}
//                 <Text style={styles.link}>Privacy Policy</Text>.
//               </Text>
//             </View>

//             <TouchableOpacity
//               style={[styles.signUpButton, (!agree || loading) && styles.signUpButtonDisabled]}
//               disabled={!agree || loading}
//               onPress={handleSignUp}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#fff" size="small" />
//               ) : (
//                 <Text style={styles.signUpButtonText}>
//                   {isUser ? "Sign Up" : "Apply as Therapist"}
//                 </Text>
//               )}
//             </TouchableOpacity>

//             <View style={styles.loginContainer}>
//               <Text style={styles.loginText}>Already have an Account? </Text>
//               <TouchableOpacity>
//                 <Link href="/" style={styles.loginLink}>
//                   Log In
//                 </Link>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </ScrollView>
//       <GDPRPopup isVisible={isGDPRPopupVisible} onClose={() => setIsGDPRPopupVisible(false)} />
//     </KeyboardAvoidingView>
//   )
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#1C1C4D",
//   },
//   scrollViewContent: {
//     flexGrow: 1,
//   },
//   innerContainer: {
//     minHeight: height,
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
//   toggleContainer: {
//     flexDirection: "row",
//     backgroundColor: "#f3f8ff",
//     borderRadius: 20,
//     marginBottom: 20,
//   },
//   toggleButton: {
//     paddingVertical: 10,
//     paddingHorizontal: 20,
//     borderRadius: 20,
//   },
//   activeToggle: {
//     backgroundColor: "#2C2C72",
//   },
//   toggleText: {
//     fontSize: 14,
//     color: "#666",
//   },
//   activeToggleText: {
//     color: "#fff",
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
//   welcomeText: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#333",
//     textAlign: "center",
//   },
//   serenellaText: {
//     color: "#6c8af6",
//   },
//   signUpText: {
//     fontSize: 18,
//     color: "#666",
//     fontWeight: "bold",
//     marginVertical: 10,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: "bold",
//     color: "#2C2C72",
//     alignSelf: "flex-start",
//     marginTop: 15,
//     marginBottom: 5,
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
//   checkboxContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginVertical: 10,
//   },
//   checkbox: {
//     width: 20,
//     height: 20,
//     borderWidth: 1,
//     borderRadius: 3,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   checkboxUnselected: {
//     borderColor: "#666",
//   },
//   checkboxSelected: {
//     borderColor: "#6c8af6",
//     backgroundColor: "#6c8af6",
//   },
//   checkmark: {
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 14,
//   },
//   checkboxText: {
//     fontSize: 14,
//     color: "#666",
//     flex: 1,
//     flexWrap: "wrap",
//   },
//   link: {
//     color: "#6c8af6",
//     fontWeight: "bold",
//   },
//   signUpButton: {
//     width: "100%",
//     height: 50,
//     backgroundColor: "#2C2C72",
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     marginVertical: 20,
//   },
//   signUpButtonDisabled: {
//     backgroundColor: "#b0c4de",
//   },
//   signUpButtonText: {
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
//     marginTop: -5,
//     marginBottom: 5,
//   },
// })

// export default SignUpScreen

import { useState, useEffect, useCallback } from "react"
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native"
import { Link } from "expo-router"
import { useRouter, useFocusEffect } from "expo-router"
import { supabase } from "../lib/supabase"
import GDPRPopup from "../components/GDPRPopup"
import AddressForm from "../components/address-form"
import React from "react"

const { height } = Dimensions.get("window")

const SignUpScreen = () => {
  const router = useRouter()
  const [isGDPRPopupVisible, setIsGDPRPopupVisible] = useState(true)
  const [isUser, setIsUser] = useState(true)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)

  // Common form states
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")

  // Address states (for users only)
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [postalCode, setPostalCode] = useState("")

  // SOS contact for users
  const [sosContactName, setSosContactName] = useState("")
  const [sosContactNumber, setSosContactNumber] = useState("")
  const [sosContactRelationship, setSosContactRelationship] = useState("")

  // Therapist specific states
  const [licenseNumber, setLicenseNumber] = useState("")
  const [cnicNumber, setCnicNumber] = useState("")
  const [education, setEducation] = useState("")
  const [yearsOfExperience, setYearsOfExperience] = useState("")
  const [hourlyRate, setHourlyRate] = useState("")

  // Error states
  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    phoneNumber: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    licenseNumber: "",
    cnicNumber: "",
    sosContactName: "",
    sosContactNumber: "",
    sosContactRelationship: "",
    education: "",
    yearsOfExperience: "",
    hourlyRate: "",
  })

  const clearForm = useCallback(() => {
    setEmail("")
    setPassword("")
    setFullName("")
    setPhoneNumber("")
    setAddress("")
    setCity("")
    setState("")
    setPostalCode("")
    setLicenseNumber("")
    setCnicNumber("")
    setSosContactName("")
    setSosContactNumber("")
    setSosContactRelationship("")
    setEducation("")
    setYearsOfExperience("")
    setHourlyRate("")
    setErrors({
      fullName: "",
      email: "",
      password: "",
      phoneNumber: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      licenseNumber: "",
      cnicNumber: "",
      sosContactName: "",
      sosContactNumber: "",
      sosContactRelationship: "",
      education: "",
      yearsOfExperience: "",
      hourlyRate: "",
    })
    setAgree(false)
  }, [])

  // Clear form when component mounts
  useEffect(() => {
    clearForm()
    setIsGDPRPopupVisible(true)
  }, [clearForm])

  // Clear form when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      clearForm()
    }, [clearForm]),
  )

  // Clear form when toggling between user and therapist
  useEffect(() => {
    clearForm()
  }, [isUser, clearForm])

  const validateForm = () => {
    let isValid = true
    const newErrors = { ...errors }

    // Common validations
    if (!fullName) {
      newErrors.fullName = "Full Name is required"
      isValid = false
    }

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

    if (!phoneNumber) {
      newErrors.phoneNumber = "Phone number is required"
      isValid = false
    } else if (!/^\d{10,}$/.test(phoneNumber.replace(/[^0-9]/g, ""))) {
      newErrors.phoneNumber = "Please enter a valid phone number"
      isValid = false
    }

    // User-specific validations
    if (isUser) {
      if (!address) {
        newErrors.address = "Address is required"
        isValid = false
      }

      if (!city) {
        newErrors.city = "City is required"
        isValid = false
      }

      if (!state) {
        newErrors.state = "State is required"
        isValid = false
      }

      if (!postalCode) {
        newErrors.postalCode = "Postal code is required"
        isValid = false
      }

      if (!sosContactName) {
        newErrors.sosContactName = "Emergency contact name is required"
        isValid = false
      }

      if (!sosContactNumber) {
        newErrors.sosContactNumber = "Emergency contact number is required"
        isValid = false
      } else if (!/^\d{10,}$/.test(sosContactNumber.replace(/[^0-9]/g, ""))) {
        newErrors.sosContactNumber = "Please enter a valid phone number"
        isValid = false
      }

      if (!sosContactRelationship) {
        newErrors.sosContactRelationship = "Relationship is required"
        isValid = false
      }
    }

    // Therapist-specific validations
    if (!isUser) {
      if (!licenseNumber) {
        newErrors.licenseNumber = "License number is required"
        isValid = false
      } else if (!/^[1-9]{9,}$/.test(licenseNumber)) {
        newErrors.licenseNumber = "License number should be at least 9 digits and contain only numbers from 1-9"
        isValid = false
      }

      if (!cnicNumber) {
        newErrors.cnicNumber = "CNIC number is required"
        isValid = false
      } else if (!/^\d{13}$/.test(cnicNumber.replace(/[^0-9]/g, ""))) {
        newErrors.cnicNumber = "CNIC must be 13 digits"
        isValid = false
      }

      if (!education) {
        newErrors.education = "Education is required"
        isValid = false
      }

      if (!yearsOfExperience) {
        newErrors.yearsOfExperience = "Years of experience is required"
        isValid = false
      } else if (isNaN(Number(yearsOfExperience)) || Number(yearsOfExperience) < 0) {
        newErrors.yearsOfExperience = "Please enter a valid number"
        isValid = false
      }

      if (!hourlyRate) {
        newErrors.hourlyRate = "Hourly rate is required"
        isValid = false
      } else if (isNaN(Number(hourlyRate)) || Number(hourlyRate) <= 0) {
        newErrors.hourlyRate = "Please enter a valid rate"
        isValid = false
      }
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSignUp = async () => {
    if (!validateForm()) return

    setLoading(true)

    try {
      // First, check if the email already exists
      const { data: existingUsers, error: checkError } = await supabase
        .from("profiles")
        .select("email")
        .eq("email", email)
        .limit(1)

      if (checkError) {
        console.error("Error checking existing user:", checkError)
        Alert.alert("Error", "Could not verify email availability")
        setLoading(false)
        return
      }

      if (existingUsers && existingUsers.length > 0) {
        Alert.alert("Error", "This email is already registered")
        setLoading(false)
        return
      }

      // Create user in Supabase Auth with metadata included in the initial signup
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        
      })

      if (authError) {
        console.error("Auth error:", authError)
        Alert.alert("Error", `Authentication error: ${authError.message}`)
        setLoading(false)
        return
      }

      if (!authData.user) {
        Alert.alert("Error", "Failed to create user account")
        setLoading(false)
        return
      }

      const userId = authData.user.id
      console.log("User created with ID:", userId)

      // 2. For regular users, create profile and emergency contact
      if (isUser) {
        // Create profile for regular users
        const { error: profileError } = await supabase.from("profiles").insert([
          {
            id: userId,
            email: email,
            full_name: fullName,
            phone_number: phoneNumber,
            address: address,
            city: city,
            state: state,
            postal_code: postalCode,
            country: "Pakistan",
          },
        ])

        if (profileError) {
          console.error("Profile creation error:", profileError)
          Alert.alert(
            "Warning",
            `Profile creation error: ${profileError.message}. You may need to complete your profile later.`,
          )
          // Continue anyway since the auth user was created
        }

        // Create emergency contact for regular users
        const { error: emergencyContactError } = await supabase.from("emergency_contacts").insert([
          {
            profile_id: userId,
            name: sosContactName,
            relationship: sosContactRelationship,
            phone_number: sosContactNumber,
            is_primary: true,
          },
        ])

        if (emergencyContactError) {
          console.error("Emergency contact creation error:", emergencyContactError)
          // Continue anyway - this is not critical
        }
      }
      // 3. For therapists, only create therapist profile
      else {
        const { error: therapistError } = await supabase.from("therapist_profiles").insert([
          {
            id: userId, // Using auth_id as primary key as per updated schema
            education: education,
            is_verified: false,
            years_of_experience: Number.parseInt(yearsOfExperience),
            license_number: licenseNumber,
            cnic_number: cnicNumber,
            hourly_rate: Number.parseFloat(hourlyRate),
          },
        ])

        if (therapistError) {
          console.error("Therapist profile creation error:", therapistError)
          Alert.alert(
            "Warning",
            `Therapist profile creation error: ${therapistError.message}. You may need to complete your profile later.`,
          )
          // Continue anyway since the auth user was created
        }
      }

      // Success message
      Alert.alert(
        "Account Created",
        isUser
          ? "Your account has been created successfully! Please check your email to verify your account."
          : "Your therapist account has been created successfully! Please check your email to verify your account.",
        [
          {
            text: "OK",
            onPress: () => {
              clearForm()
              router.replace("/")
            },
          },
        ],
      )
    } catch (error: any) {
      console.error("Sign up error:", error)
      Alert.alert("Error", error.message || "Failed to create account")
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
              onPress={() => setIsUser(true)}
            >
              <Text style={[styles.toggleText, isUser && styles.activeToggleText]}>User</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, !isUser && styles.activeToggle]}
              onPress={() => setIsUser(false)}
            >
              <Text style={[styles.toggleText, !isUser && styles.activeToggleText]}>Therapist</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.welcomeText}>
              Welcome to <Text style={styles.serenellaText}>Serenella!</Text>
            </Text>
            <Text style={styles.signUpText}>Sign Up</Text>

            {/* Common Fields for Both User Types */}
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#666"
              value={fullName}
              onChangeText={setFullName}
            />
            {errors.fullName ? <Text style={styles.errorText}>{errors.fullName}</Text> : null}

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

            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor="#666"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
            />
            {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}

            {/* Address Fields - Only for Users */}
            {isUser && (
              <>
                <Text style={styles.sectionTitle}>Address Information</Text>
                <AddressForm
                  address={address}
                  setAddress={setAddress}
                  city={city}
                  setCity={setCity}
                  state={state}
                  setState={setState}
                  postalCode={postalCode}
                  setPostalCode={setPostalCode}
                  errors={{
                    address: errors.address,
                    city: errors.city,
                    state: errors.state,
                    postalCode: errors.postalCode,
                  }}
                />
              </>
            )}

            {/* User-specific Fields */}
            {isUser && (
              <>
                <Text style={styles.sectionTitle}>Emergency Contact</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Emergency Contact Name"
                  placeholderTextColor="#666"
                  value={sosContactName}
                  onChangeText={setSosContactName}
                />
                {errors.sosContactName ? <Text style={styles.errorText}>{errors.sosContactName}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="Emergency Contact Number"
                  placeholderTextColor="#666"
                  keyboardType="phone-pad"
                  value={sosContactNumber}
                  onChangeText={setSosContactNumber}
                />
                {errors.sosContactNumber ? <Text style={styles.errorText}>{errors.sosContactNumber}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="Relationship to Emergency Contact"
                  placeholderTextColor="#666"
                  value={sosContactRelationship}
                  onChangeText={setSosContactRelationship}
                />
                {errors.sosContactRelationship ? (
                  <Text style={styles.errorText}>{errors.sosContactRelationship}</Text>
                ) : null}
              </>
            )}

            {/* Therapist-specific Fields */}
            {!isUser && (
              <>
                <Text style={styles.sectionTitle}>Professional Information</Text>
                <TextInput
                  style={styles.input}
                  placeholder="License Number"
                  placeholderTextColor="#666"
                  value={licenseNumber}
                  onChangeText={setLicenseNumber}
                  keyboardType="numeric"
                />
                {errors.licenseNumber ? <Text style={styles.errorText}>{errors.licenseNumber}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="CNIC Number (13 digits)"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={cnicNumber}
                  onChangeText={setCnicNumber}
                  maxLength={13}
                />
                {errors.cnicNumber ? <Text style={styles.errorText}>{errors.cnicNumber}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="Education (e.g., MS Psychology)"
                  placeholderTextColor="#666"
                  value={education}
                  onChangeText={setEducation}
                />
                {errors.education ? <Text style={styles.errorText}>{errors.education}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="Years of Experience"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={yearsOfExperience}
                  onChangeText={setYearsOfExperience}
                />
                {errors.yearsOfExperience ? <Text style={styles.errorText}>{errors.yearsOfExperience}</Text> : null}

                <TextInput
                  style={styles.input}
                  placeholder="Hourly Rate (PKR)"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  value={hourlyRate}
                  onChangeText={setHourlyRate}
                />
                {errors.hourlyRate ? <Text style={styles.errorText}>{errors.hourlyRate}</Text> : null}
              </>
            )}

            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={[styles.checkbox, agree ? styles.checkboxSelected : styles.checkboxUnselected]}
                onPress={() => setAgree(!agree)}
              >
                {agree && <Text style={styles.checkmark}>✔</Text>}
              </TouchableOpacity>
              <Text style={styles.checkboxText}>
                I agree to the <Text style={styles.link}>Terms & Conditions</Text> and{" "}
                <Text style={styles.link}>Privacy Policy</Text>.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.signUpButton, (!agree || loading) && styles.signUpButtonDisabled]}
              disabled={!agree || loading}
              onPress={handleSignUp}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.signUpButtonText}>{isUser ? "Sign Up" : "Apply as Therapist"}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an Account? </Text>
              <TouchableOpacity>
                <Link href="/" style={styles.loginLink}>
                  Log In
                </Link>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
      <GDPRPopup isVisible={isGDPRPopupVisible} onClose={() => setIsGDPRPopupVisible(false)} />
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
    textAlign: "center",
  },
  serenellaText: {
    color: "#6c8af6",
  },
  signUpText: {
    fontSize: 18,
    color: "#666",
    fontWeight: "bold",
    marginVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2C2C72",
    alignSelf: "flex-start",
    marginTop: 15,
    marginBottom: 5,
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
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  checkboxUnselected: {
    borderColor: "#666",
  },
  checkboxSelected: {
    borderColor: "#6c8af6",
    backgroundColor: "#6c8af6",
  },
  checkmark: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  checkboxText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
    flexWrap: "wrap",
  },
  link: {
    color: "#6c8af6",
    fontWeight: "bold",
  },
  signUpButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#2C2C72",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  signUpButtonDisabled: {
    backgroundColor: "#b0c4de",
  },
  signUpButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  loginContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  loginText: {
    fontSize: 14,
    color: "#666",
  },
  loginLink: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2C2C72",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -5,
    marginBottom: 5,
  },
})

export default SignUpScreen

