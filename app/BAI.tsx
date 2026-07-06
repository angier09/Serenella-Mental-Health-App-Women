// import React, { useState } from 'react';
// import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
// import CircularProgress from 'react-native-circular-progress-indicator';
// import { useTheme } from "../context/ThemeContext"; // Import theme


// type Question = {
//   id: number;
//   text: string;
// };

// const questions: Question[] = [
//   { id: 1, text: 'Numbness or tingling' },
//   { id: 2, text: 'Feeling hot' },
//   { id: 3, text: 'Wobbliness in legs' },
//   { id: 4, text: 'Unable to relax' },
//   { id: 5, text: 'Fear of worst happening' },
//   { id: 6, text: 'Dizzy or lightheaded' },
//   { id: 7, text: 'Heart pounding/racing' },
//   { id: 8, text: 'Unsteady' },
//   { id: 9, text: 'Terrified or afraid' },
//   { id: 10, text: 'Nervous' },
//   { id: 11, text: 'Feeling of choking' },
//   { id: 12, text: 'Hands trembling' },
//   { id: 13, text: 'Shaky / unsteady' },
//   { id: 14, text: 'Fear of losing control' },
//   { id: 15, text: 'Difficulty in breathing' },
//   { id: 16, text: 'Fear of dying' },
//   { id: 17, text: 'Scared' },
//   { id: 18, text: 'Indigestion' },
//   { id: 19, text: 'Faint / lightheaded' },
//   { id: 20, text: 'Face flushed' },
//   { id: 21, text: 'Hot/cold sweats' },
// ];

// const options = [
//   { label: 'Not At All', value: 0 },
//   { label: 'Mildly but it didn’t bother me much', value: 1 },
//   { label: 'Moderately - it wasn’t pleasant at times', value: 2 },
//   { label: 'Severely – it bothered me a lot', value: 3 },
// ];

// const BAITestScreen: React.FC = () => {
//   // ... (existing state and handlers remain unchanged)
//   const { isDarkTheme, theme } = useTheme();
//   const [answers, setAnswers] = useState<{ [key: number]: number }>({});
//   const [showResults, setShowResults] = useState(false);
//   const [totalScore, setTotalScore] = useState(0);

//   const handleSelectOption = (questionId: number, value: number) => {
//     setAnswers((prev) => ({ ...prev, [questionId]: value }));
//   };

//   const handleSubmit = () => {
//     if (Object.keys(answers).length !== questions.length) {
//       Alert.alert('Incomplete', 'Please answer all the questions before submitting.');
//       return;
//     }
//     const score = Object.values(answers).reduce((sum, curr) => sum + curr, 0);
//     setTotalScore(score);
//     setShowResults(true);
//   };

//   const getSeverity = (score: number) => {
//     if (score >= 36) return 'Potentially Concerning Levels of Anxiety\nPlease consult a mental health professional';
//     else if (score >= 22) return 'Moderate Anxiety\nPriortize Self-Care';
//     else return 'Low Anxiety\nEngage in healthy coping mechanisms';
//   };

//   const getSeverityColor = (score: number): string => {
//     if (score >= 36) return '#FF4500';
//     else if (score >= 22) return '#FFA500';
//     else return '#00FFAA';
//   };

//   return (
//     <ScrollView contentContainerStyle={[styles.container,{ backgroundColor: theme.background }]}>
//       {!showResults ? (
//         <>
//           {questions.map((question) => (
//             <View key={question.id} style={styles.questionContainer}>
//               <Text style={styles.questionText}>
//                 {question.id}. {question.text}
//               </Text>
//               <View style={styles.optionsContainer}>
//                 {options.map((option) => (
//                   <TouchableOpacity
//                     key={option.value}
//                     style={[
//                       styles.optionButton,
//                       answers[question.id] === option.value && styles.selectedOption,
//                     ]}
//                     onPress={() => handleSelectOption(question.id, option.value)}
//                   >
//                     <Text style={styles.optionText}>{option.label}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>
//           ))}
//           <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
//             <Text style={styles.submitButtonText}>Submit</Text>
//           </TouchableOpacity>
//         </>
//       ) : (
//         <View style={styles.resultsContainer}>
//           <Text style={styles.resultsText}>Your Total Score: {totalScore}</Text>
//           <Text style={styles.resultsText}>Anxiety Severity: {getSeverity(totalScore)}</Text>
//           <CircularProgress
//             value={totalScore}
//             maxValue={63}
//             radius={100}
//             activeStrokeColor={getSeverityColor(totalScore)}
//             inActiveStrokeColor="#d3d3d3"
//             valueSuffix="/63"
//             title="Your Score"
//             titleStyle={{ color: 'white' }}
//             progressValueStyle={{ color: 'white', fontSize: 20 }}
//           />
//         </View>
//       )}
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: '#1C1C4D',
//     padding: 20,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 20,
//   },
//   headerText: {
//     fontSize: 20,
//     color: 'white',
//     fontWeight: 'bold',
//     marginLeft: 10,
//   },
//   questionContainer: {
//     backgroundColor: 'white',
//     borderRadius: 10,
//     padding: 15,
//     marginBottom: 15,
//   },
//   questionText: {
//     fontSize: 16,
//     color: '#000',
//     fontWeight: 'bold',
//     marginBottom: 10,
//   },
//   optionsContainer: {
//     flexDirection: 'column',
//   },
//   optionButton: {
//     borderWidth: 1,
//     borderColor: '#CCCCCC',
//     borderRadius: 5,
//     padding: 10,
//     marginBottom: 8,
//   },
//   selectedOption: {
//     backgroundColor: '#00FFAA',
//   },
//   optionText: {
//     fontSize: 14,
//     color: '#000',
//   },
//   submitButton: {
//     backgroundColor: '#2C2C72',
//     borderRadius: 5,
//     paddingVertical: 15,
//     alignItems: 'center',
//     marginTop: 20,
//   },
//   submitButtonText: {
//     fontSize: 18,
//     color: 'white',
//     fontWeight: 'bold',
//   },
//   resultsContainer: {
//     alignItems: 'center',
//     paddingVertical: 20,
//     color:'#1C1C4D',
//     backgroundColor: '#1C1C4D',
//   },
//   resultsText: {
//     fontSize: 18,
//     color: 'white',
//     marginBottom: 10,
//   },
// });

// export default BAITestScreen;

import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import CircularProgress from 'react-native-circular-progress-indicator';
import { useTheme } from "../context/ThemeContext"; // Import theme
import { supabase } from "../lib/supabase"


type Question = {
  id: number;
  text: string;
};

const questions: Question[] = [
  { id: 1, text: 'Numbness or tingling' },
  { id: 2, text: 'Feeling hot' },
  { id: 3, text: 'Wobbliness in legs' },
  { id: 4, text: 'Unable to relax' },
  { id: 5, text: 'Fear of worst happening' },
  { id: 6, text: 'Dizzy or lightheaded' },
  { id: 7, text: 'Heart pounding/racing' },
  { id: 8, text: 'Unsteady' },
  { id: 9, text: 'Terrified or afraid' },
  { id: 10, text: 'Nervous' },
  { id: 11, text: 'Feeling of choking' },
  { id: 12, text: 'Hands trembling' },
  { id: 13, text: 'Shaky / unsteady' },
  { id: 14, text: 'Fear of losing control' },
  { id: 15, text: 'Difficulty in breathing' },
  { id: 16, text: 'Fear of dying' },
  { id: 17, text: 'Scared' },
  { id: 18, text: 'Indigestion' },
  { id: 19, text: 'Faint / lightheaded' },
  { id: 20, text: 'Face flushed' },
  { id: 21, text: 'Hot/cold sweats' },
];

const options = [
  { label: 'Not At All', value: 0 },
  { label: 'Mildly but it didn’t bother me much', value: 1 },
  { label: 'Moderately - it wasn’t pleasant at times', value: 2 },
  { label: 'Severely – it bothered me a lot', value: 3 },
];

const BAITestScreen: React.FC = () => {
  // ... (existing state and handlers remain unchanged)
  const { isDarkTheme, theme } = useTheme();
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [showResults, setShowResults] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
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
          .select('id')
          .eq('id', user.id)
          .single();
        if (profileError || !profileData) {
          console.error('Error fetching profile:', profileError);
          return;
        }
        setUserProfile(profileData);
        // Fetch previous BAI test records
        const { data: tests, error: testsError } = await supabase
          .from('BAI')
          .select('score, severity, test_date')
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

  const getSeverity = (score: number) => {
    if (score >= 36) return 'High Anxiety';
    else if (score >= 22) return 'Moderate Anxiety';
    else return 'Low Anxiety';
  };

  const getSeverityColor = (score: number): string => {
    if (score >= 36) return '#FF4500';
    else if (score >= 22) return '#FFA500';
    else return '#00FFAA';
  };

  const handleSubmit = async() => {
    if (Object.keys(answers).length !== questions.length) {
      Alert.alert('Incomplete', 'Please answer all the questions before submitting.');
      return;
    }
    const score = Object.values(answers).reduce((sum, curr) => sum + curr, 0);

    setTotalScore(score);
    setShowResults(true);
    if (!userProfile) {
      Alert.alert('Error', 'User profile not loaded');
      return;
    }
    // Insert the new DASS test record into the database
    const { error } = await supabase
    .from('BAI')
    .insert([
      {
        profile_id: userProfile.id,
        score: score,
        severity: getSeverity(score),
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
      .from('BAI')
      .select('score, severity, test_date')
      .eq('profile_id', userProfile.id);
    if (testsError) {
      console.error('Error fetching previous tests:', testsError);
    } else {
      setPreviousTests(tests);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container,{ backgroundColor: theme.background }]}>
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
          <Text style={styles.resultsText}>Your Total Score: {totalScore}</Text>
          <Text style={styles.resultsText}>Anxiety Severity: {getSeverity(totalScore)}</Text>
          <CircularProgress
            value={totalScore}
            maxValue={63}
            radius={100}
            activeStrokeColor={getSeverityColor(totalScore)}
            inActiveStrokeColor="#d3d3d3"
            valueSuffix="/63"
            title="Your Score"
            titleStyle={{ color: 'white' }}
            progressValueStyle={{ color: 'white', fontSize: 20 }}
          />

          <View style={styles.previousTestsContainer}>
            <Text style={styles.sectionTitle}>Previous DASS Test Records</Text>
            {previousTests.length > 0 ? (
              previousTests.map((test, index) => (
                <View key={index} style={styles.testRecord}>
                  <Text style={styles.testRecordText}>Score: {test.score}</Text>
                  <Text style={styles.testRecordText}>Severity: {test.severity}</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 20,
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 10,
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
  optionsContainer: {
    flexDirection: 'column',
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
  optionText: {
    fontSize: 14,
    color: '#000',
  },
  submitButton: {
    backgroundColor: '#2C2C72',
    borderRadius: 5,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    fontSize: 18,
    color: 'white',
    fontWeight: 'bold',
  },
  resultsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    color:'#1C1C4D',
    backgroundColor: '#1C1C4D',
  },
  resultsText: {
    fontSize: 18,
    color: 'white',
    marginBottom: 10,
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

export default BAITestScreen;

