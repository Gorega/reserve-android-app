import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { translations } from '../../utils/languageContext';
import avatar from '../../assets/images/avatar2.jpg';

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { user, updateUserProfile, loading } = useAuth();
  const { isRTL,language } = useLanguage();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileImage, setProfileImage] = useState(
    user?.profile_image
  );

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      // Validate form data
      if (!formData.name.trim()) {
        Alert.alert(translations[language].static.error, translations[language].static.nameRequired);
        setIsSaving(false);
        return;
      }

      // Call API to update profile
      const success = await updateUserProfile({
        ...formData,
        profile_image: profileImage,
      });

      if (success) {
        Alert.alert(translations[language].static.success, translations[language].static.profileUpdated);
        setIsEditing(false);
      } else {
        Alert.alert(translations[language].static.error, translations[language].static.updateFailed);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert(translations[language].static.error, translations[language].static.somethingWentWrong);
    } finally {
      setIsSaving(false);
    }
  };

  const handleImagePicker = () => {
    Alert.alert(
      translations[language].static.changeProfilePhoto,
      translations[language].static.photoOptions,
      [
        { text: translations[language].static.cancel, style: 'cancel' },
        { text: translations[language].static.takePhoto, onPress: () => console.log('Take photo') },
        { text: translations[language].static.chooseFromLibrary, onPress: () => console.log('Choose from library') },
      ]
    );
  };

  const renderField = (label, value, field, keyboardType = 'default', multiline = false) => (
    <View style={styles.fieldContainer}>
      <Text style={[styles.fieldLabel]}>{label}</Text>
      {isEditing ? (
        <TextInput
          style={[
            styles.input,
            multiline && styles.multilineInput,
          ]}
          value={value}
          onChangeText={(text) => handleChange(field, text)}
          keyboardType={keyboardType}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
      ) : (
        <Text style={[styles.fieldValue]}>{value || '-'}</Text>
      )}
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
            {translations[language].profile.personalInfo}
          </Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              if (isEditing) {
                handleSave();
              } else {
                setIsEditing(true);
              }
            }}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#FF5A5F" />
            ) : (
              <Text style={styles.editButtonText}>
                {isEditing ? translations[language].static.save : translations[language].static.edit}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Profile Image */}
        <View style={styles.profileImageContainer}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.profileImage} />
          ) : (
            <Image source={avatar} style={styles.profileImage} />
          )}
          {isEditing && (
            <TouchableOpacity
              style={styles.changePhotoButton}
              onPress={handleImagePicker}
            >
              <Text style={styles.changePhotoText}>{translations[language].profile.changePhoto}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Personal Information Form */}
        <View style={styles.formContainer}>
            {renderField(translations[language].profile.fullName, formData.name, 'name')}
          {renderField(translations[language].profile.email, formData.email, 'email', 'email-address')}
          {renderField(translations[language].profile.phone, formData.phone, 'phone', 'phone-pad')}
          {renderField(translations[language].profile.bio, formData.bio, 'bio', 'default', true)}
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
  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  editButtonText: {
    fontSize: 16,
    color: '#FF5A5F',
    fontWeight: '500',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  changePhotoButton: {
    marginTop: 10,
  },
  changePhotoText: {
    color: '#FF5A5F',
    fontSize: 16,
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 8,
  },
  fieldValue: {
    fontSize: 16,
    color: '#484848',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  input: {
    fontSize: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    padding: 10,
  },
  verificationContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  verificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  verificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  verificationItems: {
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    padding: 15,
  },
  verificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  verificationTextContainer: {
    marginLeft: 15,
    flex: 1,
  },
  verificationItemText: {
    fontSize: 16,
    color: '#484848',
  },
  verifyNowText: {
    color: '#FF5A5F',
    fontSize: 14,
    marginTop: 5,
  },
}); 