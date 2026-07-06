import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
//import { useGlobalSearchParams } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { ImageSourcePropType } from 'react-native';
import { useRouter } from "expo-router";
import { useTheme } from "../context/ThemeContext"; // Import theme

const BookSessionPage = () => {
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme(); // Access theme from context
  const {name, type, image, biography }: {
    name: string;
    type: string;
    image: ImageSourcePropType;
    biography: string;
  } = useLocalSearchParams();
  const [selectedDate, setSelectedDate] = useState('15');
  const [selectedTime, setSelectedTime] = useState('10:20 am');

  const dates = ['12', '13', '14', '15', '16', '17', '18'];
  const times = ['09:20 am', '10:20 am', '11:20 am'];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/therapistList")}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Doctor Information */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.doctorInfoContainer}>
          <Image
            source={image}
            style={styles.doctorImage}
          />
          <Text style={[styles.doctorName, { color: theme.text }]}>{name}</Text>
          <Text style={[styles.doctorType, { color: theme.secondary }]}>{type}</Text>
          <Text style={[styles.biography, { color: theme.text }]}>{biography}</Text>
        </View>

        {/* Appointment Date */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Appointment</Text>
        <FlatList
          horizontal
          data={dates}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.dateBox,
                item === selectedDate && styles.selectedDateBox,
              ]}
              onPress={() => setSelectedDate(item)}
            >
              <Text
                style={[
                  styles.dateText,
                  item === selectedDate && styles.selectedDateText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.dateList}
        />

        {/* Schedule Time */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Schedule</Text>
        <FlatList
          horizontal
          data={times}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.timeBox,
                item === selectedTime && styles.selectedTimeBox,
              ]}
              onPress={() => setSelectedTime(item)}
            >
              <Text
                style={[
                  styles.timeText,
                  item === selectedTime && styles.selectedTimeText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.timeList}
        />

        {/* Book Appointment Button */}
        <TouchableOpacity style={[styles.bookButton, { backgroundColor: theme.primary }]} onPress={() => router.push({
         pathname: '/video-call-screen',
         params: {
         sessionId: '12345', // Use your actual session ID
         therapistName: 'Dr. Sarah Johnson',
         isTherapist: 'false', // 'true' if the user is a therapist
    }
  })}>
          <Text style={[styles.bookButtonText, { color: theme.buttonText }]}>BOOK APPOINTMENT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
  },
  doctorInfoContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  doctorImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 10,
  },
  doctorName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  doctorType: {
    fontSize: 16,
    color: '#777',
    marginBottom: 10,
  },
  biography: {
    fontSize: 14,
    color: '#555',
    textAlign: 'justify',
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 10,
  },
  dateList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  dateBox: {
    backgroundColor: '#E5E5E5',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginHorizontal: 5,
  },
  selectedDateBox: {
    backgroundColor: '#2C2C72',
  },
  dateText: {
    color: '#333',
    fontSize: 16,
  },
  selectedDateText: {
    color: '#FFF',
  },
  timeList: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  timeBox: {
    backgroundColor: '#E5E5E5',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginHorizontal: 5,
  },
  selectedTimeBox: {
    backgroundColor: '#2C2C72',
  },
  timeText: {
    color: '#333',
    fontSize: 16,
  },
  selectedTimeText: {
    color: '#FFF',
  },
  bookButton: {
    backgroundColor: '#2C2C72',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },
  bookButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BookSessionPage;
