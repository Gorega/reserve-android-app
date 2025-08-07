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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function MenuScreen() {
  const { user, logout, switchToGuestMode } = useAuth();
  const { t, isRTL } = useLanguage();
  const router = useRouter();
  const [notifications, setNotifications] = useState(true);
  const [instantBooking, setInstantBooking] = useState(false);
  const [autoResponder, setAutoResponder] = useState(false);

  const handleSwitchToGuestMode = async () => {
    Alert.alert(
      t('menu.switchToGuestMode.title'),
      t('menu.switchToGuestMode.message'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel'
        },
        {
          text: t('menu.switchToGuestMode.switch'),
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
      t('menu.logout.title'),
      t('menu.logout.message'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel'
        },
        {
          text: t('menu.logout.confirm'),
          onPress: async () => {
            await logout();
            router.replace('/(tabs)/profile');
          }
        }
      ]
    );
  };

  const renderSectionHeader = (title) => (
    <Text style={[styles.sectionHeader, { textAlign: isRTL ? 'right' : 'left' }]}>{title}</Text>
  );

  const renderSettingItem = (icon, title, value, onPress, showArrow = true) => (
    <TouchableOpacity style={[styles.settingItem, { flexDirection: isRTL ? 'row-reverse' : 'row' }]} onPress={onPress}>
      <Ionicons name={icon} size={24} color="#484848" style={[styles.settingIcon, { marginRight: isRTL ? 0 : 15, marginLeft: isRTL ? 15 : 0 }]} />
      <View style={[styles.settingContent, { alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={[styles.settingTitle, { textAlign: isRTL ? 'right' : 'left' }]}>{title}</Text>
        {typeof value === 'string' && (
          <Text style={[styles.settingValue, { textAlign: isRTL ? 'right' : 'left' }]}>{value}</Text>
        )}
      </View>
      {typeof value === 'boolean' ? (
        <Switch
          value={value}
          onValueChange={(newValue) => onPress(newValue)}
          trackColor={{ false: '#DDDDDD', true: '#FF5A5F' }}
          thumbColor="#FFFFFF"
        />
      ) : showArrow ? (
        <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="#BBBBBB" />
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>{t('menu.title')}</Text>
      </View>
      
      <ScrollView style={styles.scrollContainer}>
        {/* Profile Section */}
        <View style={[styles.profileSection, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Image 
            source={{ 
              uri: user?.profile_image || 'https://a0.muscache.com/im/pictures/user/User-380650776/original/d1f4feb9-c7c4-4c45-8e6c-2c2839513c2c.jpeg' 
            }} 
            style={styles.profileImage} 
          />
          <View style={[styles.profileInfo, { marginLeft: isRTL ? 0 : 15, marginRight: isRTL ? 15 : 0, alignItems: isRTL ? 'flex-end' : 'flex-start' }]}>
            <Text style={[styles.profileName, { textAlign: isRTL ? 'right' : 'left' }]}>{user?.name}</Text>
            <Text style={[styles.profileStatus, { textAlign: isRTL ? 'right' : 'left' }]}>{t('menu.hostStatus')}</Text>
            <TouchableOpacity style={styles.viewProfileButton} onPress={() => router.push('/profile/personal-info')}>
              <Text style={styles.viewProfileText}>{t('menu.viewProfile')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Host Performance
        {renderSectionHeader(t('menu.hostPerformance'))}
        <View style={[styles.performanceCards, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>4.92</Text>
            <Text style={styles.performanceLabel}>{t('menu.overallRating')}</Text>
          </View>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>95%</Text>
            <Text style={styles.performanceLabel}>{t('menu.responseRate')}</Text>
          </View>
          <View style={styles.performanceCard}>
            <Text style={styles.performanceValue}>98%</Text>
            <Text style={styles.performanceLabel}>{t('menu.acceptanceRate')}</Text>
          </View>
        </View> */}
        
        
        {/* Account Settings */}
        {renderSectionHeader(t('menu.accountSettings'))}
        <View style={styles.settingsSection}>
          {renderSettingItem('person-outline', t('menu.personalInformation'), '', () => router.push('/profile/personal-info'))}
          {renderSettingItem('language-outline', t('menu.language'), t('menu.languageValue'), () => router.push('/profile/settings'))}
        </View>
        
        {/* Support */}
        {renderSectionHeader(t('menu.support'))}
        <View style={styles.settingsSection}>
          {renderSettingItem('help-circle-outline', t('menu.helpCenter'), '',() => router.push('/profile/privacy-policy'))}
        </View>
        
        {/* Legal */}
        {renderSectionHeader(t('menu.legal'))}
        <View style={styles.settingsSection}>
          {renderSettingItem('shield-outline', t('menu.privacyPolicy'), '', () => router.push('/profile/privacy-policy'))}
          {renderSettingItem('document-outline', t('menu.termsOfService'), '', () => router.push('/profile/terms'))}
        </View>
        
        {/* Mode Switch & Logout */}
        <View style={styles.buttonSection}>
          <TouchableOpacity 
            style={[styles.switchModeButton, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
            onPress={handleSwitchToGuestMode}
          >
            <Ionicons name="swap-horizontal-outline" size={20} color="#484848" />
            <Text style={[styles.switchModeText, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>{t('menu.switchToGuestMode.button')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>{t('menu.logout.button')}</Text>
          </TouchableOpacity>
        </View>
        
        {/* App Version */}
        <Text style={styles.versionText}>{t('menu.version')} 1.0.0</Text>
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