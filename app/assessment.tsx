import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import { Link } from "expo-router";
import { supabase } from "../lib/supabase"; // Make sure this path is correct
import { useTheme } from "../context/ThemeContext"

// Define types based on your database schema
type AssessmentQuestion = {
  id: string;
  question_text: string;
  display_order: number;
  options: AssessmentOption[];
};

type AssessmentOption = {
  id: string;
  question_id: string;
  option_text: string;
  value: number;
  display_order: number;
};

type AssessmentResult = {
  question_id: string;
  selected_value: number;
};

const PersonalityTestScreen: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isDarkTheme, theme } = useTheme();

  // Fetch questions and options from the database
  useEffect(() => {
    async function fetchAssessmentData() {
      try {
        setLoading(true);
        
        // Get the current user
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
          setError("You must be logged in to take the assessment");
          setLoading(false);
          return;
        }

        // Fetch questions
        const { data: questionsData, error: questionsError } = await supabase
          .from('assessment_questions')
          .select('*')
          .order('display_order', { ascending: true });

        if (questionsError) {
          throw questionsError;
        }

        if (!questionsData || questionsData.length === 0) {
          setError("No assessment questions found");
          setLoading(false);
          return;
        }

        // Fetch options for all questions
        const { data: optionsData, error: optionsError } = await supabase
          .from('assessment_options')
          .select('*')
          .in('question_id', questionsData.map(q => q.id))
          .order('display_order', { ascending: true });

        if (optionsError) {
          throw optionsError;
        }

        // If no options are found in the database, create default options
        const defaultOptions = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'];
        
        // Group options by question_id
        const optionsByQuestion: Record<string, AssessmentOption[]> = {};
        
        if (optionsData && optionsData.length > 0) {
          // Use options from database
          optionsData.forEach(option => {
            if (!optionsByQuestion[option.question_id]) {
              optionsByQuestion[option.question_id] = [];
            }
            optionsByQuestion[option.question_id].push(option);
          });
        } else {
          // Create default options for each question
          questionsData.forEach(question => {
            optionsByQuestion[question.id] = defaultOptions.map((text, index) => ({
              id: `default-${question.id}-${index}`,
              question_id: question.id,
              option_text: text,
              value: index + 1,
              display_order: index + 1
            }));
          });
        }

        // Combine questions with their options
        const questionsWithOptions = questionsData.map(question => ({
          ...question,
          options: optionsByQuestion[question.id] || []
        }));

        setQuestions(questionsWithOptions);

        // Check if user has previous responses
        const { data: resultsData, error: resultsError } = await supabase
          .from('assessment_results')
          .select('question_id, selected_value')
          .eq('profile_id', user.id);

        if (!resultsError && resultsData && resultsData.length > 0) {
          // Convert results to a map of question_id -> selected_value
          const previousResponses: Record<string, number> = {};
          resultsData.forEach(result => {
            previousResponses[result.question_id] = result.selected_value;
          });
          setSelectedOptions(previousResponses);
        }

      } catch (error) {
        console.error('Error fetching assessment data:', error);
        setError("Failed to load assessment questions. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchAssessmentData();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  const handleOptionSelect = (option: AssessmentOption) => {
    setSelectedOptions(prev => ({
      ...prev,
      [option.question_id]: option.value
    }));
  };

  const handleNext = () => {
    // Check if an option is selected for the current question
    if (!currentQuestion || !selectedOptions[currentQuestion.id]) {
      Alert.alert("Please select an option before proceeding");
      return;
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Submit all responses
      submitResponses();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitResponses = async () => {
    try {
      setSubmitting(true);
      
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert("Error", "You must be logged in to submit responses");
        return;
      }

      // Prepare the responses
      const responses = Object.entries(selectedOptions).map(([question_id, selected_value]) => ({
        profile_id: user.id,
        question_id,
        selected_value
      }));

      // Check if user has previous responses
      const { data: existingResults, error: checkError } = await supabase
        .from('assessment_results')
        .select('id, question_id')
        .eq('profile_id', user.id);

      if (checkError) {
        throw checkError;
      }

      // If user has previous responses, update them
      if (existingResults && existingResults.length > 0) {
        // Create a map of question_id -> result_id
        const existingResultsMap: Record<string, string> = {};
        existingResults.forEach(result => {
          existingResultsMap[result.question_id] = result.id;
        });

        // Update existing results and insert new ones
        for (const response of responses) {
          if (existingResultsMap[response.question_id]) {
            // Update existing result
            const { error: updateError } = await supabase
              .from('assessment_results')
              .update({ selected_value: response.selected_value })
              .eq('id', existingResultsMap[response.question_id]);

            if (updateError) {
              throw updateError;
            }
          } else {
            // Insert new result
            const { error: insertError } = await supabase
              .from('assessment_results')
              .insert(response);

            if (insertError) {
              throw insertError;
            }
          }
        }
      } else {
        // Insert all new results
        const { error: insertError } = await supabase
          .from('assessment_results')
          .insert(responses);

        if (insertError) {
          throw insertError;
        }
      }

      // Navigate to dashboard screen when the test is complete
      Alert.alert(
        "Assessment Complete",
        "Your responses have been saved successfully!",
        [{ text: "OK", onPress: () => router.push('/dashboard') }]
      );
    } catch (error) {
      console.error('Error submitting responses:', error);
      Alert.alert("Error", "Failed to save your responses. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#00FFAA" />
        <Text style={styles.loadingText}>Loading assessment questions...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/dashboard')}>
          <Text style={styles.buttonText}>Return to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!currentQuestion) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>No questions available</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/dashboard')}>
          <Text style={styles.buttonText}>Return to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={theme.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Link href="/signup">
            <Ionicons name="arrow-back" size={24} color="white" />
          </Link>
        </TouchableOpacity>
        <Text style={styles.headerText}>Personality Test</Text>
      </View>

      {/* Question Progress */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Question {currentQuestionIndex + 1}/{questions.length}
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressIndicator,
              { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` },
            ]}
          />
        </View>
      </View>

      {/* Question and Options */}
      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{currentQuestion.question_text}</Text>
        <FlatList
          data={currentQuestion.options}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[
                styles.option,
                selectedOptions[currentQuestion.id] === item.value && styles.selectedOption
              ]}
              onPress={() => handleOptionSelect(item)}
            >
              <Text 
                style={[
                  styles.optionText,
                  selectedOptions[currentQuestion.id] === item.value && styles.selectedOptionText
                ]}
              >
                {item.option_text}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Navigation Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            currentQuestionIndex === 0 && styles.disabledButton,
          ]}
          onPress={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          <Text
            style={[
              styles.buttonText,
              currentQuestionIndex === 0 && styles.disabledText,
            ]}
          >
            Previous
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            submitting && styles.disabledButton,
          ]}
          onPress={handleNext}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={styles.buttonText}>
              {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C4D',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    marginTop: 10,
  },
  errorText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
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
  progressContainer: {
    marginBottom: 20,
  },
  progressText: {
    color: 'white',
    fontSize: 16,
    marginBottom: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#3E3E72',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressIndicator: {
    height: '100%',
    backgroundColor: '#00FFAA',
  },
  questionContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    flex: 1,
  },
  questionText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  option: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
    padding: 15,
    marginBottom: 10,
  },
  selectedOption: {
    borderColor: '#2C2C72',
    backgroundColor: '#F0F0FF',
  },
  optionText: {
    fontSize: 16,
    color: '#000',
  },
  selectedOptionText: {
    color: '#2C2C72',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#2C2C72',
    borderRadius: 5,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  buttonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#3E3E72',
  },
  disabledText: {
    color: '#7C7C9A',
  },
});

export default PersonalityTestScreen;