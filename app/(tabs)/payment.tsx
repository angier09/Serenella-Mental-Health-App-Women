import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { supabase } from "../../lib/supabase"
import { useTheme } from "../../context/ThemeContext"
import React, { useState } from "react"

const PaymentScreen = () => {
  const router = useRouter()
  const { isDarkTheme, theme } = useTheme()
  const params = useLocalSearchParams()

  const {
    therapistId = "",
    therapistName = "Therapist",
    sessionDate = "",
    hourlyRate = "0",
    duration = "60",
    selectedDate = "",
    selectedTime = "",
  } = params

  const [isProcessing, setIsProcessing] = useState(false)
  const [cardNumber, setCardNumber] = useState("")
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")
  const [nameOnCard, setNameOnCard] = useState("")

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\\D/g, "")
    const formatted = cleaned.replace(/(\\d{4})(?=\\d)/g, "$1 ")
    return formatted.slice(0, 19)
  }

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\\D/g, "")
    if (cleaned.length > 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`
    }
    return cleaned
  }

  const processPayment = async () => {
    if (!cardNumber || cardNumber.replace(/\\s/g, "").length < 16) {
      Alert.alert("Error", "Please enter a valid card number")
      return
    }

    if (!expiryDate || expiryDate.length < 5) {
      Alert.alert("Error", "Please enter a valid expiry date")
      return
    }

    if (!cvv || cvv.length < 3) {
      Alert.alert("Error", "Please enter a valid CVV")
      return
    }

    if (!nameOnCard) {
      Alert.alert("Error", "Please enter the name on card")
      return
    }

    setIsProcessing(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        Alert.alert("Error", "You must be logged in to complete payment")
        router.replace("../")
        return
      }

      const { data, error } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          therapist_id: therapistId,
          session_date: sessionDate,
          duration_minutes: Number(duration) || 60,
          status: "scheduled",
          notes: `Appointment with ${therapistName}`,
        })
        .select()

      if (error) throw error

      Alert.alert("Success", "Payment successful! Your appointment has been booked.", [
        { text: "OK", onPress: () => router.replace("/appointments") },
      ])
    } catch (error) {
      console.error("Error processing payment:", error)
      Alert.alert("Error", "Failed to process payment. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const amount = Number(hourlyRate) * (Number(duration) / 60)

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.summaryCard, { backgroundColor: theme.background }]}>
          <Text style={[styles.summaryTitle, { color: theme.text }]}>Appointment Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.text }]}>Therapist:</Text>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{therapistName}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.text }]}>Date:</Text>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{selectedDate}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.text }]}>Time:</Text>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{selectedTime}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.text }]}>Duration:</Text>
            <Text style={[styles.summaryValue, { color: theme.text }]}>{duration} minutes</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: theme.text }]}>Total Amount:</Text>
            <Text style={[styles.totalValue, { color: theme.primary }]}>${amount.toFixed(2)}</Text>
          </View>
        </View>

        <View style={[styles.paymentCard, { backgroundColor: theme.background }]}>
          <Text style={[styles.paymentTitle, { color: theme.text }]}>Payment Details</Text>

          <Text style={[styles.inputLabel, { color: theme.text }]}>Card Number</Text>
          <View style={[styles.inputContainer, { backgroundColor: theme.inputBackground }]}>
            <Ionicons name="card-outline" size={20} color={theme.secondary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="1234 5678 9012 3456"
              placeholderTextColor={theme.inputText}
              value={cardNumber}
              onChangeText={(text) => setCardNumber(formatCardNumber(text))}
              keyboardType="numeric"
              maxLength={19}
            />
          </View>

          <Text style={[styles.inputLabel, { color: theme.text }]}>Name on Card</Text>
          <View style={[styles.inputContainer, { backgroundColor: theme.inputBackground }]}>
            <Ionicons name="person-outline" size={20} color={theme.secondary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="John Doe"
              placeholderTextColor={theme.inputText}
              value={nameOnCard}
              onChangeText={setNameOnCard}
            />
          </View>

          <View style={styles.rowContainer}>
            <View style={styles.halfColumn}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>Expiry Date</Text>
              <View style={[styles.inputContainer, { backgroundColor: theme.inputBackground }]}>
                <Ionicons name="calendar-outline" size={20} color={theme.secondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="MM/YY"
                  placeholderTextColor={theme.inputText}
                  value={expiryDate}
                  onChangeText={(text) => setExpiryDate(formatExpiryDate(text))}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
            </View>

            <View style={styles.halfColumn}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>CVV</Text>
              <View style={[styles.inputContainer, { backgroundColor: theme.inputBackground }]}>
                <Ionicons name="lock-closed-outline" size={20} color={theme.secondary} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="123"
                  placeholderTextColor={theme.inputText}
                  value={cvv}
                  onChangeText={(text) => setCvv(text.replace(/\\D/g, "").slice(0, 3))}
                  keyboardType="numeric"
                  maxLength={3}
                  secureTextEntry
                />
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.payButton, { backgroundColor: theme.primary }]}
          onPress={processPayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color={theme.buttonText} />
          ) : (
            <Text style={[styles.payButtonText, { color: theme.buttonText }]}>PAY ${amount.toFixed(2)}</Text>
          )}
        </TouchableOpacity>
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
  summaryCard: {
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
  summaryTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#555",
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "bold",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2C2C72",
  },
  paymentCard: {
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
  paymentTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F0F0",
    borderRadius: 10,
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfColumn: {
    width: "48%",
  },
  payButton: {
    backgroundColor: "#2C2C72",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 30,
  },
  payButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
})

export default PaymentScreen
