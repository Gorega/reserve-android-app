import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryFormFields from '../components/CategoryFormFields';
import CategorySelector from '../components/CategorySelector';
import LocationPicker from '../components/LocationPicker';
import { useAuth } from '../context/AuthContext';
import { getRequest, postRequest, uploadFiles } from '../utils/api';

// Verify ImagePicker is imported correctly
console.log("ImagePicker imported:", !!ImagePicker);

export default function AddListingScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState([]);
  const [hasCoordinates, setHasCoordinates] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [coverPhotoIndex, setCoverPhotoIndex] = useState(0);
  
  // Amenities, rules, and policies
  const [amenities, setAmenities] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [houseRules, setHouseRules] = useState([]);
  const [selectedRules, setSelectedRules] = useState([]);
  const [cancellationPolicies, setCancellationPolicies] = useState([]);
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    latitude: null,
    longitude: null,
    price_per_day: '',
    price_per_half_night: '',
    price_per_hour: '',
    is_hourly: false,
    property_type: 'apartment',
    bedrooms: '1',
    bathrooms: '1',
    max_guests: '2',
    main_category_id: null,
    category_id: null,
    listing_type: 'property', // Default to property
    cancellation_policy: 'moderate', // Default to moderate
    notes: '', // Additional notes field
    // Vehicle fields
    brand: '',
    model: '',
    year: '',
    transmission: 'automatic',
    seats: '5',
    // Service fields
    service_type: 'other',
    service_duration: '',
    experience_years: '',
    // Subscription fields
    subscription_type: 'gym',
    duration_days: '',
    max_visits_per_week: '',
  });

  // Update form field
  const updateField = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  // Handle category change
  const handleCategoryChange = (mainCategoryId, subCategoryId) => {
    // Map main category ID to listing type
    let listingType = 'property';
    switch (mainCategoryId) {
      case 1: listingType = 'property'; break;
      case 2: listingType = 'vehicle'; break;
      case 3: listingType = 'service'; break;
      case 4: listingType = 'subscription'; break;
    }
    
    setFormData({
      ...formData,
      main_category_id: mainCategoryId,
      category_id: subCategoryId,
      listing_type: listingType
    });
  };

  // Handle location selection
  const handleLocationSelect = (locationString, coordinates) => {
    console.log("Location selected:", coordinates);
    
    // Ensure coordinates are parsed as numbers
    const latitude = parseFloat(coordinates.latitude);
    const longitude = parseFloat(coordinates.longitude);
    
    if (!isNaN(latitude) && !isNaN(longitude)) {
      // Update only the coordinates, not the location text
      setFormData(prevState => {
        const newState = {
          ...prevState,
          latitude: latitude,
          longitude: longitude
        };
        console.log("Updated formData with coordinates:", latitude, longitude);
        console.log("New formData state:", newState);
        return newState;
      });
      
      // Set the hasCoordinates flag to true
      setHasCoordinates(true);
    } else {
      console.error("Invalid coordinates received:", coordinates);
    }
  };

  // Handle address text change
  const handleAddressChange = (address) => {
    // Update only the location text, not the coordinates
    setFormData(prevState => ({
      ...prevState,
      location: address
      // Keep existing latitude and longitude
    }));
  };

  // Check if location has coordinates
  const hasValidCoordinates = () => {
    console.log("Checking coordinates:", 
      typeof formData.latitude, formData.latitude, 
      typeof formData.longitude, formData.longitude);
    
    // If we've already determined that coordinates are valid, return true
    if (hasCoordinates) {
      return true;
    }
    
    // Check if we have explicit latitude and longitude
    if (formData.latitude !== undefined && formData.latitude !== null && 
        formData.longitude !== undefined && formData.longitude !== null) {
      const lat = parseFloat(formData.latitude);
      const lng = parseFloat(formData.longitude);
      
      if (!isNaN(lat) && !isNaN(lng) && 
          lat >= -90 && lat <= 90 && 
          lng >= -180 && lng <= 180) {
        console.log("Valid coordinates found:", lat, lng);
        setHasCoordinates(true);
        return true;
      }
    }
    
    console.log("No valid coordinates found");
    setHasCoordinates(false);
    return false;
  };

  // Pick images from gallery
  const pickImages = async () => {
    try {
      // Request permissions first
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'You need to grant access to your photos to upload images.');
        return;
      }

      console.log("Opening image picker...");
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.8,
      });

      console.log("Image picker result:", result);
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Process the images to ensure they have the correct format
        const processedImages = result.assets.map(asset => {
          console.log("Processing asset:", asset);
          
          // Get the file extension from the URI
          const uriParts = asset.uri.split('.');
          const fileExtension = uriParts[uriParts.length - 1];
          
          // Determine MIME type based on extension
          let fileType;
          switch (fileExtension.toLowerCase()) {
            case 'jpg':
            case 'jpeg':
              fileType = 'image/jpeg';
              break;
            case 'png':
              fileType = 'image/png';
              break;
            case 'gif':
              fileType = 'image/gif';
              break;
            default:
              fileType = 'image/jpeg';
          }
          
          // Create a properly formatted image object
          return {
            uri: asset.uri,
            name: `photo-${Date.now()}-${Math.round(Math.random() * 1000)}.${fileExtension}`,
            type: fileType
          };
        });
        
        console.log("Processed images:", processedImages.length);
        
        // Limit to 10 images
        const newImages = [...images, ...processedImages];
        if (newImages.length > 10) {
          Alert.alert('Too Many Images', 'You can upload a maximum of 10 images.');
          setImages(newImages.slice(0, 10));
        } else {
          setImages(newImages);
        }
      } else {
        console.log("Image picker canceled or no assets selected");
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert('Error', 'There was a problem selecting images. Please try again.');
    }
  };

  // Remove image
  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  // Validate price input
  const validatePrice = (price) => {
    // Empty values are considered valid in the validation function
    if (!price || price.trim() === '') return true;
    
    // Check if it's a valid number and greater than 0
    const numPrice = parseFloat(price);
    return !isNaN(numPrice) && numPrice > 0;
  };
  
  // Check if a price field is required and valid
  const isPriceValid = (price, isRequired = false) => {
    if (isRequired && (!price || price.trim() === '')) {
      return false;
    }
    return validatePrice(price);
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Validate form
    if (!formData.title || !formData.description || !formData.location) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    if (!formData.main_category_id || !formData.category_id) {
      Alert.alert('Missing Category', 'Please select a category for your listing.');
      return;
    }

    // Validate pricing based on listing type
    if (formData.listing_type === 'property') {
      if (!isPriceValid(formData.price_per_day, true)) {
        Alert.alert('Invalid Price', 'Please enter a valid price per night (must be greater than 0).');
        return;
      }
      
      // Optional prices should be valid if provided
      if (formData.price_per_half_night && !validatePrice(formData.price_per_half_night)) {
        Alert.alert('Invalid Price', 'Price per half night must be greater than 0.');
        return;
      }
    }
    
    // Validate optional hourly price if provided
    if (formData.price_per_hour && !validatePrice(formData.price_per_hour)) {
      Alert.alert('Invalid Price', 'Price per hour must be greater than 0.');
      return;
    }

    // Validate location coordinates
    if (!hasCoordinates) {
      // Try one more time to extract coordinates
      if (!hasValidCoordinates()) {
        Alert.alert('Missing Location', 'Please select your location from the map to set coordinates.');
        return;
      }
    }

    if (images.length === 0) {
      Alert.alert('Images Required', 'Please add at least one image.');
      return;
    }

    try {
      setLoading(true);
      
      // Convert string values to numbers
      const dataToSubmit = {
        ...formData,
        price_per_day: formData.price_per_day ? parseFloat(formData.price_per_day) : null,
        price_per_half_night: formData.price_per_half_night ? parseFloat(formData.price_per_half_night) : null,
        price_per_hour: formData.price_per_hour ? parseFloat(formData.price_per_hour) : null,
        latitude: formData.latitude,
        longitude: formData.longitude,
        amenities: selectedAmenities.map(a => a.id),
        house_rules: selectedRules.map(r => ({
          rule_id: r.id,
          allowed: r.allowed,
          description: r.description || null
        })),
      };
      
      // Add type-specific fields based on listing_type
      if (formData.listing_type === 'property') {
        dataToSubmit.bedrooms = parseInt(formData.bedrooms);
        dataToSubmit.bathrooms = parseInt(formData.bathrooms);
        dataToSubmit.max_guests = parseInt(formData.max_guests);
      } else if (formData.listing_type === 'vehicle') {
        dataToSubmit.seats = parseInt(formData.seats);
      } else if (formData.listing_type === 'service') {
        dataToSubmit.service_duration = formData.service_duration ? parseInt(formData.service_duration) : null;
        dataToSubmit.experience_years = formData.experience_years ? parseInt(formData.experience_years) : null;
      } else if (formData.listing_type === 'subscription') {
        dataToSubmit.duration_days = formData.duration_days ? parseInt(formData.duration_days) : null;
        dataToSubmit.max_visits_per_week = formData.max_visits_per_week ? parseInt(formData.max_visits_per_week) : null;
      }
      
      // First create the listing without images
      const response = await postRequest('/api/listings', dataToSubmit);
      
      if (response.status === 'success' && response.data && response.data.id) {
        const listingId = response.data.id;
        
        // Then upload images if we have them
        if (images.length > 0) {
          try {
            setUploadingImages(true);
            console.log('Uploading images:', images.length);
            
            // Make sure all images have the required properties
            const preparedImages = images.map((image, index) => {
              // If the image is already properly formatted, return it
              if (image.uri && image.type && image.name) {
                return {
                  ...image,
                  is_cover: index === coverPhotoIndex // Set cover photo flag
                };
              }
              
              // Otherwise, create a properly formatted image object
              const uri = typeof image === 'string' ? image : image.uri;
              const uriParts = uri.split('.');
              const fileExtension = uriParts[uriParts.length - 1] || 'jpg';
              
              return {
                uri: uri,
                name: `photo-${Date.now()}-${Math.round(Math.random() * 1000)}.${fileExtension}`,
                type: 'image/jpeg',
                is_cover: index === coverPhotoIndex // Set cover photo flag
              };
            });
            
            const uploadResponse = await uploadFiles(`/api/listings/${listingId}/photos`, {}, preparedImages);
            console.log('Upload response:', uploadResponse);
          } catch (uploadError) {
            console.error('Error uploading images:', uploadError);
            // Continue with success even if image upload fails
          } finally {
            setUploadingImages(false);
          }
        }
        
        Alert.alert(
          'Success',
          'Your listing has been created successfully!',
          [
            { 
              text: 'View Listings', 
              onPress: () => {
                // Ensure we have fresh data when navigating to listings
                setTimeout(() => {
                  router.push('/(host)/listings');
                }, 100);
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error creating listing:', error);
      
      // Handle validation errors
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = error.response.data.errors.map(err => `${err.field}: ${err.message}`).join('\n');
        Alert.alert('Validation Error', errorMessages);
      } else {
        Alert.alert('Error', 'Failed to create listing. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Toggle amenity selection
  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev => {
      const isSelected = prev.some(a => a.id === amenity.id);
      if (isSelected) {
        return prev.filter(a => a.id !== amenity.id);
      } else {
        return [...prev, amenity];
      }
    });
  };
  
  // Toggle rule selection
  const toggleRule = (rule, isSelected) => {
    setSelectedRules(prev => {
      if (isSelected) {
        return [...prev, { ...rule, allowed: true }];
      } else {
        return prev.filter(r => r.id !== rule.id);
      }
    });
  };
  
  // Update rule description
  const updateRuleDescription = (ruleId, description) => {
    setSelectedRules(prev => 
      prev.map(rule => 
        rule.id === ruleId ? { ...rule, description } : rule
      )
    );
  };

  // Check for coordinates whenever formData changes
  useEffect(() => {
    // This will run whenever location, latitude, or longitude changes
    hasValidCoordinates();
  }, [formData.location, formData.latitude, formData.longitude]);

  // Fetch amenities, house rules, and cancellation policies
  useEffect(() => {
    const fetchListingFeatures = async () => {
      try {
        const [amenitiesRes, rulesRes, policiesRes] = await Promise.all([
          getRequest('/api/listing-features/amenities'),
          getRequest('/api/listing-features/house-rules'),
          getRequest('/api/listing-features/cancellation-policies')
        ]);
        
        if (amenitiesRes.status === 'success') {
          setAmenities(amenitiesRes.data.amenities || []);
        }
        
        if (rulesRes.status === 'success') {
          setHouseRules(rulesRes.data || []);
        }
        
        if (policiesRes.status === 'success') {
          setCancellationPolicies(policiesRes.data || []);
        }
      } catch (error) {
        console.error('Error fetching listing features:', error);
      }
    };
    
    fetchListingFeatures();
  }, []);
  
  // Check if ImagePicker is available
  useEffect(() => {
    const checkImagePickerAvailability = async () => {
      try {
        const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
        console.log("ImagePicker permissions status:", status);
      } catch (error) {
        console.error("Error checking ImagePicker permissions:", error);
      }
    };
    
    checkImagePickerAvailability();
  }, []);

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Basic Information</Text>
            
            <CategorySelector
              selectedMainCategory={formData.main_category_id}
              selectedSubCategory={formData.category_id}
              onCategoryChange={handleCategoryChange}
            />
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => updateField('title', text)}
                placeholder="Give your listing a catchy title"
                placeholderTextColor="#BBBBBB"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => updateField('description', text)}
                placeholder="Describe your listing in detail"
                placeholderTextColor="#BBBBBB"
                multiline
                numberOfLines={4}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(text) => handleAddressChange(text)}
                placeholder="Enter your address or location description"
                placeholderTextColor="#BBBBBB"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Coordinates (Select on Map)</Text>
              <LocationPicker
                onLocationSelect={handleLocationSelect}
              />
              {!hasCoordinates ? (
                <Text style={styles.warningText}>
                  Please select your location from the map to set coordinates
                </Text>
              ) : (
                <Text style={styles.successText}>
                  Location coordinates set successfully: {typeof formData.latitude === 'number' ? formData.latitude.toFixed(6) : formData.latitude}, {typeof formData.longitude === 'number' ? formData.longitude.toFixed(6) : formData.longitude}
                </Text>
              )}
            </View>
          </View>
        );
        
      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Listing Details</Text>
            
            <CategoryFormFields
              mainCategoryId={formData.main_category_id}
              formData={formData}
              updateField={updateField}
            />
          </View>
        );
        
      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Pricing</Text>
            
            {(formData.listing_type === 'property' || !formData.listing_type) && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Price per Night</Text>
                  <View style={styles.priceInput}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                      style={styles.priceTextInput}
                      value={formData.price_per_day}
                      onChangeText={(text) => updateField('price_per_day', text)}
                      placeholder="0.00"
                      placeholderTextColor="#BBBBBB"
                      keyboardType="numeric"
                    />
                  </View>
                  {formData.price_per_day && !isPriceValid(formData.price_per_day, true) && (
                    <Text style={styles.errorText}>Price must be greater than 0</Text>
                  )}
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Price per Half Night (Optional)</Text>
                  <View style={styles.priceInput}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                      style={styles.priceTextInput}
                      value={formData.price_per_half_night}
                      onChangeText={(text) => updateField('price_per_half_night', text)}
                      placeholder="0.00"
                      placeholderTextColor="#BBBBBB"
                      keyboardType="numeric"
                    />
                  </View>
                  {formData.price_per_half_night && !validatePrice(formData.price_per_half_night) && (
                    <Text style={styles.errorText}>Price must be greater than 0</Text>
                  )}
                </View>
              </>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Price per Hour (Optional)</Text>
              <View style={styles.priceInput}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput
                  style={styles.priceTextInput}
                  value={formData.price_per_hour}
                  onChangeText={(text) => updateField('price_per_hour', text)}
                  placeholder="0.00"
                  placeholderTextColor="#BBBBBB"
                  keyboardType="numeric"
                />
              </View>
              {formData.price_per_hour && !validatePrice(formData.price_per_hour) && (
                <Text style={styles.errorText}>Price must be greater than 0</Text>
              )}
            </View>
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Amenities & Rules</Text>
            
            {formData.listing_type === 'property' && (
              <>
                <Text style={styles.sectionTitle}>Amenities</Text>
                <Text style={styles.stepDescription}>
                  Select the amenities your property offers
                </Text>
                
                <View style={styles.amenitiesContainer}>
                  {amenities.map((amenity) => (
                    <TouchableOpacity
                      key={amenity.id}
                      style={[
                        styles.amenityItem,
                        selectedAmenities.some(a => a.id === amenity.id) && styles.amenityItemSelected
                      ]}
                      onPress={() => toggleAmenity(amenity)}
                    >
                      <Text style={[
                        styles.amenityText,
                        selectedAmenities.some(a => a.id === amenity.id) && styles.amenityTextSelected
                      ]}>
                        {amenity.name}
                      </Text>
                      {selectedAmenities.some(a => a.id === amenity.id) && (
                        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" style={styles.amenityIcon} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>House Rules</Text>
                <Text style={styles.stepDescription}>
                  Set rules for your property
                </Text>
                
                <View style={styles.rulesContainer}>
                  {houseRules.map((rule) => {
                    const isSelected = selectedRules.some(r => r.id === rule.id);
                    return (
                      <View key={rule.id} style={styles.ruleItem}>
                        <View style={styles.ruleHeader}>
                          <Text style={styles.ruleText}>{rule.name}</Text>
                          <Switch
                            value={isSelected}
                            onValueChange={(value) => toggleRule(rule, value)}
                            trackColor={{ false: '#EBEBEB', true: '#FF5A5F' }}
                            thumbColor="#FFFFFF"
                          />
                        </View>
                        {isSelected && (
                          <View style={styles.ruleDescriptionContainer}>
                            <Text style={styles.ruleDescriptionLabel}>Additional details (optional):</Text>
                            <TextInput
                              style={styles.ruleDescriptionInput}
                              value={selectedRules.find(r => r.id === rule.id)?.description || ''}
                              onChangeText={(text) => updateRuleDescription(rule.id, text)}
                              placeholder="Add any specific details about this rule"
                              placeholderTextColor="#BBBBBB"
                              multiline
                            />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>Cancellation Policy</Text>
                <View style={styles.cancellationContainer}>
                  {cancellationPolicies.map((policy) => (
                    <TouchableOpacity
                      key={policy.name}
                      style={[
                        styles.policyItem,
                        formData.cancellation_policy === policy.name && styles.policyItemSelected
                      ]}
                      onPress={() => updateField('cancellation_policy', policy.name)}
                    >
                      <View style={styles.policyHeader}>
                        <Text style={[
                          styles.policyName,
                          formData.cancellation_policy === policy.name && styles.policyNameSelected
                        ]}>
                          {policy.name.charAt(0).toUpperCase() + policy.name.slice(1)}
                        </Text>
                        {formData.cancellation_policy === policy.name && (
                          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={styles.policyDescription}>{policy.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>Additional Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder="Add any additional information guests should know"
                  placeholderTextColor="#BBBBBB"
                  multiline
                  numberOfLines={4}
                />
              </>
            )}
            
            {formData.listing_type !== 'property' && (
              <View style={styles.nonPropertyMessage}>
                <Ionicons name="information-circle-outline" size={24} color="#717171" />
                <Text style={styles.nonPropertyText}>
                  Amenities and house rules are only applicable for property listings.
                </Text>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>Cancellation Policy</Text>
                <View style={styles.cancellationContainer}>
                  {cancellationPolicies.map((policy) => (
                    <TouchableOpacity
                      key={policy.name}
                      style={[
                        styles.policyItem,
                        formData.cancellation_policy === policy.name && styles.policyItemSelected
                      ]}
                      onPress={() => updateField('cancellation_policy', policy.name)}
                    >
                      <View style={styles.policyHeader}>
                        <Text style={[
                          styles.policyName,
                          formData.cancellation_policy === policy.name && styles.policyNameSelected
                        ]}>
                          {policy.name.charAt(0).toUpperCase() + policy.name.slice(1)}
                        </Text>
                        {formData.cancellation_policy === policy.name && (
                          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={styles.policyDescription}>{policy.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>Additional Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder="Add any additional information guests should know"
                  placeholderTextColor="#BBBBBB"
                  multiline
                  numberOfLines={4}
                />
              </View>
            )}
          </View>
        );
        
      case 5:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Photos</Text>
            <Text style={styles.stepDescription}>
              Add up to 10 photos to showcase your listing. Select which photo should be used as the cover image.
            </Text>
            
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickImages}
            >
              <Ionicons name="camera" size={24} color="#FFFFFF" />
              <Text style={styles.uploadButtonText}>Add Photos</Text>
            </TouchableOpacity>
            
            {images.length > 0 && (
              <View style={styles.imageGrid}>
                {images.map((image, index) => (
                  <View key={index} style={styles.imageContainer}>
                    <Image 
                      source={{ uri: typeof image === 'string' ? image : image.uri }} 
                      style={styles.image}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={[
                        styles.coverBadge,
                        index === coverPhotoIndex ? styles.coverBadgeSelected : styles.coverBadgeUnselected
                      ]}
                      onPress={() => setCoverPhotoIndex(index)}
                    >
                      <Text style={[
                        styles.coverBadgeText,
                        index === coverPhotoIndex ? styles.coverBadgeTextSelected : styles.coverBadgeTextUnselected
                      ]}>
                        {index === coverPhotoIndex ? 'Cover' : 'Set as cover'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="#FF5A5F" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            
            {uploadingImages && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="small" color="#FF5A5F" />
                <Text style={styles.uploadingText}>Uploading images...</Text>
              </View>
            )}
          </View>
        );
        
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (currentStep > 1) {
              setCurrentStep(currentStep - 1);
            } else {
              router.back();
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color="#484848" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Listing</Text>
        <View style={{ width: 24 }} />
      </View>
      
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        {[1, 2, 3, 4, 5].map(step => (
          <View 
            key={step} 
            style={[
              styles.progressStep,
              step <= currentStep ? styles.progressStepActive : {}
            ]}
          />
        ))}
      </View>
      
      {/* Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStepContent()}
        </ScrollView>
        
        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {currentStep < 5 ? (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={() => setCurrentStep(currentStep + 1)}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitButtonText}>Create Listing</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  progressStep: {
    flex: 1,
    height: 4,
    backgroundColor: '#EBEBEB',
    marginHorizontal: 2,
    borderRadius: 2,
  },
  progressStepActive: {
    backgroundColor: '#FF5A5F',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  stepContainer: {
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 20,
  },
  stepDescription: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 20,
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
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  warningText: {
    fontSize: 12,
    color: '#FF9500',
    marginTop: 5,
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: 12,
    color: '#FF5A5F',
    marginTop: 5,
    fontStyle: 'italic',
  },
  successText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 5,
    fontStyle: 'italic',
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
  priceInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 15,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: '500',
    color: '#484848',
    marginRight: 5,
  },
  priceTextInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#484848',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 12,
    marginBottom: 20,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  imageContainer: {
    width: '33.33%',
    padding: 5,
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
  },
  coverBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  coverBadgeText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  bottomNav: {
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 15,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginRight: 8,
  },
  submitButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 10,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  amenityItemSelected: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  amenityText: {
    fontSize: 14,
    color: '#484848',
    marginRight: 8,
  },
  amenityTextSelected: {
    color: '#FFFFFF',
  },
  amenityIcon: {
    marginLeft: 8,
  },
  rulesContainer: {
    marginBottom: 20,
  },
  ruleItem: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  ruleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ruleText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
  },
  ruleDescriptionContainer: {
    marginTop: 8,
  },
  ruleDescriptionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#484848',
    marginBottom: 5,
  },
  ruleDescriptionInput: {
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#484848',
    minHeight: 50,
  },
  cancellationContainer: {
    marginBottom: 20,
  },
  policyItem: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  policyItemSelected: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  policyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  policyName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
  },
  policyNameSelected: {
    color: '#FFFFFF',
  },
  policyDescription: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  uploadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#FF5A5F',
  },
  coverBadgeSelected: {
    backgroundColor: '#FF5A5F',
  },
  coverBadgeUnselected: {
    backgroundColor: '#EBEBEB',
  },
  coverBadgeTextSelected: {
    color: '#FFFFFF',
  },
  coverBadgeTextUnselected: {
    color: '#484848',
  },
  nonPropertyMessage: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    padding: 15,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  nonPropertyText: {
    fontSize: 14,
    color: '#717171',
    marginTop: 10,
    textAlign: 'center',
  },
}); 