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
import { useLanguage } from '../../context/LanguageContext';

export default function TermsScreen() {
  const router = useRouter();
  const { isRTL, t } = useLanguage();

  const renderSection = (title, content) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
        {title}
      </Text>
      <Text style={[styles.sectionContent, isRTL && styles.rtlText]}>
        {content}
      </Text>
    </View>
  );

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
          {t('profile.termsAndConditions')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={[styles.lastUpdated, isRTL && styles.rtlText]}>
            {t('legal.lastUpdated')}: {t('legal.dateFormat', { date: new Date() })}
          </Text>

          <Text style={[styles.introText, isRTL && styles.rtlText]}>
            {t('legal.termsIntro')}
          </Text>

          {renderSection(
            t('legal.accountTerms'),
            t('legal.accountTermsContent')
          )}

          {renderSection(
            t('legal.bookingTerms'),
            t('legal.bookingTermsContent')
          )}

          {renderSection(
            t('legal.paymentTerms'),
            t('legal.paymentTermsContent')
          )}

          {renderSection(
            t('legal.cancellationTerms'),
            t('legal.cancellationTermsContent')
          )}

          {renderSection(
            t('legal.userConductTerms'),
            t('legal.userConductTermsContent')
          )}

          {renderSection(
            t('legal.intellectualPropertyTerms'),
            t('legal.intellectualPropertyTermsContent')
          )}

          {renderSection(
            t('legal.disclaimerTerms'),
            t('legal.disclaimerTermsContent')
          )}

          {renderSection(
            t('legal.limitationTerms'),
            t('legal.limitationTermsContent')
          )}

          {renderSection(
            t('legal.governingLawTerms'),
            t('legal.governingLawTermsContent')
          )}

          {renderSection(
            t('legal.changesTerms'),
            t('legal.changesTermsContent')
          )}

          {renderSection(
            t('legal.contactTerms'),
            t('legal.contactTermsContent')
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