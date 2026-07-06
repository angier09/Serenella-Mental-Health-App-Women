import React, { useState,useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import CircularProgress from 'react-native-circular-progress-indicator';
import { useTheme } from "../context/ThemeContext"; 
import { supabase } from "../lib/supabase"

type Question = {
  id: number;
  text: string;
};

const questions: Question[] = [
  { id: 1, text: 'I found it hard to wind down' },
  { id: 2, text: 'I was aware of dryness of my mouth' },
  { id: 3, text: 'I couldn’t seem to experience any positive feeling at all' },
  { id: 4, text: 'I experienced breathing difficulty (e.g., excessively rapid breathing, breathlessness in the absence of physical exertion)' },
  { id: 5, text: 'I found it difficult to work up the initiative to do things' },
  { id: 6, text: 'I tended to over-react to situations' },
  { id: 7, text: 'I experienced trembling (e.g., in the hands)' },
  { id: 8, text: 'I felt that I was using a lot of nervous energy' },
  { id: 9, text: 'I was worried about situations in which I might panic and make a fool of myself' },
  { id: 10, text: 'I felt that I had nothing to look forward to' },
  { id: 11, text: 'I found myself getting agitated' },
  { id: 12, text: 'I found it difficult to relax' },
  { id: 13, text: 'I felt down-hearted and blue' },
  { id: 14, text: 'I was intolerant of anything that kept me from getting on with what I was doing' },
  { id: 15, text: 'I felt I was close to panic' },
  { id: 16, text: 'I was unable to become enthusiastic about anything' },
  { id: 17, text: 'I felt I wasn’t worth much as a person' },
  { id: 18, text: 'I felt that I was rather touchy' },
  { id: 19, text: 'I was aware of the action of my heart in the absence of physical exertion (e.g., sense of heart rate increase, heart missing a beat)' },
  { id: 20, text: 'I felt scared without any good reason' },
  { id: 21, text: 'I felt that life was meaningless' },
];

const options = [
  { label: 'Did not apply to me at all', value: 0 },
  { label: 'Applied to me to some degree, or some of the time', value: 1 },
  { label: 'Applied to me to a considerable degree, or a good part of time', value: 2 },
  { label: 'Applied to me very much, or most of the time', value: 3 },
];

const DASSTestScreen: React.FC = () => {
  const { isDarkTheme, theme } = useTheme();
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [showResults, setShowResults] = useState(false);
  const [scores, setScores] = useState({ depression: 0, anxiety: 0, stress: 0 });
  const [userProfile, setUserProfile] = useState<{ id: string } | null>(null);
  const [previousTests, setPreviousTests] = useState<any[]>([]);

  // Fetch user profile and previous DASS tests on component mount
  useEffect(() => {
    const fetchProfileAndTests = async () => {
      // Get current authenticated user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No authenticated user');
        return;
      }
      // Get the user's profile from the 'profiles' table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, email')
        .eq('id', user.id)
        .single();
      if (profileError || !profileData) {
        console.error('Error fetching profile:', profileError);
        return;
      }
      setUserProfile(profileData);
      // Fetch previous DASS test records
      const { data: tests, error: testsError } = await supabase
        .from('DASS')
        .select('depression, anxiety, stress, test_date')
        .eq('profile_id', profileData.id);
      if (testsError) {
        console.error('Error fetching previous tests:', testsError);
      } else {
        setPreviousTests(tests);
      }
    };
    fetchProfileAndTests();
  }, []);

  const handleSelectOption = (questionId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length !== questions.length) {
      Alert.alert('Incomplete', 'Please answer all the questions before submitting.');
      return;
    }

    // Calculate subscale scores
    const depressionScore = [3, 5, 10, 13, 16, 17, 21].reduce(
      (sum, q) => sum + (answers[q] || 0),
      0
    );
    const anxietyScore = [2, 4, 7, 9, 15, 19, 20].reduce(
      (sum, q) => sum + (answers[q] || 0),
      0
    );
    const stressScore = [1, 6, 8, 11, 12, 14, 18].reduce(
      (sum, q) => sum + (answers[q] || 0),
      0
    );

    setScores({
      depression: depressionScore,
      anxiety: anxietyScore,
      stress: stressScore,
    });
    setShowResults(true);

    if (!userProfile) {
      Alert.alert('Error', 'User profile not loaded');
      return;
    }
    // Insert the new DASS test record into the database
    const { error } = await supabase
    .from('DASS')
    .insert([
      {
        profile_id: userProfile.id,
        depression: depressionScore,
        anxiety: anxietyScore,
        stress: stressScore,
        test_date: new Date().toISOString(), // Ensure timestamp is provided
      },
    ]);
    if (error) {
      console.error('Database Error:', error);
      Alert.alert('Error', 'Could not record test result');
      return;
    }


    // Fetch updated previous tests after inserting the new record
    const { data: tests, error: testsError } = await supabase
      .from('DASS')
      .select('depression, anxiety, stress, test_date')
      .eq('profile_id', userProfile.id);
    if (testsError) {
      console.error('Error fetching previous tests:', testsError);
    } else {
      setPreviousTests(tests);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      {!showResults ? (
        <>
          {questions.map((question) => (
            <View key={question.id} style={styles.questionContainer}>
              <Text style={styles.questionText}>
                {question.id}. {question.text}
              </Text>
              <View style={styles.optionsContainer}>
                {options.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionButton,
                      answers[question.id] === option.value && styles.selectedOption,
                    ]}
                    onPress={() => handleSelectOption(question.id, option.value)}
                  >
                    <Text style={styles.optionText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Submit</Text>
          </TouchableOpacity>
        </>
      ) : (
        <View style={styles.resultsContainer}>
          <Text style={styles.resultsText}>Depression Score: {scores.depression}/21</Text>
          <CircularProgress
            value={scores.depression}
            maxValue={21}
            radius={100}
            activeStrokeColor="#657efc"
          />

          <Text style={styles.resultsText}>Anxiety Score: {scores.anxiety}/21</Text>
          <CircularProgress
            value={scores.anxiety}
            maxValue={21}
            radius={100}
            activeStrokeColor="#78fa9f"
          />

          <Text style={styles.resultsText}>Stress Score: {scores.stress}/21</Text>
          <CircularProgress
            value={scores.stress}
            maxValue={21}
            radius={100}
            activeStrokeColor="#f74f82"
          />

          <View style={styles.previousTestsContainer}>
            <Text style={styles.sectionTitle}>Previous DASS Test Records</Text>
            {previousTests.length > 0 ? (
              previousTests.map((test, index) => (
                <View key={index} style={styles.testRecord}>
                  <Text style={styles.testRecordText}>Depression: {test.depression}</Text>
                  <Text style={styles.testRecordText}>Anxiety: {test.anxiety}</Text>
                  <Text style={styles.testRecordText}>Stress: {test.stress}</Text>
                  <Text style={styles.testRecordText}>
                    Date: {new Date(test.test_date).toLocaleString()}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.testRecordText}>No previous tests available.</Text>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C1C4D',
    padding: 20,
    paddingBottom: 40,
  },
  questionContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  questionText: {
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  optionText: {
    fontSize: 14,
    color: '#000',
  },
  optionButton: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
    padding: 10,
    marginBottom: 8,
  },
  selectedOption: {
    backgroundColor: '#00FFAA',
  },
  optionsContainer: {
    flexDirection: 'column',
  },
  submitButton: {
    backgroundColor: '#2C2C72',
    borderRadius: 5,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  resultsContainer: {
    alignItems: 'center',
    marginBottom: 10,
    padding: 10,
  },
  submitButtonText: {
    fontSize: 18,
    color: 'white',
    fontWeight: 'bold',
  },
  resultsText: {
    fontSize: 18,
    color: 'white',
    marginTop: 20,
    padding:10,
  },
  previousTestsContainer: {
    marginTop: 20,
    width: '100%',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: 'white',
  },
  testRecord: {
    backgroundColor: '#444',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  testRecordText: {
    color: 'white',
  },
});

export default DASSTestScreen;
