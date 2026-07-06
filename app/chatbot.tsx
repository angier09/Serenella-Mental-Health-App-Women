import { useState } from "react"
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  type ListRenderItem,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native"
import Animated, { SlideInUp, SlideInDown } from "react-native-reanimated"
import { LinearGradient } from "expo-linear-gradient"
import { RockSalt_400Regular } from "@expo-google-fonts/rock-salt"
import Icon from "react-native-vector-icons/MaterialIcons"
import { useFonts } from "expo-font"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useTheme } from "../context/ThemeContext"
import Groq from "groq-sdk"

// Initialize Groq SDK
const groqApiKey = process.env.EXPO_PUBLIC_GROQ_API_KEY
const groq = groqApiKey ? new Groq({ apiKey: groqApiKey }) : null

// Define the type for each message
type Message = {
  id: string
  text: string
  from: "user" | "bot"
}

const ChatbotScreen = () => {
  const router = useRouter()
  const { isDarkTheme, theme } = useTheme()
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", text: "Hello! How can I assist you today?", from: "bot" },
  ])
  const [userInput, setUserInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Function to generate response using Groq
  const generateResponse = async (prompt: string): Promise<string> => {
    try {
      setIsLoading(true)
      if (!groq) {
        return "The chatbot is not configured yet. Please add EXPO_PUBLIC_GROQ_API_KEY to your local .env file."
      }

      console.log("Sending request to Groq...")

      const completion = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [ { 
          role: "system", 
          content: "You are a precise and concise AI therapist. Always provide short, factual, and to-the-point responses, under 200 words. Make sure that your responses ae kind, empathetic and in accordance to the community guidelines of responding to mental-health related queries." 
        }
        ,{ role: "user", content: prompt }],
      })

      console.log("Groq API Response:", completion)

      return completion.choices[0]?.message?.content || "I couldn't generate a response."

    } catch (error) {
      console.error("Error generating response:", error)
      return "Sorry, I encountered an error while processing your request. Please try again later."
    } finally {
      setIsLoading(false)
    }
  }

  // Handle sending user messages
  const handleSend = async () => {
    if (userInput.trim() === "") return

    const userMessage: Message = {
      id: Date.now().toString(),
      text: userInput,
      from: "user",
    }

    setMessages((prev) => [...prev, userMessage])

    const userMessageText = userInput
    setUserInput("")

    const loadingMessageId = (Date.now() + 1).toString()
    setMessages((prev) => [...prev, { id: loadingMessageId, text: "Thinking...", from: "bot" }])

    try {
      const generatedResponse = await generateResponse(userMessageText)

      setMessages((prev) =>
        prev.map((msg) => (msg.id === loadingMessageId ? { ...msg, text: generatedResponse } : msg)),
      )
    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === loadingMessageId
            ? { ...msg, text: "Sorry, I couldn't generate a response. Please try again." }
            : msg,
        ),
      )
      Alert.alert("Error", "Failed to generate a response. Please try again.")
    }
  }

  // Function to render messages
  const renderMessage: ListRenderItem<Message> = ({ item }) => {
    if (item.from === "bot") {
      return (
        <Animated.View entering={SlideInDown} style={styles.botMessage}>
          <LinearGradient colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]} style={styles.glassEffect}>
            {item.text === "Thinking..." ? (
              <ActivityIndicator size="small" color={theme.text} />
            ) : (
              <Text style={[styles.botText, { color: theme.text }]}>{item.text}</Text>
            )}
          </LinearGradient>
        </Animated.View>
      )
    }
    return (
      <Animated.View entering={SlideInUp} style={[styles.userMessage, { backgroundColor: theme.card }]}>
        <Text style={[styles.userText, { color: theme.text }]}>{item.text}</Text>
      </Animated.View>
    )
  }

  const [fontsLoaded] = useFonts({
    RockSalt: RockSalt_400Regular,
  })

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar barStyle={isDarkTheme ? "light-content" : "dark-content"} backgroundColor={theme.background} />
      <View>
        <TouchableOpacity onPress={() => router.replace("/dashboard")}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Serenella</Text>
      </View>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.chatContent}
      />
      <View style={[styles.inputContainer, { borderColor: theme.border }]}>
        <TextInput
          style={[styles.input, { backgroundColor: theme.card, color: theme.text }]}
          placeholder="Type your message..."
          placeholderTextColor={isDarkTheme ? "#ccc" : "#555"}
          value={userInput}
          onChangeText={setUserInput}
          editable={!isLoading}
        />
        {userInput.trim().length > 0 && (
          <TouchableOpacity
            style={[styles.sendButton, { backgroundColor: theme.primary }, isLoading && { opacity: 0.5 }]}
            onPress={handleSend}
            disabled={isLoading}
          >
            <Icon name="send" size={24} color={theme.buttonText} />
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  )
}

// Styles remain the same
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1C1C4D",
    paddingTop: 20,
    paddingHorizontal: 5,
  },
  chatContent: {
    padding: 10,
  },
  botMessage: {
    marginVertical: 10,
    alignSelf: "flex-start",
    maxWidth: "80%",
  },
  userMessage: {
    marginVertical: 10,
    alignSelf: "flex-end",
    backgroundColor: "#ffffff",
    padding: 10,
    borderRadius: 10,
    maxWidth: "80%",
  },
  glassEffect: {
    padding: 10,
    borderRadius: 10,
  },
  botText: {
    color: "#fff",
  },
  userText: {
    color: "#333",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#333",
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 30,
    marginRight: 10,
    color: "#333",
  },
  sendButton: {
    backgroundColor: "#1E88E5",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 30,
  },
  title: {
    color: "white",
    fontFamily: "RockSalt",
    textAlign: "center",
    fontSize: 32,
    margin: 10,
  },
})

export default ChatbotScreen
