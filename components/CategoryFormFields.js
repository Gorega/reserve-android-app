import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { translations,useLanguage } from '../utils/languageContext';

const CategoryFormFields = ({ 
  mainCategoryId, 
  formData, 
  updateField 
}) => {
  const { language,isRTL } = useLanguage();
  // Determine which fields to show based on main category
  // 1 = Property, 2 = Vehicle, 3 = Service, 4 = Subscription
  
  // Property Fields
  const renderPropertyFields = () => (
    <>
      <View style={styles.rowInputs}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>{translations[language].static.bedrooms}</Text>
          <View style={styles.counterInput}>
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.bedrooms) - 1;
                if (value >= 0) updateField('bedrooms', value.toString());
              }}
            >
              <Ionicons name="remove" size={20} color="#484848" />
            </TouchableOpacity>
            
            <Text style={styles.counterValue}>{formData.bedrooms}</Text>
            
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.bedrooms) + 1;
                updateField('bedrooms', value.toString());
              }}
            >
              <Ionicons name="add" size={20} color="#484848" />
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>{translations[language].static.bathrooms}</Text>
          <View style={styles.counterInput}>
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.bathrooms) - 1;
                if (value >= 0) updateField('bathrooms', value.toString());
              }}
            >
              <Ionicons name="remove" size={20} color="#484848" />
            </TouchableOpacity>
            
            <Text style={styles.counterValue}>{formData.bathrooms}</Text>
            
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.bathrooms) + 1;
                updateField('bathrooms', value.toString());
              }}
            >
              <Ionicons name="add" size={20} color="#484848" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.maxGuests}</Text>
        <View style={styles.counterInputWithText}>
          <TouchableOpacity
            style={styles.counterButton}
            onPress={() => {
              const value = parseInt(formData.max_guests) - 1;
              if (value >= 1) updateField('max_guests', value.toString());
            }}
          >
            <Ionicons name="remove" size={20} color="#484848" />
          </TouchableOpacity>
          
          <TextInput
            style={styles.counterTextInput}
            value={formData.max_guests}
            onChangeText={(text) => {
              // Only allow numbers and ensure value is at least 1
              const numericValue = text.replace(/[^0-9]/g, '');
              const finalValue = numericValue === '' ? '1' : numericValue;
              updateField('max_guests', finalValue);
            }}
            keyboardType="numeric"
            selectTextOnFocus
          />
          
          <TouchableOpacity
            style={styles.counterButton}
            onPress={() => {
              const value = parseInt(formData.max_guests) + 1;
              updateField('max_guests', value.toString());
            }}
          >
            <Ionicons name="add" size={20} color="#484848" />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
  
  // Vehicle Fields
  const renderVehicleFields = () => (
    <>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.brand}</Text>
        <TextInput
          style={styles.input}
          value={formData.brand || ''}
          onChangeText={(text) => updateField('brand', text)}
          placeholder={translations[language].static.vehicleBrand}
          placeholderTextColor="#BBBBBB"
        />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.model}</Text>
        <TextInput
          style={styles.input}
          value={formData.model || ''}
          onChangeText={(text) => updateField('model', text)}
          placeholder={translations[language].static.vehicleModel}
          placeholderTextColor="#BBBBBB"
        />
      </View>
      
      <View style={styles.rowInputs}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
          <Text style={styles.label}>{translations[language].static.year}</Text>
          <TextInput
            style={styles.input}
            value={formData.year || ''}
            onChangeText={(text) => updateField('year', text)}
            placeholder={translations[language].static.vehicleYear}
            placeholderTextColor="#BBBBBB"
            keyboardType="numeric"
          />
        </View>
        
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>{translations[language].static.seats}</Text>
          <View style={styles.counterInput}>
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.seats || '2') - 1;
                if (value >= 1) updateField('seats', value.toString());
              }}
            >
              <Ionicons name="remove" size={20} color="#484848" />
            </TouchableOpacity>
            
            <Text style={styles.counterValue}>{formData.seats || '2'}</Text>
            
            <TouchableOpacity
              style={styles.counterButton}
              onPress={() => {
                const value = parseInt(formData.seats || '2') + 1;
                updateField('seats', value.toString());
              }}
            >
              <Ionicons name="add" size={20} color="#484848" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.transmission}</Text>
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[
              styles.segmentButton,
              formData.transmission === 'automatic' && styles.segmentButtonActive
            ]}
            onPress={() => updateField('transmission', 'automatic')}
          >
            <Text style={[
              styles.segmentButtonText,
              formData.transmission === 'automatic' && styles.segmentButtonTextActive
            ]}>{translations[language].static.automatic}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.segmentButton,
              formData.transmission === 'manual' && styles.segmentButtonActive
            ]}
            onPress={() => updateField('transmission', 'manual')}
          >
            <Text style={[
              styles.segmentButtonText,
              formData.transmission === 'manual' && styles.segmentButtonTextActive
            ]}>{translations[language].static.manual}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
  
  // Service Fields
  const renderServiceFields = () => (
    <>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.serviceDuration}</Text>
        <TextInput
          style={styles.input}
          value={formData.service_duration || ''}
          onChangeText={(text) => updateField('service_duration', text)}
          placeholderTextColor="#BBBBBB"
          keyboardType="numeric"
        />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.experience}</Text>
        <TextInput
          style={styles.input}
          value={formData.experience_years || ''}
          onChangeText={(text) => updateField('experience_years', text)}
          placeholderTextColor="#BBBBBB"
          keyboardType="numeric"
        />
      </View>
    </>
  );
  
  // Subscription Fields
  const renderSubscriptionFields = () => (
    <>
      <View style={styles.inputGroup}>
          <Text style={styles.label}>{translations[language].static.duration}</Text>
        <TextInput
          style={styles.input}
          value={formData.duration_days || ''}
          onChangeText={(text) => updateField('duration_days', text)}
          placeholder="Duration in days"
          placeholderTextColor="#BBBBBB"
          keyboardType="numeric"
        />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={styles.label}>{translations[language].static.maxVisitsPerWeek}</Text>
        <TextInput
          style={styles.input}
          value={formData.max_visits_per_week || ''}
          onChangeText={(text) => updateField('max_visits_per_week', text)}
          placeholder="Maximum visits per week"
          placeholderTextColor="#BBBBBB"
          keyboardType="numeric"
        />
      </View>
    </>
  );
  
  // Return the appropriate fields based on category
  const renderCategoryFields = () => {
    switch (mainCategoryId) {
      case 1: // Property
        return renderPropertyFields();
      case 2: // Vehicle
        return renderVehicleFields();
      case 3: // Service
        return renderServiceFields();
      case 4: // Subscription
        return renderSubscriptionFields();
      default:
        return (
          <View style={styles.inputGroup}>
            <Text style={styles.helperText}>
              {translations[language].static.pleaseSelectACategoryToSeeRelevantOptions}
            </Text>
          </View>
        );
    }
  };
  
  return (
    <View style={styles.container}>
        <Text style={styles.sectionTitle}>{translations[language].static.categorySpecificDetails}</Text>
      {renderCategoryFields()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 15,
  },
  helperText: {
    fontSize: 14,
    color: '#717171',
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#484848',
  },
  rowInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EBEBEB',
    overflow: 'hidden',
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#FF5A5F',
  },
  segmentButtonText: {
    fontSize: 14,
    color: '#484848',
  },
  segmentButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  counterInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  counterInputWithText: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  counterButton: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
  },
  counterTextInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
    paddingVertical: 12,
  },
});

export default CategoryFormFields; 