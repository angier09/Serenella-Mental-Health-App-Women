import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  Dimensions,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { ArrowLeft } from 'lucide-react-native';
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext"; // Import ThemeContext

const { width } = Dimensions.get('window');

export default function ProgressScreen({}) {
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme(); // Access theme from context

  const [selectedDates, setSelectedDates] = useState({
    '2024-12-01': { selected: true, selectedColor: '#5050BE' },
    '2024-12-02': { selected: true, selectedColor: '#5050BE' },
    '2024-12-04': { selected: true, selectedColor: '#5050BE' },
    '2024-12-05': { selected: true, selectedColor: '#5050BE' },
    '2024-12-08': { selected: true, selectedColor: '#5050BE' },
  });

  const onDayPress = (day: any) => {
    console.log('Selected day', day);
    // Update selected dates logic here
  };

  return (
    <SafeAreaView style={[styles.container,{ backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace("/dashboard")}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.title,{color: theme.text}]}>Your Progress</Text>
        <Text style={[styles.subtitle,{color: theme.text}]}>
          Track how much consistent you are with hobbies
        </Text>

        <View style={styles.datePickerContainer}>
          <Text style={styles.dateRange}>09/12/2024 - 15/12/2024</Text>
        </View>

        <Calendar
          style={styles.calendar}
          theme={{
            calendarBackground: '#2D2D7A',
            monthTextColor: '#FFFFFF',
            textSectionTitleColor: '#FFFFFF',
            dayTextColor: '#FFFFFF',
            selectedDayBackgroundColor: '#2D2D7A',
            selectedDayTextColor: '#FFFFFF',
            todayTextColor: '#FFFFFF',
            arrowColor: '#FFFFFF',
            textDisabledColor: '#464678',
          }}
          markedDates={selectedDates}
          onDayPress={onDayPress}
          enableSwipeMonths={true}
          current={'2024-12-09'}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C4D',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    height: Platform.OS === 'android' ? 80 : 44,
  },
  backButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center'
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    opacity: 0.8,
    marginBottom: 32,
  },
  datePickerContainer: {
    backgroundColor: '#2D2D7A',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  dateRange: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  calendar: {
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    backgroundColor: '#1C1C4D',
    width: width - 40,
  },
});
