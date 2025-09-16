import { Colors } from '@/constants/theme';
import { useAppColorScheme } from '@/hooks/use-app-color-scheme';
import { useAppStore } from '@/store/useAppStore';
import { Idea } from '@/types';
import { AIRatingService } from '@/utils/aiRating';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';

export default function SubmitScreen() {
  const colorScheme = useAppColorScheme();
  const { addIdea, darkMode, toggleDarkMode, loadData } = useAppStore();

  const [formData, setFormData] = useState({
    name: '',
    tagline: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load data on component mount
  React.useEffect(() => {
    loadData();
  }, []);

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Please enter a startup name');
      return false;
    }
    if (!formData.tagline.trim()) {
      Alert.alert('Validation Error', 'Please enter a tagline');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('Validation Error', 'Please enter a description');
      return false;
    }
    if (formData.description.trim().length < 50) {
      Alert.alert('Validation Error', 'Description must be at least 50 characters long');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Generate AI rating
      const aiRating = AIRatingService.generateRating(
        formData.name,
        formData.tagline,
        formData.description
      );

      // Create new idea
      const newIdea: Idea = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        tagline: formData.tagline.trim(),
        description: formData.description.trim(),
        aiRating: aiRating.score,
        votes: 0,
        createdAt: new Date(),
      };

      // Save to store and storage
      await addIdea(newIdea);

      // Reset form
      setFormData({ name: '', tagline: '', description: '' });

      // Show success toast with AI rating details
      Toast.show({
        type: 'success',
        text1: 'Idea Submitted! 🚀',
        text2: `AI Rating: ${aiRating.score}/100 - ${aiRating.comment}`,
        visibilityTime: 4000,
        position: 'top',
        topOffset: 80,
      });

      // Show additional AI feedback after a delay
      setTimeout(() => {
        Toast.show({
          type: 'info',
          text1: 'AI Analysis',
          text2: `${aiRating.feedback} (${aiRating.category})`,
          visibilityTime: 3500,
          position: 'top',
          topOffset: 80,
        });
      }, 1000);

    } catch (error) {
      console.error('Error submitting idea:', error);
      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: 'Please try again later',
        position: 'top',
        topOffset: 80,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: Colors[colorScheme ?? 'light'].background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: Colors[colorScheme ?? 'light'].text }]}>
          💡 Submit Your Idea
        </Text>
        <TouchableOpacity
          style={styles.darkModeButton}
          onPress={toggleDarkMode}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize: 20 }}>
            {darkMode ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.gradientCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.cardTitle}>Share Your Startup Vision</Text>
          <Text style={styles.cardSubtitle}>
            Get AI feedback and let the community vote on your idea!
          </Text>
        </LinearGradient>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: Colors[colorScheme ?? 'light'].text }]}>
              Startup Name *
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  color: Colors[colorScheme ?? 'light'].text,
                  borderColor: Colors[colorScheme ?? 'light'].border,
                }
              ]}
              placeholder="Enter your startup name"
              placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              maxLength={100}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: Colors[colorScheme ?? 'light'].text }]}>
              Tagline *
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  color: Colors[colorScheme ?? 'light'].text,
                  borderColor: Colors[colorScheme ?? 'light'].border,
                }
              ]}
              placeholder="One-line description of your idea"
              placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
              value={formData.tagline}
              onChangeText={(value) => handleInputChange('tagline', value)}
              maxLength={150}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: Colors[colorScheme ?? 'light'].text }]}>
              Description * (Min. 50 characters)
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: Colors[colorScheme ?? 'light'].background,
                  color: Colors[colorScheme ?? 'light'].text,
                  borderColor: Colors[colorScheme ?? 'light'].border,
                }
              ]}
              placeholder="Describe your startup idea in detail..."
              placeholderTextColor={Colors[colorScheme ?? 'light'].tabIconDefault}
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              maxLength={1000}
            />
            <Text style={[styles.charCount, { color: Colors[colorScheme ?? 'light'].tabIconDefault }]}>
              {formData.description.length}/1000 characters
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { opacity: isSubmitting ? 0.7 : 1 }
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.submitGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {isSubmitting ? (
                <Text style={styles.submitButtonText}>Submitting...</Text>
              ) : (
                <>
                  <Text style={styles.submitButtonIcon}>🚀</Text>
                  <Text style={styles.submitButtonText}>Submit Idea</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={[styles.infoText, { color: Colors[colorScheme ?? 'light'].text }]}>
            Your idea will be evaluated by our AI and shared with the community for voting!
          </Text>
        </View>
      </ScrollView>

      {/* Local Toast for Submit screen only */}
      <Toast
        config={{
          success: (props) => (
            <View style={{
              backgroundColor: '#4CAF50',
              paddingHorizontal: 20,
              paddingVertical: 16,
              borderRadius: 16,
              marginHorizontal: 20,
              marginTop: 80,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
              borderLeftWidth: 4,
              borderLeftColor: '#2E7D32',
            }}>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 4,
              }}>
                {props.text1}
              </Text>
              <Text style={{
                color: 'rgba(255,255,255,0.9)',
                fontSize: 14,
                lineHeight: 20,
              }}>
                {props.text2}
              </Text>
            </View>
          ),
          error: (props) => (
            <View style={{
              backgroundColor: '#F44336',
              paddingHorizontal: 20,
              paddingVertical: 16,
              borderRadius: 16,
              marginHorizontal: 20,
              marginTop: 80,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
              borderLeftWidth: 4,
              borderLeftColor: '#C62828',
            }}>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 4,
              }}>
                {props.text1}
              </Text>
              <Text style={{
                color: 'rgba(255,255,255,0.9)',
                fontSize: 14,
                lineHeight: 20,
              }}>
                {props.text2}
              </Text>
            </View>
          ),
          info: (props) => (
            <View style={{
              backgroundColor: '#2196F3',
              paddingHorizontal: 20,
              paddingVertical: 16,
              borderRadius: 16,
              marginHorizontal: 20,
              marginTop: 80,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
              borderLeftWidth: 4,
              borderLeftColor: '#1565C0',
            }}>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold',
                marginBottom: 4,
              }}>
                {props.text1}
              </Text>
              <Text style={{
                color: 'rgba(255,255,255,0.9)',
                fontSize: 14,
                lineHeight: 20,
              }}>
                {props.text2}
              </Text>
            </View>
          ),
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  darkModeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  gradientCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    textAlign: 'center',
  },
  formContainer: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  submitButton: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitButtonIcon: {
    fontSize: 18,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 40,
    gap: 12,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});