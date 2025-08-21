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

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const { isRTL } = useLanguage();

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
          Privacy Policy
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={[styles.lastUpdated]}>
            Last Updated: {new Date().toLocaleDateString()}
          </Text>

          {renderSection(
            'Information Collection',
            'Information Collection Content'
          )}

          {renderSection(
            'Information Use',
            'Information Use Content'
          )}

          {renderSection(
            'Information Sharing',
            'Information Sharing Content'
          )}

          {renderSection(
            'Cookies',
            'Cookies Content'
          )}

          {renderSection(
            'Security',
            'Security Content'
          )}

          {renderSection(
            'Third Party Links',
            'Third Party Links Content'
          )}

          {renderSection(
            'Children Privacy',
            'Children Privacy Content'
          )}

          {renderSection(
            'Changes',
            'Changes Content'
          )}

          {renderSection(
              'Contact',
            'Contact Content'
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