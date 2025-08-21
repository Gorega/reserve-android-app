import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useLanguage } from '../../utils/languageContext';

export default function TermsScreen() {
  const router = useRouter();
  const { isRTL, t } = useLanguage();

  const renderSection = (title, content) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle]}>
        {title}
      </Text>
      <Text style={[styles.sectionContent]}>
        {content}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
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
          Terms and Conditions
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={[styles.lastUpdated]}>
            Last Updated: {new Date().toLocaleDateString()}
          </Text>

          <Text style={[styles.introText]}>
            Terms and Conditions
          </Text>

          {renderSection(
            'Account Terms',
            'Account Terms Content'
          )}

          {renderSection(
            'Booking Terms',
            'Booking Terms Content'
          )}

          {renderSection(
            'Payment Terms',
            'Payment Terms Content'
          )}

          {renderSection(
            'Cancellation Terms',
            'Cancellation Terms Content'
          )}

          {renderSection(
            'User Conduct Terms',
            'User Conduct Terms Content'
          )}

          {renderSection(
            'Intellectual Property Terms',
            'Intellectual Property Terms Content'
          )}

          {renderSection(
            'Disclaimer Terms',
            'Disclaimer Terms Content'
          )}

          {renderSection(
            'Limitation Terms',
            'Limitation Terms Content'
          )}

          {renderSection(
            'Governing Law Terms',
            'Governing Law Terms Content'
          )}

          {renderSection(
                'Changes Terms',
            'Changes Terms Content'
          )}

          {renderSection(
            'Contact Terms',
            'Contact Terms Content'
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 20,
  },
  introText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#484848',
    marginBottom: 25,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 10,
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#484848',
  },
}); 