import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { translations } from '../../utils/languageContext';
import avatar from '../../assets/images/avatar2.jpg';

export default function MenuScreen() {
  const { user, logout, switchToGuestMode } = useAuth();
  const { isRTL, language } = useLanguage();
  const router = useRouter();

  const handleSwitchToGuestMode = async () => {
    Alert.alert(
      translations[language].profile.switchToGuestMode,
      translations[language].profile.switchToGuestModeDescription,
      [
        {
          text: translations[language].static.cancel,
          style: 'cancel'
        },
        {
          text: translations[language].profile.switch,
          onPress: async () => {
            await switchToGuestMode();
            router.replace('/(tabs)/profile');
          }
        }
      ]
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      translations[language].static.logout,
      translations[language].static.logoutDescription,
      [
        {
          text: translations[language].static.cancel,
          style: 'cancel'
        },
        {
          text: translations[language].static.logout,
          onPress: async () => {
            await logout();
            router.replace('/(tabs)/profile');
          }
        }
      ]
    );
  };

  const renderSectionHeader = (title) => (
    <Text style={[styles.sectionHeader]}>{title}</Text>
  );

  const renderSettingItem = (icon, title, value, onPress, showArrow = true) => (
    <TouchableOpacity style={[styles.settingItem]} onPress={onPress}>
      <Ionicons name={icon} size={24} color="#484848" style={[styles.settingIcon]} />
      <View style={[styles.settingContent]}>
        <Text style={[styles.settingTitle]}>{title}</Text>
      </View>
      {typeof value === 'boolean' ? (
        <Switch
          value={value}
          onValueChange={(newValue) => onPress(newValue)}
          trackColor={{ false: '#DDDDDD', true: '#FF5A5F' }}
          thumbColor="#FFFFFF"
        />
      ) : showArrow ? (
        <Ionicons name={"chevron-forward"} size={20} color="#BBBBBB" />
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[styles.header]}>
        <Text style={[styles.headerTitle]}>{translations[language].static.menu}</Text>
      </View>
      
      <ScrollView style={styles.scrollContainer}>
        {/* Profile Section */}
            <View style={[styles.profileSection]}>
            {user?.profile_image ? <Image 
              source={{ 
                uri: user?.profile_image 
              }}
              style={styles.profileImage} 
            /> :  <Image source={avatar} style={styles.profileImage} />
}
          <View style={[styles.profileInfo]}>
            <Text style={[styles.profileName]}>{user?.name}</Text>
            <Text style={[styles.profileStatus]}>{translations[language].profile.host}</Text>
            <TouchableOpacity style={styles.viewProfileButton} onPress={() => router.push('/profile/personal-info')}>
              <Text style={styles.viewProfileText}>{translations[language].profile.viewProfile}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Host Performance
        {renderSectionHeader('Host Performance')}
        <View style={[styles.performanceCards]}>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>4.92</Text>
            <Text style={styles.performanceLabel}>Overall Rating</Text>
          </View>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>95%</Text>
            <Text style={styles.performanceLabel}>Response Rate</Text>
          </View>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>98%</Text>
            <Text style={styles.performanceLabel}>Acceptance Rate</Text>
          </View>
        </View> */}
        
        
        {/* Account Settings */}
        {renderSectionHeader(translations[language].profile.accountSettings)}
        <View style={styles.settingsSection}>
          {renderSettingItem('person-outline', translations[language].profile.personalInformation, '', () => router.push('/profile/personal-info'))}
          {renderSettingItem('language-outline', translations[language].profile.language, translations[language].static.english, () => router.push('/profile/settings'))}
        </View>
        
        {/* Support */}
        {renderSectionHeader(translations[language].profile.support)}
        <View style={styles.settingsSection}>
          {renderSettingItem('help-circle-outline', translations[language].profile.helpCenter, '',() => router.push('/profile/privacy-policy'))}
        </View>
        
        {/* Legal */}
        {renderSectionHeader(translations[language].profile.legal)}
        <View style={styles.settingsSection}>
          {renderSettingItem('shield-outline', translations[language].profile.privacyPolicy, '', () => router.push('/profile/privacy-policy'))}
          {renderSettingItem('document-outline', translations[language].profile.termsOfService, '', () => router.push('/profile/terms'))}
        </View>
        
        {/* Mode Switch & Logout */}
        <View style={styles.buttonSection}>
          <TouchableOpacity 
            style={[styles.switchModeButton]}
            onPress={handleSwitchToGuestMode}
          >
            <Ionicons name="swap-horizontal-outline" size={20} color="#484848" />
                <Text style={[styles.switchModeText]}>{translations[language].profile.switchToGuestMode}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>{translations[language].static.logout}</Text>
          </TouchableOpacity>
        </View>
        
        {/* App Version */}
        {/* <Text style={styles.versionText}>Version 1.0.0</Text> */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848',
  },
  scrollContainer: {
    flex: 1,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  profileInfo: {
    marginLeft: 15,
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 4,
  },
  profileStatus: {
    fontSize: 14,
    color: '#FF5A5F',
    fontWeight: '500',
    marginBottom: 8,
  },
  viewProfileButton: {
    backgroundColor: '#F7F7F7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
    alignSelf: 'flex-start',
  },
  viewProfileText: {
    fontSize: 12,
    color: '#484848',
    fontWeight: '500',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#F7F7F7',
    color: '#484848',
  },
  performanceCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  performanceCard: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
  },
  performanceValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF5A5F',
    marginBottom: 5,
  },
  performanceLabel: {
    fontSize: 12,
    color: '#717171',
    textAlign: 'center',
  },
  settingsSection: {
    backgroundColor: '#FFFFFF',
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
  settingIcon: {
    marginRight: 15,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#484848',
  },
  settingValue: {
    fontSize: 14,
    color: '#717171',
    marginTop: 3,
  },
  buttonSection: {
    padding: 20,
  },
  switchModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 15,
  },
  switchModeText: {
    fontSize: 16,
    color: '#484848',
    fontWeight: '500',
    marginLeft: 10,
  },
  logoutButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#FF5A5F',
    fontWeight: 'bold',
    fontSize: 16,
  },
  versionText: {
    textAlign: 'center',
    color: '#BBBBBB',
    fontSize: 12,
    marginBottom: 30,
    marginTop: 10,
  },
}); 