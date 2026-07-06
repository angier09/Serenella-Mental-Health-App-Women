import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Platform } from 'react-native';
import { Pencil, X, Plus, Calendar } from 'lucide-react-native';
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext"; // Import ThemeContext

export default function ActivitiesScreen() {
  const router = useRouter();
  const { isDarkTheme, theme } = useTheme(); // Access theme from context

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace("/dashboard")}>
            <Ionicons name="arrow-back" size={24} color="white" />
            {/* Back Icon */}
        </TouchableOpacity>
      </View>

      <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]}>Change or Add Activities</Text>
          <Text style={[styles.subtitle,{color: theme.text}]}>Add new activities or change your current ones</Text>
        </View>

      {/* Activity Cards */}
      <ScrollView style={styles.scrollView}>
        {/* Card 1 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Meditation</Text>
            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.iconButton}>
                <Pencil color="#B5B5FF" size={20} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <X color="#9F9FFF" size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardSubtitle}>Mondays, Thursdays</Text>
            <Text style={styles.cardTime}>From 5:00 AM to 6:00 AM</Text>
          </View>
        </View>

        {/* Card 2 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Cricket</Text>
            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.iconButton}>
                <Pencil color="#B5B5FF" size={20} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <X color="#9F9FFF" size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardSubtitle}>Tuesdays and Fridays</Text>
            <Text style={styles.cardTime}>From 7:00 AM to 9:00 AM</Text>
          </View>
        </View>

        {/* Card 3 */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Running</Text>
            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.iconButton}>
                <Pencil color="#B5B5FF" size={20} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <X color="#9F9FFF" size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.cardSubtitle}>Wednesdays and Saturdays</Text>
            <Text style={styles.cardTime}>From 6:00 AM to 7:30 AM</Text>
          </View>
        </View>
      </ScrollView>
        {/* Progress Button */}
        <TouchableOpacity style={[styles.progressButton, {backgroundColor: theme.primary}]} onPress={() => router.replace("/h_calendar")}>
            <Calendar color="#1C1C4D" size={24} />
            <Text style={styles.progressText}>Progress</Text>
        </TouchableOpacity>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <Plus color="#FFF" size={24} />
      </TouchableOpacity>

   {/* Bottom Navigation */}
       {/* <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Calendar color="#4B5563" size={24} />
          <Text style={styles.navText}>Today</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem}>
          <Calendar color="#4B5563" size={24} />
          <Text style={styles.navText}>Calendar</Text>
        </TouchableOpacity>
      </View> */}
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C4D',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    height: Platform.OS === 'android' ? 80 : 44,
    justifyContent: 'center',
  },
  headerText: {
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#B5B5FF',
    marginTop: 8,
    textAlign: 'center',
  },
  progressButton: {
    position: 'absolute',
    left: 16,
    bottom: 45, // Same as FAB for symmetry
    backgroundColor: '#B5B5FF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  progressText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1C1C4D',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: '#2E2E6D',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardActions: {
    flexDirection: 'row',
  },
  iconButton: {
    padding: 8,
    marginLeft: 8,
  },
  cardContent: {
    backgroundColor: '#3A3A80',
    borderRadius: 8,
    marginTop: 8,
    padding: 16,
  },
  cardSubtitle: {
    color: '#B5B5FF',
    marginBottom: 4,
  },
  cardTime: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 40, // Lowered the FAB position
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
//   bottomNav: {
//     height: 64,
//     backgroundColor: '#FFF',
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     borderTopWidth: 1,
//     borderTopColor: '#E5E7EB',
//   },
//   navItem: {
//     alignItems: 'center',
//   },
//   navText: {
//     fontSize: 12,
//     marginTop: 4,
//     color: '#4B5563',
//   },
//   activeNavText: {
//     color: '#3B82F6',
//   },
});
