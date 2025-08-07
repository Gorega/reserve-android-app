import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function ProfileMainScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { isRTL, t } = useLanguage();

  // Format joined date
  const formatJoinedDate = () => {
    if (!user || !user.created_at) return '';
    
    const date = new Date(user.created_at);
    const month = date.toLocaleString(
      'en-US', 
      { month: 'long' }
    );
    const year = date.getFullYear();
    return `${t('profile.joined')} ${month} ${year}`;
  };

  // Render profile section
  const renderProfileSection = (title, items) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
        {title}
      </Text>
      <View style={styles.sectionContent}>
        {items.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.sectionItem, isRTL && { flexDirection: 'row-reverse' }]}
            onPress={item.onPress}
          >
            <Ionicons
              name={item.icon}
              size={24}
              color="#484848"
              style={isRTL ? { marginLeft: 15 } : { marginRight: 15 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, isRTL && styles.rtlText]}>
                {item.title}
              </Text>
              {item.subtitle && (
                <Text style={[styles.itemSubtitle, isRTL && styles.rtlText]}>
                  {item.subtitle}
                </Text>
              )}
            </View>
            <Ionicons
              name={isRTL ? "chevron-back" : "chevron-forward"}
              size={20}
              color="#BBBBBB"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  if (loading) {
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
          {t('profile.enhancedProfile')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Image
            source={{
              uri: user?.profile_image || 'https://a0.muscache.com/im/pictures/user/User-380650776/original/d1f4feb9-c7c4-4c45-8e6c-2c2839513c2c.jpeg'
            }}
            style={styles.profileImage}
          />
          <Text style={[styles.profileName, isRTL && styles.rtlText]}>
            {user?.name || t('profile.guestUser')}
          </Text>
          <Text style={[styles.profileJoined, isRTL && styles.rtlText]}>
            {formatJoinedDate()}
          </Text>

          {user?.is_verified && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
              <Text style={styles.verifiedText}>{t('profile.verified')}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={() => router.push('/profile/personal-info')}
          >
            <Text style={styles.editProfileButtonText}>
              {t('profile.editProfile')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        {renderProfileSection(t('profile.account'), [
          {
            icon: 'person-outline',
            title: t('profile.personalInfo'),
            subtitle: t('profile.personalInfoDescription'),
            onPress: () => router.push('/profile/personal-info'),
          },
          {
            icon: 'card-outline',
            title: t('profile.payment'),
            subtitle: t('profile.paymentDescription'),
            onPress: () => router.push('/profile/payment'),
          },
          {
            icon: 'notifications-outline',
            title: t('profile.notifications'),
            subtitle: t('profile.notificationsDescription'),
            onPress: () => router.push('/profile/settings'),
          },
        ])}

        {/* Settings Section */}
        {renderProfileSection(t('profile.app'), [
          {
            icon: 'language-outline',
            title: t('profile.language'),
            subtitle: t('profile.languageDescription'),
            onPress: () => router.push('/profile/settings'),
          },
          {
            icon: 'settings-outline',
            title: t('profile.settings'),
            subtitle: t('profile.settingsDescription'),
            onPress: () => router.push('/profile/settings'),
          },
          {
            icon: 'shield-outline',
            title: t('settings.privacy'),
            subtitle: t('profile.privacyDescription'),
            onPress: () => router.push('/profile/privacy'),
          },
        ])}

        {/* Legal Section */}
        {renderProfileSection(t('profile.legal'), [
          {
            icon: 'document-text-outline',
            title: t('profile.termsAndConditions'),
            onPress: () => router.push('/profile/terms'),
          },
          {
            icon: 'help-circle-outline',
            title: t('profile.help'),
            onPress: () => {
              // In a real app, you would navigate to a help center or FAQ screen
              router.back();
            },
          },
        ])}
      </ScrollView>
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
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  profileJoined: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 10,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#008489',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginBottom: 15,
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginLeft: 4,
  },
  editProfileButton: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  editProfileButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionContent: {
    backgroundColor: '#F7F7F7',
    borderRadius: 10,
    marginHorizontal: 20,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  itemTitle: {
    fontSize: 16,
    color: '#484848',
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#717171',
    marginTop: 3,
  },
}); 