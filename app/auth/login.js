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
  View
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const router = useRouter();
  const { login, error, loading } = useAuth();
  const [isRTL, setIsRTL] = useState(true);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  // Handle login
  const handleLogin = async () => {
    if (!identifier || !password) {
      Alert.alert(
        isRTL ? 'حقول مطلوبة' : 'Required Fields',
        isRTL 
          ? 'يرجى إدخال رقم الهاتف/البريد الإلكتروني وكلمة المرور' 
          : 'Please enter your phone number/email and password'
      );
      return;
    }

    const success = await login(identifier, password);
    if (success) {
      router.replace('/(tabs)');
    }
  };

  // Navigate to register screen
  const navigateToRegister = () => {
    router.push('/auth/register');
  };

  // Navigate back
  const goBack = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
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
            {isRTL ? 'مرحباً بعودتك' : 'Welcome back'}
          </Text>
          <Text style={[styles.welcomeSubtitle, isRTL && styles.rtlText]}>
            {isRTL 
              ? 'سجل دخولك للعثور على أفضل الأماكن للإيجار' 
              : 'Sign in to find the best places to rent'}
          </Text>
        </View>

        {/* Login Form */}
        <View style={styles.formContainer}>
          {/* Phone/Email Input */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, isRTL && styles.rtlText]}>
              {isRTL ? 'رقم الهاتف أو البريد الإلكتروني' : 'Phone or Email'}
            </Text>
            <TextInput
              style={[
                styles.input,
                isRTL && styles.rtlText,
                isRTL && styles.rtlInput
              ]}
              placeholder={isRTL ? 'أدخل رقم الهاتف أو البريد الإلكتروني' : 'Enter phone number or email'}
              placeholderTextColor="#A0A0A0"
              value={identifier}
              onChangeText={setIdentifier}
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
                textContentType="password"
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
          </View>

          {/* Forgot Password */}
          <TouchableOpacity style={styles.forgotPasswordContainer}>
            <Text style={[styles.forgotPasswordText, isRTL && styles.rtlText]}>
              {isRTL ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
            </Text>
          </TouchableOpacity>

          {/* Error Message */}
          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={20} color="#FF5A5F" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginButton, (!identifier || !password) && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={loading || !identifier || !password}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.loginButtonText}>
                {isRTL ? 'تسجيل الدخول' : 'Sign in'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>
              {isRTL ? 'أو' : 'OR'}
            </Text>
            <View style={styles.divider} />
          </View>

          {/* Social Login Buttons */}
          <View style={styles.socialButtonsContainer}>
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-google" size={20} color="#000" />
              <Text style={styles.socialButtonText}>Google</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.socialButton}>
              <Ionicons name="logo-apple" size={20} color="#000" />
              <Text style={styles.socialButtonText}>Apple</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={[styles.registerText, isRTL && styles.rtlText]}>
            {isRTL ? 'ليس لديك حساب؟' : "Don't have an account?"}
          </Text>
          <TouchableOpacity onPress={navigateToRegister}>
            <Text style={[styles.registerLink, isRTL && styles.rtlText]}>
              {isRTL ? 'إنشاء حساب' : 'Register'}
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
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#FF5A5F',
    fontSize: 14,
    fontWeight: '600',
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
  loginButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  loginButtonDisabled: {
    backgroundColor: '#FFACAF',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDDDDD',
  },
  dividerText: {
    paddingHorizontal: 15,
    color: '#717171',
    fontSize: 14,
  },
  socialButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    padding: 14,
    width: '48%',
  },
  socialButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  registerText: {
    fontSize: 14,
    color: '#717171',
  },
  registerLink: {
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