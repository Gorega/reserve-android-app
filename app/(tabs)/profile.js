import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { postRequest } from '../../utils/api';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, loading, isAuthenticated, becomeHost } = useAuth();
  const { language, isRTL, t } = useLanguage();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [hostLoading, setHostLoading] = useState(false);

  // Format joined date
  const formatJoinedDate = () => {
    if (!user || !user.created_at) return '';
    
    const date = new Date(user.created_at);
    const month = date.toLocaleString(language.code === 'ar' ? 'ar-EG' : 
                                      language.code === 'he' ? 'he-IL' : 'en-US', 
                                      { month: 'long' });
    const year = date.getFullYear();
    return `${t('profile.joined')} ${month} ${year}`;
  };

  const renderSectionHeader = (title) => (
    <Text style={[styles.sectionHeader, isRTL && styles.rtlText]}>{title}</Text>
  );

  const renderSettingItem = (icon, title, value, onPress, showArrow = true) => (
    <TouchableOpacity 
      style={[styles.settingItem, isRTL && { flexDirection: 'row-reverse' }]} 
      onPress={onPress}
    >
      <Ionicons 
        name={icon} 
        size={24} 
        color="#484848" 
        style={[styles.settingIcon, isRTL && { marginRight: 0, marginLeft: 15 }]} 
      />
      <View style={[styles.settingContent, isRTL && { alignItems: 'flex-end' }]}>
        <Text style={[styles.settingTitle, isRTL && styles.rtlText]}>{title}</Text>
        {typeof value === 'string' && (
          <Text style={[styles.settingValue, isRTL && styles.rtlText]}>{value}</Text>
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
        <Ionicons
          name={isRTL ? "chevron-back" : "chevron-forward"}
          size={20}
          color="#BBBBBB"
        />
      ) : null}
    </TouchableOpacity>
  );

  // Handle logout
  const handleLogout = async () => {
    await logout();
  };

  // Navigate to login screen
  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  // Handle become host button
  const handleBecomeHost = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        t('auth.authRequired'),
        t('auth.signInRequired'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('common.signIn'), onPress: navigateToLogin }
        ]
      );
      return;
    }

    try {
      setHostLoading(true);
      console.log('Profile - Becoming a host...', { isProvider: user?.is_provider });
      
      // Direct approach to become host
      if (!user.is_provider) {
        // Make API call to become a host
        console.log('Profile - Making API call to become host');
        const response = await postRequest('/api/users/become-host');
        console.log('Profile - API response:', response);
        
        if (response.status !== 'success') {
          Alert.alert(t('common.error'), t('host.failedToBecomeHost'));
          return;
        }
      }
      
      // Use the becomeHost function from useAuth context
      await becomeHost();
      
      // Navigate to host layout
      router.replace('/(host)');
      
    } catch (error) {
      Alert.alert(t('common.error'), t('host.failedToSwitchMode'));
    } finally {
      setHostLoading(false);
    }
  };

  // Navigate to enhanced profile screens
  const navigateToProfileScreen = () => {
    router.push('/profile/');
  };

  // Not logged in view
  if (!isAuthenticated()) {
    return (
      <View style={styles.notLoggedInContainer}>
        <Image 
          source={require('../../assets/images/react-logo.png')} 
          style={styles.notLoggedInLogo} 
          resizeMode="contain"
        />
        <Text style={[styles.notLoggedInTitle, isRTL && styles.rtlText]}>
          {t('common.welcome')}
        </Text>
        <Text style={[styles.notLoggedInSubtitle, isRTL && styles.rtlText]}>
          {t('auth.loginPrompt')}
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={navigateToLogin}
        >
          <Text style={styles.loginButtonText}>
            {t('common.signIn')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.registerButton}
          onPress={() => router.push('/auth/register')}
        >
          <Text style={styles.registerButtonText}>
            {t('common.signUp')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={[styles.profileHeader, isRTL && { flexDirection: 'row-reverse' }]}>
        <Image 
          source={{ 
            uri: user?.profile_image || 'https://a0.muscache.com/im/pictures/user/User-380650776/original/d1f4feb9-c7c4-4c45-8e6c-2c2839513c2c.jpeg' 
          }} 
          style={styles.profileImage} 
        />
        <View style={[styles.profileInfo, isRTL && { paddingLeft: 0, paddingRight: 15 }]}>
          <Text style={[styles.profileName, isRTL && styles.rtlText]}>{user?.name}</Text>
          <Text style={[styles.profileJoined, isRTL && styles.rtlText]}>{formatJoinedDate()}</Text>
          {user?.is_verified && (
            <View style={[styles.verifiedBadge, isRTL && { alignSelf: 'flex-end' }]}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
              <Text style={styles.verifiedText}>{t('profile.verified')}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={navigateToProfileScreen}
        >
          <Text style={styles.editButtonText}>{t('common.edit')}</Text>
        </TouchableOpacity>
      </View>

      {/* Enhanced Profile Button
      <TouchableOpacity 
        style={[styles.enhancedProfileButton, isRTL && { flexDirection: 'row-reverse' }]}
        onPress={navigateToProfileScreen}
      >
        <Ionicons 
          name="person-circle" 
          size={24} 
          color="#FFFFFF" 
          style={[styles.enhancedProfileIcon, isRTL && { marginRight: 0, marginLeft: 10 }]} 
        />
        <Text style={[styles.enhancedProfileText, isRTL && styles.rtlText]}>
          {t('profile.enhancedProfile')}
        </Text>
        <Ionicons 
          name={isRTL ? "chevron-back" : "chevron-forward"} 
          size={20} 
          color="#FFFFFF" 
        />
      </TouchableOpacity> */}

      {/* Host Section */}
      {!user?.is_provider ? (
        <View style={styles.hostSection}>
          <Text style={[styles.hostTitle, isRTL && styles.rtlText]}>
            {t('host.becomeHost')}
          </Text>
          <Text style={[styles.hostDescription, isRTL && styles.rtlText]}>
            {t('host.hostDescription')}
          </Text>
          <TouchableOpacity 
            style={styles.hostButton}
            onPress={handleBecomeHost}
            disabled={hostLoading}
          >
            {hostLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.hostButtonText}>
                {t('host.becomeHostButton')}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.hostSection}>
          <Text style={[styles.hostTitle, isRTL && styles.rtlText]}>
            {t('host.youAreHost')}
          </Text>
          <Text style={[styles.hostDescription, isRTL && styles.rtlText]}>
            {t('host.switchToHost')}
          </Text>
          <TouchableOpacity 
            style={styles.hostButton}
            onPress={() => router.replace('/(host)')}
          >
            <Text style={styles.hostButtonText}>
              {t('host.hostDashboard')}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Account Settings */}
      {renderSectionHeader(t('profile.account'))}
      <View style={styles.settingsSection}>
        {renderSettingItem('person-outline', t('profile.personalInfo'), '', () => router.push('/profile/personal-info'))}
        {renderSettingItem('card-outline', t('profile.payment'), '', () => router.push('/profile/payment'))}
      </View>

      {/* Hosting Settings (if user is a host)
      {user?.is_provider && (
        <>
          {renderSectionHeader(t('host.hosting'))}
          <View style={styles.settingsSection}>
            {renderSettingItem('home-outline', t('host.manageListings'), '', () => router.push('/(host)/listings'))}
            {renderSettingItem('calendar-outline', t('host.manageReservations'), '', () => router.push('/(host)/calendar'))}
            {renderSettingItem('stats-chart-outline', t('host.stats'), '', () => {})}
          </View>
        </>
      )} */}

      {/* App Settings */}
      {renderSectionHeader(t('profile.app'))}
      <View style={styles.settingsSection}>
        {renderSettingItem('language-outline', t('profile.language'), language.name, () => router.push('/profile/settings'))}
        {renderSettingItem('settings-outline', t('profile.settings'), '', () => router.push('/profile/settings'))}
        {renderSettingItem('help-circle-outline', t('profile.help'), '', () => {
          Alert.alert(t('common.comingSoon'), t('settings.featureInDevelopment'));
        })}
      </View>

      {/* Legal */}
      {renderSectionHeader(t('profile.legal'))}
      <View style={styles.settingsSection}>
        {renderSettingItem('document-text-outline', t('profile.termsAndConditions'), '',() => router.push('/profile/terms'))}
        {renderSettingItem('shield-outline', t('profile.privacyPolicy'), '',() => router.push('/profile/privacy-policy'))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.logoutButtonText}>{t('common.logout')}</Text>
      </TouchableOpacity>

      {/* App Version */}
      <Text style={styles.versionText}>{t('common.version')} 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notLoggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  notLoggedInLogo: {
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  notLoggedInTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  notLoggedInSubtitle: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  loginButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerButton: {
    borderWidth: 1,
    borderColor: '#FF5A5F',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
  },
  registerButtonText: {
    color: '#FF5A5F',
    fontSize: 16,
    fontWeight: 'bold',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  profileInfo: {
    flex: 1,
    paddingHorizontal: 15,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  profileJoined: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#008489',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 4,
  },
  editButton: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  enhancedProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FF5A5F',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    gap:10
  },
  enhancedProfileText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  hostSection: {
    backgroundColor: '#F7F7F7',
    padding: 20,
    marginVertical: 15,
    borderRadius: 10,
    marginHorizontal: 20,
  },
  hostTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  hostDescription: {
    fontSize: 14,
    color: '#484848',
    lineHeight: 20,
    marginBottom: 15,
  },
  hostButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  hostButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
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
    gap:10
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
  arrowIconRTL: {
    transform: [{ scaleX: -1 }],
  },
  logoutButton: {
    margin: 20,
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
  },
}); 