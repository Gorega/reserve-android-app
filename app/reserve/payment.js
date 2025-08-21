import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLanguage } from '../../utils/languageContext';
import { translations } from '../../utils/languageContext';

export default function PaymentScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { isRTL, language } = useLanguage();
  
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [zipCode, setZipCode] = useState('');
  
  // Form validation
  const [errors, setErrors] = useState({});
  
  // Parse params
  const confirmationFee = parseFloat(params.confirmationFee);
  const totalPrice = parseFloat(params.totalPrice);
  const remainingAmount = totalPrice - confirmationFee;
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!cardNumber) newErrors.cardNumber = translations[language].static.cardNumberRequired;
    else if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) 
      newErrors.cardNumber = translations[language].static.invalidCardNumber;
    
    if (!expiryDate) newErrors.expiryDate = translations[language].static.expiryDateRequired;
    else if (!/^\d{2}\/\d{2}$/.test(expiryDate)) 
      newErrors.expiryDate = translations[language].static.invalidExpiryDate;
    
    if (!cvv) newErrors.cvv = translations[language].static.cvvRequired;
    else if (!/^\d{3,4}$/.test(cvv)) 
      newErrors.cvv = translations[language].static.invalidCvv;
    
    if (!cardholderName) newErrors.cardholderName = translations[language].static.cardholderNameRequired;
        
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const formatCardNumber = (text) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Add space after every 4 digits
    const formatted = cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted.substring(0, 19); // Limit to 16 digits + 3 spaces
  };
  
  const formatExpiryDate = (text) => {
    // Remove all non-digits
    const cleaned = text.replace(/\D/g, '');
    // Format as MM/YY
    if (cleaned.length >= 2) {
      return `${cleaned.substring(0, 2)}/${cleaned.substring(2, 4)}`;
    }
    return cleaned;
  };
  
  const handleContinue = () => {
    if (validateForm()) {
      // Format payment method data
      const paymentMethod = {
        type: 'card',
        last4: cardNumber.slice(-4),
        brand: getCardBrand(cardNumber),
        expMonth: expiryDate.split('/')[0],
        expYear: expiryDate.split('/')[1],
      };
      
      // Navigate to confirmation screen
      router.push({
        pathname: '/reserve/confirm',
        params: {
          ...params,
          paymentMethod: JSON.stringify(paymentMethod)
        }
      });
    } else {
      // Show error message
      Alert.alert(
        translations[language].static.invalidInformation,
        translations[language].static.checkFormErrors,
        [{ text: translations[language].static.ok }]
      );
    }
  };
  
  const getCardBrand = (number) => {
    // Very basic card brand detection
    const firstDigit = number.charAt(0);
    const firstTwoDigits = number.substring(0, 2);
    
    if (firstDigit === '4') return 'Visa';
    if (['51', '52', '53', '54', '55'].includes(firstTwoDigits)) return 'Mastercard';
    if (['34', '37'].includes(firstTwoDigits)) return 'American Express';
    if (['60', '65'].includes(firstTwoDigits)) return 'Discover';
    
    return 'Unknown';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle]}>{translations[language].static.paymentDetails}</Text>
          <Text style={[styles.sectionSubtitle]}>
            {translations[language].static.enterCardInfo}
          </Text>
          
          <View style={styles.paymentSummary}>
            <View style={[styles.paymentRow]}>
              <Text style={[styles.paymentLabelTotal]}>{translations[language].static.totalPrice}:</Text>
              <Text style={styles.paymentValueTotal}>₪{totalPrice.toFixed(0)}</Text>
            </View>
            <View style={[styles.paymentRow]}>
              <Text style={[styles.paymentLabelTotal]}>{translations[language].static.duePaymentPrice}:</Text>
              <Text style={styles.paymentValueTotal}>₪{confirmationFee.toFixed(0)}</Text>
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>{translations[language].static.cardNumber}</Text>
            <View style={[styles.inputWrapper, errors.cardNumber && styles.inputError]}>
              <Ionicons name="card-outline" size={20} color="#717171" style={[styles.inputIcon]} />
              <TextInput
                style={[styles.input]}
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                keyboardType="numeric"
                maxLength={19}
              />
            </View>
            {errors.cardNumber && <Text style={[styles.errorText]}>{errors.cardNumber}</Text>}
          </View>
          
          <View style={[styles.row]}>
            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={[styles.inputLabel]}>{translations[language].static.expiryDate}</Text>
              <View style={[styles.inputWrapper, errors.expiryDate && styles.inputError]}>
                <Ionicons name="calendar-outline" size={20} color="#717171" style={[styles.inputIcon]} />
                <TextInput
                  style={[styles.input]}
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChangeText={(text) => setExpiryDate(formatExpiryDate(text))}
                  keyboardType="numeric"
                  maxLength={5}
                />
              </View>
              {errors.expiryDate && <Text style={[styles.errorText]}>{errors.expiryDate}</Text>}
            </View>
            
            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={[styles.inputLabel]}>{translations[language].static.cvv}</Text>
              <View style={[styles.inputWrapper, errors.cvv && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={20} color="#717171" style={[styles.inputIcon]} />
                <TextInput
                  style={[styles.input]}
                  placeholder="123"
                  value={cvv}
                  onChangeText={setCvv}
                  keyboardType="numeric"
                  maxLength={4}
                  secureTextEntry
                />
              </View>
              {errors.cvv && <Text style={[styles.errorText]}>{errors.cvv}</Text>}
            </View>
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>{translations[language].static.cardholderName}</Text>
            <View style={[styles.inputWrapper, errors.cardholderName && styles.inputError]}>
              <Ionicons name="person-outline" size={20} color="#717171" style={[styles.inputIcon]} />
              <TextInput
                style={[styles.input]}
                placeholder="John Doe"
                value={cardholderName}
                onChangeText={setCardholderName}
                autoCapitalize="words"
              />
            </View>
            {errors.cardholderName && <Text style={[styles.errorText]}>{errors.cardholderName}</Text>}
          </View>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel]}>{translations[language].static.zipCode}</Text>
            <View style={[styles.inputWrapper, errors.zipCode && styles.inputError]}>
              <Ionicons name="location-outline" size={20} color="#717171" style={[styles.inputIcon]} />
              <TextInput
                style={[styles.input]}
                placeholder="12345"
                value={zipCode}
                onChangeText={setZipCode}
                keyboardType="numeric"
              />
            </View>
            {errors.zipCode && <Text style={[styles.errorText]}>{errors.zipCode}</Text>}
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={[styles.secureText]}>
            <Ionicons name="lock-closed" size={16} color="#484848" /> {translations[language].static.securePayment}
          </Text>
          <Text style={[styles.paymentNote]}>
            {translations[language].static.confirmationFeeNote}
          </Text>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>{translations[language].static.pay} ₪{confirmationFee.toFixed(0)}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#717171',
    marginBottom: 20,
  },
  paymentSummary: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 16,
    color: '#484848',
  },
  paymentValue: {
    fontSize: 16,
    color: '#484848',
    fontWeight: '500',
  },
  paymentLabelTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
  },
  paymentValueTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginTop: 8,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#FF5A5F',
  },
  errorText: {
    color: '#FF5A5F',
    fontSize: 14,
    marginTop: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secureText: {
    fontSize: 14,
    color: '#484848',
    textAlign: 'center',
    marginBottom: 10,
  },
  paymentNote: {
    fontSize: 14,
    color: '#717171',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  continueButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 