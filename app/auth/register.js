import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

export default function RegisterScreen() {
  const router = useRouter();
  const { register, error, loading } = useAuth();
  const [isRTL, setIsRTL] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Check RTL direction
  useEffect(() => {
    const checkRTL = async () => {
      try {
        const rtl = await AsyncStorage.getItem('isRTL');
        setIsRTL(rtl !== 'false');
      } catch (error) {
        console.error('Failed to get RTL setting:', error);
        setIsRTL(true); // Default to RTL
      }
    };
    
    checkRTL();
  }, []);

  // Handle registration
  const handleRegister = async () => {
    // Validate inputs
    if (!name || !phone || !password || !confirmPassword) {
      Alert.alert(
        isRTL ? 'حقول مطلوبة' : 'Required Fields',
        isRTL 
          ? 'يرجى إدخال جميع الحقول المطلوبة' 
          : 'Please fill in all required fields'
      );
      return;
    }

    // Validate password match
    if (password !== confirmPassword) {
      Alert.alert(
        isRTL ? 'كلمات المرور غير متطابقة' : 'Passwords Do Not Match',
        isRTL 
          ? 'يرجى التأكد من تطابق كلمات المرور' 
          : 'Please make sure your passwords match'
      );
      return;
    }

    // Validate password strength
    if (password.length < 8) {
      Alert.alert(
        isRTL ? 'كلمة مرور ضعيفة' : 'Weak Password',
        isRTL 
          ? 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل' 
          : 'Password must be at least 8 characters long'
      );
      return;
    }

    // Create user data
    const userData = {
      name,
      phone,
      email: email || undefined, // Only include if provided
      password
    };

    const success = await register(userData);
    if (success) {
      router.replace('/(tabs)');
    }
  };

  // Navigate to login screen
  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  // Navigate back
  const goBack = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={goBack}
          >
            <Ionicons 
              name={isRTL ? "chevron-forward" : "chevron-back"} 
              size={28} 
              color="#000" 
            />
          </TouchableOpacity>
        </View>

        {/* Logo and Welcome */}
        <View style={[styles.welcomeContainer, isKeyboardVisible && styles.compactWelcome]}>
          <Image 
            source={require('../../assets/images/react-logo.png')} 
            style={styles.logo} 
            resizeMode="contain"
          />
          <Text style={[styles.welcomeTitle, isRTL && styles.rtlText]}>
            {isRTL ? 'إنشاء حساب جديد' : 'Create an account'}
          </Text>
          <Text style={[styles.welcomeSubtitle, isRTL && styles.rtlText]}>
            {isRTL 
              ? 'انضم إلينا واستمتع بتجربة حجز مميزة' 
              : 'Join us and enjoy a premium booking experience'}
          </Text>
        </View>

        {/* Registration Form */}
        <View style={styles.formContainer}>
          {/* Name Input */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'الاسم' : 'Name'}
              <Text style={styles.requiredStar}> *</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                isRTL && styles.rtlText,
                isRTL && styles.rtlInput
              ]}
              placeholder={isRTL ? 'أدخل اسمك الكامل' : 'Enter your full name'}
              placeholderTextColor="#A0A0A0"
              value={name}
              onChangeText={setName}
              onFocus={() => setIsKeyboardVisible(true)}
              onBlur={() => setIsKeyboardVisible(false)}
              autoCapitalize="words"
              textContentType="name"
            />
          </View>

          {/* Phone Input */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'رقم الهاتف' : 'Phone Number'}
              <Text style={styles.requiredStar}> *</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                isRTL && styles.rtlText,
                isRTL && styles.rtlInput
              ]}
              placeholder={isRTL ? 'أدخل رقم هاتفك' : 'Enter your phone number'}
              placeholderTextColor="#A0A0A0"
              value={phone}
              onChangeText={setPhone}
              onFocus={() => setIsKeyboardVisible(true)}
              onBlur={() => setIsKeyboardVisible(false)}
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
            />
          </View>

          {/* Email Input (Optional) */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'البريد الإلكتروني (اختياري)' : 'Email (Optional)'}
            </Text>
            <TextInput
              style={[
                styles.input,
                isRTL && styles.rtlText,
                isRTL && styles.rtlInput
              ]}
              placeholder={isRTL ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
              placeholderTextColor="#A0A0A0"
              value={email}
              onChangeText={setEmail}
              onFocus={() => setIsKeyboardVisible(true)}
              onBlur={() => setIsKeyboardVisible(false)}
              autoCapitalize="none"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'كلمة المرور' : 'Password'}
              <Text style={styles.requiredStar}> *</Text>
            </Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[
                  styles.input,
                  styles.passwordInput,
                  isRTL && styles.rtlText,
                  isRTL && styles.rtlInput
                ]}
                placeholder={isRTL ? 'أدخل كلمة المرور' : 'Enter password'}
                placeholderTextColor="#A0A0A0"
                value={password}
                onChangeText={setPassword}
                onFocus={() => setIsKeyboardVisible(true)}
                onBlur={() => setIsKeyboardVisible(false)}
                secureTextEntry={!showPassword}
                textContentType="newPassword"
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="#A0A0A0"
                />
              </TouchableOpacity>
            </View>
            <Text style={[styles.passwordHint, isRTL && styles.rtlText]}>
              {isRTL 
                ? 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل' 
                : 'Password must be at least 8 characters long'}
            </Text>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              <Text style={styles.requiredStar}> *</Text>
            </Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[
                  styles.input,
                  styles.passwordInput,
                  isRTL && styles.rtlText,
                  isRTL && styles.rtlInput
                ]}
                placeholder={isRTL ? 'أعد إدخال كلمة المرور' : 'Re-enter password'}
                placeholderTextColor="#A0A0A0"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                onFocus={() => setIsKeyboardVisible(true)}
                onBlur={() => setIsKeyboardVisible(false)}
                secureTextEntry={!showConfirmPassword}
                textContentType="newPassword"
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color="#A0A0A0"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Error Message */}
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={20} color="#FF5A5F" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Register Button */}
          <TouchableOpacity
            style={[
              styles.registerButton, 
              (!name || !phone || !password || !confirmPassword) && styles.registerButtonDisabled
            ]}
            onPress={handleRegister}
            disabled={loading || !name || !phone || !password || !confirmPassword}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.registerButtonText}>
                {isRTL ? 'إنشاء حساب' : 'Create Account'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Terms and Conditions */}
          <Text style={[styles.termsText, isRTL && styles.rtlText]}>
            {isRTL 
              ? 'بالتسجيل، أنت توافق على ' 
              : 'By signing up, you agree to our '}
            <Text style={styles.termsLink}>
              {isRTL ? 'شروط الخدمة وسياسة الخصوصية' : 'Terms of Service and Privacy Policy'}
            </Text>
          </Text>
        </View>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={[styles.loginText, isRTL && styles.rtlText]}>
            {isRTL ? 'لديك حساب بالفعل؟' : 'Already have an account?'}
          </Text>
          <TouchableOpacity onPress={navigateToLogin}>
            <Text style={[styles.loginLink, isRTL && styles.rtlText]}>
              {isRTL ? 'تسجيل الدخول' : 'Sign in'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 30,
  },
  compactWelcome: {
    paddingTop: 10,
    marginBottom: 15,
  },
  logo: {
    width: 70,
    height: 70,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#222222',
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    maxWidth: '80%',
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#222222',
  },
  requiredStar: {
    color: '#FF5A5F',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#F7F7F7',
  },
  rtlInput: {
    textAlign: 'right',
  },
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  passwordToggle: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  passwordHint: {
    fontSize: 12,
    color: '#717171',
    marginTop: 5,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE8E8',
    padding: 10,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#FF5A5F',
    fontSize: 14,
    marginLeft: 5,
  },
  registerButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  registerButtonDisabled: {
    backgroundColor: '#FFACAF',
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  termsText: {
    fontSize: 12,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 20,
  },
  termsLink: {
    color: '#FF5A5F',
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: '#717171',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF5A5F',
    marginLeft: 5,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
}); 