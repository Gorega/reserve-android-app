import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES, useLanguage } from '../../context/LanguageContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { language, changeLanguage, isRTL, t } = useLanguage();
  
  const [darkMode, setDarkMode] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(language.code);
  const [isLoading, setIsLoading] = useState(false);

  // Handle dark mode toggle
  const handleDarkModeToggle = async (value) => {
    setDarkMode(value);
    try {
      await AsyncStorage.setItem('darkMode', value ? 'true' : 'false');
      // In a real app, you would apply the theme change here
      Alert.alert(
        t('common.success'),
        t('settings.featureInDevelopment'),
        [{ text: t('common.ok') }]
      );
    } catch (error) {
      console.error('Failed to save dark mode setting:', error);
    }
  };

  // Handle notification settings
  const handleNotificationToggle = async (type, value) => {
    try {
      switch (type) {
        case 'push':
          setPushNotifications(value);
          await AsyncStorage.setItem('pushNotifications', value ? 'true' : 'false');
          break;
        case 'email':
          setEmailNotifications(value);
          await AsyncStorage.setItem('emailNotifications', value ? 'true' : 'false');
          break;
        case 'marketing':
          setMarketingEmails(value);
          await AsyncStorage.setItem('marketingEmails', value ? 'true' : 'false');
          break;
      }
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  };

  // Handle language change
  const handleLanguageChange = async (languageCode) => {
    setIsLoading(true);
    setSelectedLanguage(languageCode);
    setLanguageModalVisible(false);
    
    try {
      await changeLanguage(languageCode);
      
      setTimeout(() => {
        Alert.alert(
          t('settings.languageChanged'),
          t('settings.languageChangeMessage'),
          [{ text: t('common.ok') }]
        );
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to change language:', error);
      setIsLoading(false);
    }
  };

  // Handle account deletion
  const handleDeleteAccount = () => {
    Alert.alert(
      t('settings.deleteAccount'),
      t('settings.deleteAccountConfirmation'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { 
          text: t('settings.deleteAccount'), 
          style: 'destructive',
          onPress: () => {
            // In a real app, you would call an API to delete the user's account
            Alert.alert(
              t('common.success'),
              t('settings.accountDeleted'),
              [{ 
                text: t('common.ok'),
                onPress: () => logout()
              }]
            );
          }
        },
      ]
    );
  };

  // Render setting item with toggle
  const renderToggleSetting = (icon, title, value, onToggle) => (
    <View style={[styles.settingItem, isRTL && { flexDirection: 'row-reverse' }]}>
      <Ionicons 
        name={icon} 
        size={24} 
        color="#484848" 
        style={isRTL ? { marginLeft: 15 } : { marginRight: 15 }}
      />
      <Text style={[styles.settingTitle, { flex: 1 }, isRTL && styles.rtlText]}>
        {title}
      </Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#DDDDDD', true: '#FF5A5F' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  // Render setting item with navigation
  const renderNavigationSetting = (icon, title, onPress) => (
    <TouchableOpacity 
      style={[styles.settingItem, isRTL && { flexDirection: 'row-reverse' }]}
      onPress={onPress}
    >
      <Ionicons 
        name={icon} 
        size={24} 
        color="#484848" 
        style={isRTL ? { marginLeft: 15 } : { marginRight: 15 }}
      />
      <Text style={[styles.settingTitle, { flex: 1 }, isRTL && styles.rtlText]}>
        {title}
      </Text>
      <Ionicons
        name={isRTL ? "chevron-back" : "chevron-forward"}
        size={20}
        color="#BBBBBB"
      />
    </TouchableOpacity>
  );

  // Render section header
  const renderSectionHeader = (title) => (
    <Text style={[styles.sectionHeader, isRTL && styles.rtlText]}>
      {title}
    </Text>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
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
        <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>
          {t('profile.settings')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* App Settings */}
        {renderSectionHeader(t('settings.appSettings'))}
        <View style={styles.settingsSection}>
          <TouchableOpacity 
            style={[styles.settingItem, isRTL && { flexDirection: 'row-reverse' }]}
            onPress={() => setLanguageModalVisible(true)}
          >
            <Ionicons 
              name="language-outline" 
              size={24} 
              color="#484848" 
              style={isRTL ? { marginLeft: 15 } : { marginRight: 15 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.settingTitle, isRTL && styles.rtlText]}>
                {t('profile.language')}
              </Text>
              <Text style={[styles.settingSubtitle, isRTL && styles.rtlText]}>
                {language.name}
              </Text>
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={20}
              color="#BBBBBB"
            />
          </TouchableOpacity>
          {/* {renderToggleSetting(
            'moon-outline', 
            t('profile.darkMode'), 
            darkMode, 
            handleDarkModeToggle
          )} */}
        </View>


        {/* Security & Privacy */}
        {renderSectionHeader(t('settings.security'))}
        <View style={styles.settingsSection}>
          {renderNavigationSetting(
            'lock-closed-outline', 
            t('settings.changePassword'), 
            () => router.push('/profile/change-password')
          )}        
        </View>

        {/* Support & Legal */}
        {renderSectionHeader(t('settings.supportAndLegal'))}
        <View style={styles.settingsSection}>
          {renderNavigationSetting(
            'document-text-outline', 
            t('profile.termsAndConditions'), 
            () => router.push('/profile/terms')
          )}
          {renderNavigationSetting(
            'shield-checkmark-outline', 
            t('profile.privacyPolicy'), 
            () => router.push('/profile/privacy-policy')
          )}
        </View>

        {/* Delete Account */}
        <TouchableOpacity 
          style={styles.deleteAccountButton}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.deleteAccountText}>
            {t('settings.deleteAccount')}
          </Text>
        </TouchableOpacity>

        {/* App Version */}
        <Text style={styles.versionText}>{t('common.version')} 1.0.0</Text>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={languageModalVisible}
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('settings.selectLanguage')}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setLanguageModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.languageList}>
              {Object.values(LANGUAGES).map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageItem,
                    selectedLanguage === lang.code && styles.selectedLanguageItem
                  ]}
                  onPress={() => handleLanguageChange(lang.code)}
                >
                  <Text 
                    style={[
                      styles.languageName,
                      selectedLanguage === lang.code && styles.selectedLanguageText
                    ]}
                  >
                    {lang.name}
                  </Text>
                  {selectedLanguage === lang.code && (
                    <Ionicons name="checkmark" size={20} color="#FF5A5F" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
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
  scrollView: {
    flex: 1,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#F7F7F7',
  },
  settingsSection: {
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  settingTitle: {
    fontSize: 16,
    color: '#484848',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#717171',
    marginTop: 3,
  },
  deleteAccountButton: {
    marginTop: 30,
    marginHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF5A5F',
    alignItems: 'center',
  },
  deleteAccountText: {
    color: '#FF5A5F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  versionText: {
    textAlign: 'center',
    color: '#BBBBBB',
    fontSize: 12,
    marginVertical: 30,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  languageList: {
    maxHeight: 300,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  selectedLanguageItem: {
    backgroundColor: '#F7F7F7',
  },
  languageName: {
    fontSize: 16,
    color: '#484848',
  },
  selectedLanguageText: {
    color: '#FF5A5F',
    fontWeight: 'bold',
  },
}); 