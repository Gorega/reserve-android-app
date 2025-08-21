import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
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
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { translations } from '../../utils/languageContext';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { loading } = useAuth();
  const { isRTL,language } = useLanguage();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const togglePasswordVisibility = (field) => {
    setPasswordVisible({
      ...passwordVisible,
      [field]: !passwordVisible[field],
    });
  };

  const handleChangePassword = async () => {
    // Validate passwords
    if (!currentPassword) {
      Alert.alert(translations[language].static.error, translations[language].static.currentPasswordRequired);
      return;
    }

    if (!newPassword) {
      Alert.alert(translations[language].static.error, translations[language].static.newPasswordRequired);
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(translations[language].static.error, translations[language].static.passwordMustBeAtLeast8CharactersLong);
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(translations[language].static.error, translations[language].static.passwordsDoNotMatch);
      return;
    }

    setIsSubmitting(true);

    try {
      // In a real app, you would call an API to change the password
      setTimeout(() => {
        Alert.alert(
          translations[language].static.success,
          translations[language].static.passwordChangedSuccessfully,
          [{ text: translations[language].static.ok, onPress: () => router.back() }]
        );
        setIsSubmitting(false);
      }, 1500);
    } catch (error) {
      console.error('Error changing password:', error);
      Alert.alert(translations[language].static.error, translations[language].static.somethingWentWrong);
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={[styles.header]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name={isRTL ? "chevron-forward" : "chevron-back"}
              size={24}
              color="#000"
            />
          </TouchableOpacity>
          <Text style={[styles.headerTitle]}>
            {translations[language].profile.changePassword}
          </Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.formContainer}>
          {/* Current Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>
              {translations[language].profile.currentPassword}
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[styles.input]}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!passwordVisible.current}
                placeholder={translations[language].profile.enterCurrentPassword}
                placeholderTextColor="#BBBBBB"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('current')}
              >
                <Ionicons
                  name={passwordVisible.current ? 'eye-off-outline' : 'eye-outline'}
                  size={24}
                  color="#717171"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* New Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>
              {translations[language].profile.newPassword}
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[styles.input]}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!passwordVisible.new}
                placeholder={translations[language].profile.enterNewPassword}
                placeholderTextColor="#BBBBBB"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('new')}
              >
                <Ionicons
                  name={passwordVisible.new ? 'eye-off-outline' : 'eye-outline'}
                  size={24}
                  color="#717171"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.passwordHint}>
              {translations[language].profile.passwordMustBeAtLeast8CharactersLong}
            </Text>
          </View>

          {/* Confirm New Password */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>
              {translations[language].profile.confirmNewPassword}
            </Text>
            <View style={styles.passwordInputWrapper}>
              <TextInput
                style={[styles.input]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!passwordVisible.confirm}
                placeholder={translations[language].profile.reEnterNewPassword}
                placeholderTextColor="#BBBBBB"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => togglePasswordVisibility('confirm')}
              >
                <Ionicons
                  name={passwordVisible.confirm ? 'eye-off-outline' : 'eye-outline'}
                  size={24}
                  color="#717171"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleChangePassword}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {translations[language].profile.updatePassword}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 30,
  },
  formContainer: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#484848',
    marginBottom: 8,
    fontWeight: '500',
  },
  passwordInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: '#484848',
  },
  eyeIcon: {
    padding: 10,
  },
  passwordHint: {
    fontSize: 12,
    color: '#717171',
    marginTop: 5,
  },
  submitButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 