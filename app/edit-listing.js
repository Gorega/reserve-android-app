import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { useAuth } from '../utils/AuthContext';
import { getRequest, putRequest, uploadFiles } from '../utils/api';
import { translations, useLanguage, getAmenitiesByLanguage, getHouseRulesByLanguage, getCancellationPoliciesByLanguage } from '../utils/languageContext';

export default function EditListingScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { language,isRTL } = useLanguage();   
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [images, setImages] = useState([]);
  const [hasCoordinates, setHasCoordinates] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [imagesChanged, setImagesChanged] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [coverPhotoIndex, setCoverPhotoIndex] = useState(0);
  const [deletedPhotoIds, setDeletedPhotoIds] = useState([]);
  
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
    pricing_options: [],
    special_pricing: [], // Array to store special pricing for specific dates
    unit_type: 'hour',
    property_type: 'apartment',
    bedrooms: '1',
    bathrooms: '1',
    max_guests: '2',
    main_category_id: null,
    category_id: null,
    listing_type: 'property',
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
  
  // Special pricing state
  const [showSpecialPricing, setShowSpecialPricing] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [specialPrice, setSpecialPrice] = useState('');
  const [selectedPricingOption, setSelectedPricingOption] = useState(null);
  const [specialPricingReason, setSpecialPricingReason] = useState('');
  
  // Recurring pricing state
  const [isRecurring, setIsRecurring] = useState(false);
  const [selectedDayOfWeek, setSelectedDayOfWeek] = useState('');
  const [recurringStartDate, setRecurringStartDate] = useState('');
  const [recurringEndDate, setRecurringEndDate] = useState('');

  // Fetch listing data
  useEffect(() => {
    const fetchListingData = async () => {
      try {
        setLoading(true);
        
        // Use translation helper functions to get localized data
        const localizedAmenities = getAmenitiesByLanguage(language);
        const localizedRules = getHouseRulesByLanguage(language);
        const localizedPolicies = getCancellationPoliciesByLanguage(language);
        
        setAmenities(localizedAmenities);
        setHouseRules(localizedRules);
        setCancellationPolicies(localizedPolicies);
        
        // Fetch listing data
        const listingResponse = await getRequest(`/api/listings/${id}`);
        
        if (listingResponse.status === 'success') {
          const listing = listingResponse.data;
          
          // Determine main category and listing type
          const mainCategoryId = listing.parent_category_id || listing.category_id;
          let listingType = 'property';
          
          // Map main category ID to listing type
          switch (mainCategoryId) {
            case 1: listingType = 'property'; break;
            case 2: listingType = 'vehicle'; break;
            case 3: listingType = 'service'; break;
            case 4: listingType = 'subscription'; break;
          }
          
          // Format location with coordinates if available
          let locationString = listing.location || '';
          if (listing.latitude && listing.longitude) {
            locationString = `${listing.location}|${listing.latitude},${listing.longitude}`;
            setHasCoordinates(true);
          }
          
          // Extract pricing options from listing data
          let pricingOptions = [];
          
          // First check for pricing_options from the API
          if (listing.pricing_options && Array.isArray(listing.pricing_options) && listing.pricing_options.length > 0) {
            // Use the pricing_options directly from the API
            pricingOptions = listing.pricing_options.map(option => ({
              id: option.id ? `price-${option.id}-${Date.now()}` : `price-${option.unit_type}-${Date.now()}`,
              price: option.price.toString(),
              unit_type: option.unit_type,
              duration: option.duration || 1,
              is_default: option.is_default
            }));
          } else {
            // Fallback to legacy pricing fields
            if (listing.price_per_hour) {
              pricingOptions.push({
                id: `price-hour-${Date.now()}`,
                price: listing.price_per_hour.toString(),
                unit_type: 'hour',
                duration: 1,
                is_default: listing.unit_type === 'hour'
              });
            }
            
            if (listing.price_per_day) {
              pricingOptions.push({
                id: `price-day-${Date.now()}`,
                price: listing.price_per_day.toString(),
                unit_type: 'day',
                duration: 1,
                is_default: listing.unit_type === 'day'
              });
            }
            
            if (listing.price_per_half_night) {
              pricingOptions.push({
                id: `price-half-${Date.now()}`,
                price: listing.price_per_half_night.toString(),
                unit_type: 'night',
                duration: 1,
                is_default: listing.unit_type === 'night'
              });
            }
            
            // If no pricing options found, create a default one
            if (pricingOptions.length === 0) {
              pricingOptions.push({
                id: `price-default-${Date.now()}`,
                price: '',
                unit_type: listing.unit_type || 'hour',
                duration: 1,
                is_default: true
              });
            }
          }
          
          // Set form data
          setFormData({
            title: listing.title || '',
            description: listing.description || '',
            location: locationString,
            latitude: listing.latitude || null,
            longitude: listing.longitude || null,
            pricing_options: pricingOptions,
            special_pricing: listing.special_pricing || [],
            unit_type: listing.unit_type || 'hour',
            property_type: listing.property_type || 'apartment',
            bedrooms: listing.bedrooms?.toString() || '1',
            bathrooms: listing.bathrooms?.toString() || '1',
            max_guests: listing.max_guests?.toString() || '2',
            main_category_id: mainCategoryId,
            category_id: listing.category_id,
            listing_type: listingType,
            cancellation_policy: listing.cancellation_policy || 'moderate',
            notes: listing.notes || '',
            // Vehicle fields
            brand: listing.car_details?.brand || '',
            model: listing.car_details?.model || '',
            year: listing.car_details?.year?.toString() || '',
            transmission: listing.car_details?.transmission || 'automatic',
            seats: listing.car_details?.seats?.toString() || '5',
            // Service fields
            service_type: listing.service_details?.service_type || 'other',
            service_duration: listing.service_details?.service_duration?.toString() || '',
            experience_years: listing.service_details?.experience_years?.toString() || '',
            // Subscription fields
            subscription_type: listing.subscription_details?.subscription_type || 'gym',
            duration_days: listing.subscription_details?.duration_days?.toString() || '',
            max_visits_per_week: listing.subscription_details?.max_visits_per_week?.toString() || '',
          });
          
          // Set existing images
          if (listing.photos && listing.photos.length > 0) {
            const existingPhotosList = listing.photos.map(photo => ({
              id: photo.id,
              uri: photo.image_url,
              is_cover: photo.is_cover
            }));
            setExistingImages(existingPhotosList);
            setImages(existingPhotosList);
            
            // Find cover photo index
            const coverIndex = existingPhotosList.findIndex(photo => photo.is_cover);
            if (coverIndex !== -1) {
              setCoverPhotoIndex(coverIndex);
            }
          }
          
          // Set selected amenities if any
          if (listing.amenities && listing.amenities.length > 0) {
            setSelectedAmenities(listing.amenities);
          }
          
          // Set selected house rules if any
          if (listing.house_rules && listing.house_rules.length > 0) {
            setSelectedRules(listing.house_rules);
          }
        } else {
          Alert.alert(translations[language].static.error, translations[language].static.failedToLoadListingData);
          router.back();
        }
      } catch (error) {
        console.error('Error fetching listing data:', error);
            Alert.alert(translations[language].static.error, translations[language].static.failedToLoadListingData);
        router.back();
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchListingData();
    }
  }, [id]);
  
  // Update translations when language changes
  useEffect(() => {
    // Use translation helper functions to get localized data
    const localizedAmenities = getAmenitiesByLanguage(language);
    const localizedRules = getHouseRulesByLanguage(language);
    const localizedPolicies = getCancellationPoliciesByLanguage(language);
    
    setAmenities(localizedAmenities);
    setHouseRules(localizedRules);
    setCancellationPolicies(localizedPolicies);
    
    // Update selected items with new translations while preserving selection state
    if (selectedAmenities.length > 0) {
      const updatedSelectedAmenities = selectedAmenities.map(selected => {
        const updatedAmenity = localizedAmenities.find(a => a.id === selected.id);
        return updatedAmenity || selected;
      });
      setSelectedAmenities(updatedSelectedAmenities);
    }
    
    if (selectedRules.length > 0) {
      const updatedSelectedRules = selectedRules.map(selected => {
        const updatedRule = localizedRules.find(r => r.id === selected.id);
        return updatedRule ? { ...updatedRule, description: selected.description, allowed: selected.allowed } : selected;
      });
      setSelectedRules(updatedSelectedRules);
    }
  }, [language]);
  
  // Check if ImagePicker is available
  useEffect(() => {
    const checkImagePickerAvailability = async () => {
      try {
        const { status } = await ImagePicker.getMediaLibraryPermissionsAsync();
      } catch (error) {
        console.error("Error checking ImagePicker permissions in edit-listing:", error);
      }
    };
    
    checkImagePickerAvailability();
  }, []);

  // Update form field
  const updateField = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };
  
  // Add special pricing
  const addSpecialPricing = () => {
    if (isRecurring) {
      // Validate recurring pricing fields
      if (!selectedDayOfWeek || !specialPrice || !selectedPricingOption) {
        Alert.alert(
          translations[language].static.error || 'Error',
          translations[language].static.fillAllFields || 'Please fill all required fields for recurring pricing'
        );
        return;
      }

      // Validate date formats if provided
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (recurringStartDate && !dateRegex.test(recurringStartDate)) {
        Alert.alert(
          translations[language].static.error || 'Error',
          translations[language].static.invalidDateFormat || 'Please enter a valid start date (YYYY-MM-DD)'
        );
        return;
      }
      if (recurringEndDate && !dateRegex.test(recurringEndDate)) {
        Alert.alert(
          translations[language].static.error || 'Error',
          translations[language].static.invalidDateFormat || 'Please enter a valid end date (YYYY-MM-DD)'
        );
        return;
      }

      // Check if recurring pricing for this day and pricing option already exists
      const existingIndex = formData.special_pricing.findIndex(
        item => item.is_recurring && item.day_of_week === selectedDayOfWeek && item.pricing_option === selectedPricingOption
      );

      const newRecurringPricing = {
        is_recurring: true,
        day_of_week: selectedDayOfWeek,
        pricing_option: selectedPricingOption,
        price: parseFloat(specialPrice),
        reason: specialPricingReason,
        start_date: recurringStartDate || null,
        end_date: recurringEndDate || null
      };

      if (existingIndex >= 0) {
        // Update existing entry
        const updatedSpecialPricing = [...formData.special_pricing];
        updatedSpecialPricing[existingIndex] = newRecurringPricing;
        setFormData({
          ...formData,
          special_pricing: updatedSpecialPricing
        });
      } else {
        // Add new entry
        setFormData({
          ...formData,
          special_pricing: [...formData.special_pricing, newRecurringPricing]
        });
      }

      // Reset recurring form
      setSelectedDayOfWeek('');
      setRecurringStartDate('');
      setRecurringEndDate('');
    } else {
      // Handle specific date pricing
      if (!selectedDate || !specialPrice || !selectedPricingOption) {
        Alert.alert(
          translations[language].static.error || 'Error',
          translations[language].static.fillAllFields || 'Please fill all required fields'
        );
        return;
      }
      
      // Validate date format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(selectedDate)) {
        Alert.alert(
          translations[language].static.error || 'Error',
          translations[language].static.invalidDateFormat || 'Please use YYYY-MM-DD format'
        );
        return;
      }
      
      // Check if date already exists
      const existingIndex = formData.special_pricing.findIndex(
        item => !item.is_recurring && item.date === selectedDate && item.pricing_option === selectedPricingOption
      );
      
      const newSpecialPricing = {
        is_recurring: false,
        date: selectedDate,
        pricing_option: selectedPricingOption,
        price: parseFloat(specialPrice),
        reason: specialPricingReason
      };
      
      if (existingIndex >= 0) {
        // Update existing special pricing
        const updatedSpecialPricing = [...formData.special_pricing];
        updatedSpecialPricing[existingIndex] = newSpecialPricing;
        setFormData({
          ...formData,
          special_pricing: updatedSpecialPricing
        });
      } else {
        // Add new special pricing
        setFormData({
          ...formData,
          special_pricing: [...formData.special_pricing, newSpecialPricing]
        });
      }
      
      // Reset specific date form
      setSelectedDate('');
    }
    
    // Reset common form fields
    setSpecialPrice('');
    setSelectedPricingOption(null);
    setSpecialPricingReason('');
  };
  
  // Remove special pricing
  const removeSpecialPricing = (index) => {
    const updatedSpecialPricing = formData.special_pricing.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      special_pricing: updatedSpecialPricing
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
        setHasCoordinates(true);
        return true;
      }
    }
    
    setHasCoordinates(false);
    return false;
  };

  // Pick images from gallery
  const pickImages = async () => {
    try {
      // Request permissions first
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert(translations[language].static.permissionRequired, translations[language].static.permissionToAccessPhotosToUploadImages);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Process the images to ensure they have the correct format
        const processedImages = result.assets.map(asset => {
          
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
                
        // Add the new images to the newImages array
        setNewImages([...newImages, ...processedImages]);
        
        // Add to the main images array for display
        const allImages = [...images, ...processedImages];
        
        // Limit to 10 images
        if (allImages.length > 10) {
          Alert.alert(translations[language].static.tooManyImages, translations[language].static.youCanUploadAMaximumOf10Images);
          setImages(allImages.slice(0, 10));
        } else {
          setImages(allImages);
        }
        
        setImagesChanged(true);
      } else {
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert(translations[language].static.error, translations[language].static.thereWasAProblemSelectingImagesPleaseTryAgain);
    }
  };

  // Remove image
  const removeImage = (index) => {
    const imageToRemove = images[index];
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
    
    // If it's an existing image, we need to track that it was removed
    if (imageToRemove.id) {
      // Add the photo ID to deletedPhotoIds
      setDeletedPhotoIds(prev => [...prev, imageToRemove.id]);
      // Filter out the removed image from existingImages
      setExistingImages(existingImages.filter(img => img.id !== imageToRemove.id));
    } else {
      // If it's a new image, remove it from newImages
      setNewImages(newImages.filter(img => img.uri !== imageToRemove.uri));
    }
    
    // Adjust cover photo index if needed
    if (index <= coverPhotoIndex) {
      const newCoverIndex = Math.max(0, coverPhotoIndex - 1);
      setCoverPhotoIndex(newCoverIndex);
    }
    
    setImagesChanged(true);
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
  
  // Check if at least one valid pricing option is provided
  const hasValidPricingOptions = () => {
    if (!formData.pricing_options || formData.pricing_options.length === 0) {
      return false;
    }
    
    return formData.pricing_options.some(option => 
      option.price && 
      validatePrice(option.price) && 
      option.unit_type && 
      option.duration && 
      parseInt(option.duration) > 0
    );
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

  // Handle form submission
  const handleSubmit = async () => {
    // Validate form
    if (!formData.title || !formData.description || !formData.location) {
      Alert.alert(translations[language].static.missingInformation, translations[language].static.pleaseFillInAllRequiredFields);
      return;
    }

    if (!formData.main_category_id || !formData.category_id) {
      Alert.alert(translations[language].static.missingCategory, translations[language].static.pleaseSelectACategoryForYourListing);
      return;
    }

    // Validate that at least one valid pricing option is provided
    if (!hasValidPricingOptions()) {
      Alert.alert(translations[language].static.invalidPricing, translations[language].static.pleaseProvideAtLeastOneValidPricingOptionWithPriceUnitTypeAndTimeRange);
      return;
    }
    
    // Validate each pricing option
    for (const option of formData.pricing_options) {
      if (option.price && !validatePrice(option.price)) {
        Alert.alert(translations[language].static.invalidPrice, translations[language].static.priceMustBeGreaterThan0ForOption);
        return;
      }
      
      if (!option.duration || parseInt(option.duration) <= 0) {
        Alert.alert(translations[language].static.invalidDuration, translations[language].static.durationMustBeGreaterThan0ForOption);
        return;
      }
    }

    // Validate location coordinates
    if (!hasCoordinates) {
      // Try one more time to extract coordinates
      if (!hasValidCoordinates()) {
        Alert.alert(translations[language].static.missingLocation, translations[language].static.pleaseSelectYourLocationFromTheMapToSetCoordinates);
        return;
      }
    }

    if (images.length === 0) {
      Alert.alert(translations[language].static.imagesRequired, translations[language].static.pleaseAddAtLeastOneImage);
      return;
    }

    try {
      setSubmitting(true);
      
      // Process pricing options for submission
      // Find the main pricing options for backward compatibility
      const hourPrice = formData.pricing_options.find(p => p.unit_type === 'hour');
      const dayPrice = formData.pricing_options.find(p => p.unit_type === 'day');
      const nightPrice = formData.pricing_options.find(p => p.unit_type === 'night');
      
      // Ensure at least one option is marked as default
      const processedPricingOptions = formData.pricing_options.map((option, index) => {
        // If no option is marked as default, mark the first one
        const isDefault = option.is_default || (index === 0 && !formData.pricing_options.some(p => p.is_default));
        
        return {
          ...option,
          price: parseFloat(option.price),
          duration: parseInt(option.duration) || 1,
          minimum_units: parseInt(option.minimum_units) || 1,
          is_default: isDefault
        };
      });
      
      // Convert string values to numbers
      const dataToSubmit = {
        ...formData,
        // For backward compatibility with existing API
        price_per_day: dayPrice ? parseFloat(dayPrice.price) : null,
        price_per_half_night: nightPrice ? parseFloat(nightPrice.price) : null,
        price_per_hour: hourPrice ? parseFloat(hourPrice.price) : null,
        unit_type: formData.pricing_options.length > 0 ? formData.pricing_options[0].unit_type : 'hour',
        // Make sure cancellation policy is one of the allowed values
        cancellation_policy: ['flexible', 'moderate', 'strict', 'non_refundable'].includes(formData.cancellation_policy) ? formData.cancellation_policy : 'moderate',
        // Include all pricing options in a JSON field
        pricing_options: processedPricingOptions,
        // Include special pricing
        special_pricing: formData.special_pricing,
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
        dataToSubmit.property_details = {
          bedrooms: parseInt(formData.bedrooms) || 0,
          bathrooms: parseFloat(formData.bathrooms) || 0,
          max_guests: parseInt(formData.max_guests) || 1,
          property_type: formData.property_type || 'apartment',
          room_type: formData.room_type || '',  // Empty string instead of null
          min_nights: formData.min_nights ? parseInt(formData.min_nights) : 1,
          max_nights: formData.max_nights ? parseInt(formData.max_nights) : 1  // Default to 1 instead of null
        };
      } else if (formData.listing_type === 'vehicle') {
        dataToSubmit.car_details = {
          brand: formData.brand || '',
          model: formData.model || '',
          year: formData.year ? parseInt(formData.year) : null,
          transmission: formData.transmission || 'automatic',
          seats: formData.seats ? parseInt(formData.seats) : null,
          fuel_type: formData.fuel_type || '',
          mileage: formData.mileage ? parseInt(formData.mileage) : 0
        };
      } else if (formData.listing_type === 'service') {
        dataToSubmit.service_details = {
          service_type: formData.service_type || 'other',
          service_duration: formData.service_duration ? parseInt(formData.service_duration) : null,
          preparation_time: formData.preparation_time ? parseInt(formData.preparation_time) : 0,
          cleanup_time: formData.cleanup_time ? parseInt(formData.cleanup_time) : 0,
          brings_equipment: Boolean(formData.brings_equipment),
          remote_service: Boolean(formData.remote_service),
          experience_years: formData.experience_years ? parseInt(formData.experience_years) : 0,
          appointment_required: formData.appointment_required !== false
        };
      } else if (formData.listing_type === 'subscription') {
        dataToSubmit.subscription_details = {
          subscription_type: formData.subscription_type || 'other',
          duration_days: formData.duration_days ? parseInt(formData.duration_days) : 30,
          recurring: Boolean(formData.recurring),
          includes_trainer: Boolean(formData.includes_trainer),
          includes_classes: Boolean(formData.includes_classes),
          max_visits_per_week: formData.max_visits_per_week ? parseInt(formData.max_visits_per_week) : null
        };
      } else if (formData.listing_type === 'venue') {
        dataToSubmit.venue_details = {
          venue_type: formData.venue_type || 'other',
          max_capacity: formData.max_capacity ? parseInt(formData.max_capacity) : null,
          indoor_space_sqm: formData.indoor_space_sqm ? parseFloat(formData.indoor_space_sqm) : null,
          outdoor_space_sqm: formData.outdoor_space_sqm ? parseFloat(formData.outdoor_space_sqm) : null,
          has_catering: Boolean(formData.has_catering),
          has_parking: Boolean(formData.has_parking),
          has_sound_system: Boolean(formData.has_sound_system),
          has_stage: Boolean(formData.has_stage)
        };
      }
      
      // Add existing photo IDs to preserve them and mark photos for deletion
      if (existingImages.length > 0) {
        dataToSubmit.existing_photos = existingImages.map((img, index) => ({
          id: img.id,
          is_cover: index === coverPhotoIndex
        }));
      }
      
      // Always include photos_to_delete array, even if empty
      dataToSubmit.photos_to_delete = deletedPhotoIds;
      
      try {
        // First, update the listing data with a timeout
        const updateResponse = await Promise.race([
          putRequest(`/api/listings/${id}`, dataToSubmit),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Request timed out')), 30000)
          )
        ]);
        
        // If there are new images, upload them separately
        if (newImages.length > 0) {
          try {
            setUploadingImages(true);
            
            // Make sure all images have the required properties
            const preparedImages = newImages.map((image, index) => {
              // Calculate the absolute index for determining cover status
              const absoluteIndex = existingImages.length + index;
              const isCover = absoluteIndex === coverPhotoIndex;
              
              // If the image is already properly formatted, return it
              if (image.uri && image.type && image.name) {
                return {
                  ...image,
                  is_cover: isCover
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
                is_cover: isCover
              };
            });
            
            const uploadResponse = await uploadFiles(`/api/listings/${id}/photos`, {}, preparedImages);
        } catch (uploadError) {
          console.error('Error uploading images:', uploadError);
          // Continue with success even if image upload fails
        } finally {
          setUploadingImages(false);
        }
      }
      
      Alert.alert(
          translations[language].static.success,
        translations[language].static.yourListingHasBeenUpdatedSuccessfully,
        [
          { 
            text: translations[language].static.viewListings, 
            onPress: () => {
              // Ensure we have fresh data when navigating to listings
              setTimeout(() => {
                router.push('/(host)/listings');
              }, 100);
            }
          }
        ]
      );
      } catch (timeoutError) {
        console.error('Request timed out:', timeoutError);
        Alert.alert(
          translations[language].static.error,
          translations[language].static.requestTimedOutPleaseTryAgain || 'Request timed out. Please try again.'
        );
      }
    } catch (error) {
      console.error('Error updating listing:', error);
      
      // Handle validation errors
      if (error.response && error.response.data && error.response.data.errors) {
        const errorMessages = error.response.data.errors.map(err => `${err.field}: ${err.message}`).join('\n');
        Alert.alert(translations[language].static.validationError, errorMessages);
      } else if (error.message === 'Network Error' || error.message.includes('timeout')) {
        Alert.alert(
          translations[language].static.networkError || 'Network Error',
          translations[language].static.connectionTimedOutPleaseTryAgain || 'Connection timed out. Please try again.'
        );
      } else {
        Alert.alert(translations[language].static.error, translations[language].static.failedToUpdateListingPleaseTryAgain);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Check for coordinates whenever formData changes
  useEffect(() => {
    // This will run whenever location, latitude, or longitude changes
    hasValidCoordinates();
  }, [formData.location, formData.latitude, formData.longitude]);

  // Render step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>{translations[language].static.basicInformation}</Text>
            
            <CategorySelector
              selectedMainCategory={formData.main_category_id}
              selectedSubCategory={formData.category_id}
              onCategoryChange={handleCategoryChange}
            />
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{translations[language].static.title}</Text>
              <TextInput
                style={styles.input}
                value={formData.title}
                onChangeText={(text) => updateField('title', text)}
                placeholder={translations[language].static.giveYourListingACatchyTitle}
                placeholderTextColor="#BBBBBB"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{translations[language].static.description}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => updateField('description', text)}
                placeholder={translations[language].static.describeYourListingInDetail}
                placeholderTextColor="#BBBBBB"
                multiline
                numberOfLines={4}
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{translations[language].static.location}</Text>
              <TextInput
                style={styles.input}
                value={formData.location}
                onChangeText={(text) => handleAddressChange(text)}
                placeholder={translations[language].static.enterYourAddressOrLocationDescription}
                placeholderTextColor="#BBBBBB"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{translations[language].static.coordinates} ({translations[language].static.selectOnMap})</Text>
              <LocationPicker
                onLocationSelect={handleLocationSelect}
              />
              {!hasCoordinates ? (
                <Text style={styles.warningText}>
                  {translations[language].static.pleaseSelectYourLocationFromTheMapToSetCoordinates}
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
            <Text style={styles.stepTitle}>{translations[language].static.listingDetails}</Text>
            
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
            <Text style={styles.stepTitle}>{translations[language].static.pricing}</Text>
            
            <Text style={styles.stepDescription}>
              {translations[language].static.defineYourPricingOptionsYouCanAddMultiplePricingOptionsForDifferentDurations}
            </Text>
            
            {formData.pricing_options.map((option, index) => (
              <View key={option.id} style={styles.pricingOptionContainer}>
                <View style={styles.pricingOptionHeader}>
                      <Text style={styles.pricingOptionTitle}>{translations[language].static.pricingOption} {index + 1}</Text>
                  {formData.pricing_options.length > 1 && (
                    <TouchableOpacity 
                      style={styles.removePricingButton}
                      onPress={() => {
                        const updatedOptions = formData.pricing_options.filter((_, i) => i !== index);
                        setFormData({
                          ...formData,
                          pricing_options: updatedOptions
                        });
                      }}
                    >
                      <Ionicons name="trash-outline" size={20} color="#FF5A5F" />
                    </TouchableOpacity>
                  )}
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{translations[language].static.price}</Text>
                  <View style={styles.priceInput}>
                    <Text style={styles.currencySymbol}>$</Text>
                    <TextInput
                      style={styles.priceTextInput}
                      value={option.price}
                      onChangeText={(text) => {
                        const updatedOptions = [...formData.pricing_options];
                        updatedOptions[index] = {
                          ...updatedOptions[index],
                          price: text
                        };
                        setFormData({
                          ...formData,
                          pricing_options: updatedOptions
                        });
                      }}
                      placeholder={translations[language].static.price}
                      placeholderTextColor="#BBBBBB"
                      keyboardType="numeric"
                    />
                  </View>
                  {option.price && !validatePrice(option.price) && (
                    <Text style={styles.errorText}>{translations[language].static.priceMustBeGreaterThan0}</Text>
                  )}
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>{translations[language].static.unitType}</Text>
                  <View style={styles.segmentedControl}>
                    {['hour', 'day', 'night'].map((unit) => (
                      <TouchableOpacity
                        key={unit}
                        style={[
                          styles.segmentButton,
                          option.unit_type === unit && styles.segmentButtonActive
                        ]}
                        onPress={() => {
                          const updatedOptions = [...formData.pricing_options];
                          updatedOptions[index] = {
                            ...updatedOptions[index],
                            unit_type: unit,
                            // Set default duration based on unit type
                            duration: unit === 'hour' ? 1 : unit === 'day' ? 1 : unit === 'night' ? 1 : 1
                          };
                          setFormData({
                            ...formData,
                            pricing_options: updatedOptions
                          });
                        }}
                      >
                        <Text
                          style={[
                            styles.segmentButtonText,
                            option.unit_type === unit && styles.segmentButtonTextActive
                          ]}
                        >
                          {translations[language].static[unit]}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                
                <View style={styles.durationContainer}>
                  <Text style={styles.label}>
                    {option.unit_type === 'hour' ? translations[language].static.hours : 
                     option.unit_type === 'day' ? translations[language].static.days : 
                     option.unit_type === 'night' ? translations[language].static.nights : translations[language].static.duration}
                  </Text>
                  <View style={styles.counterInput}>
                    <TouchableOpacity 
                      style={styles.counterButton}
                      onPress={() => {
                        if (option.duration > 1) {
                          const updatedOptions = [...formData.pricing_options];
                          updatedOptions[index] = {
                            ...updatedOptions[index],
                            duration: option.duration - 1
                          };
                          setFormData({
                            ...formData,
                            pricing_options: updatedOptions
                          });
                        }
                      }}
                    >
                      <Ionicons name="remove" size={20} color="#484848" />
                    </TouchableOpacity>
                    <Text style={styles.counterValue}>{option.duration}</Text>
                    <TouchableOpacity 
                      style={styles.counterButton}
                      onPress={() => {
                        const updatedOptions = [...formData.pricing_options];
                        updatedOptions[index] = {
                          ...updatedOptions[index],
                          duration: option.duration + 1
                        };
                        setFormData({
                          ...formData,
                          pricing_options: updatedOptions
                        });
                      }}
                    >
                      <Ionicons name="add" size={20} color="#484848" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.durationHelperText}>
                    {option.unit_type === 'hour' ? translations[language].static.oneHourEquals60Minutes : 
                     option.unit_type === 'day' ? translations[language].static.oneDayEquals24Hours : 
                     option.unit_type === 'night' ? translations[language].static.oneNightEquals12Hours : ''}
                  </Text>
                </View>
                
                <View style={styles.divider} />
              </View>
            ))}
            
            <TouchableOpacity 
              style={styles.addPricingButton}
              onPress={() => {
                setFormData({
                  ...formData,
                  pricing_options: [
                    ...formData.pricing_options,
                    {
                      id: `price-${Date.now()}`,
                      price: '',
                      unit_type: 'hour',
                      duration: 1
                    }
                  ]
                });
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.addPricingButtonText}>{translations[language].static.addAnotherPricingOption}</Text>
            </TouchableOpacity>
            
            {/* Special Pricing Section */}
            <View style={styles.specialPricingSection}>
              <View style={styles.specialPricingHeader}>
                <Text style={styles.specialPricingTitle}>{translations[language].static.specialPricing || 'Special Pricing'}</Text>
                <TouchableOpacity 
                  style={styles.toggleButton}
                  onPress={() => setShowSpecialPricing(!showSpecialPricing)}
                >
                  <Text style={styles.toggleButtonText}>
                    {showSpecialPricing ? (translations[language].static.hide || 'Hide') :  (translations[language].static.addSpecialPricing)}
                  </Text>
                </TouchableOpacity>
              </View>

                <Text>
                {translations[language].static.specialPricingDescription}
              </Text>
              
              {showSpecialPricing && (
                <View style={styles.specialPricingForm}>
                  {/* Pricing Type Toggle */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>{translations[language].static.pricingType || 'Pricing Type'}</Text>
                    <View style={styles.segmentedControl}>
                      <TouchableOpacity
                        style={[
                          styles.segmentButton,
                          !isRecurring && styles.segmentButtonActive
                        ]}
                        onPress={() => setIsRecurring(false)}
                      >
                        <Text style={[
                          styles.segmentButtonText,
                          !isRecurring && styles.segmentButtonTextActive
                        ]}>
                          {translations[language].static.specificDate || 'Specific Date'}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.segmentButton,
                          isRecurring && styles.segmentButtonActive
                        ]}
                        onPress={() => setIsRecurring(true)}
                      >
                        <Text style={[
                          styles.segmentButtonText,
                          isRecurring && styles.segmentButtonTextActive
                        ]}>
                          {translations[language].static.recurringWeekly || 'Recurring Weekly'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Conditional Date/Day Selection */}
                  {!isRecurring ? (
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>{translations[language].static.date || 'Date'}</Text>
                      <TextInput
                        style={styles.input}
                        value={selectedDate}
                        onChangeText={setSelectedDate}
                        placeholder={translations[language].static.datePlaceholder || 'YYYY-MM-DD'}
                        placeholderTextColor="#BBBBBB"
                      />
                    </View>
                  ) : (
                    <>
                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>{translations[language].static.dayOfWeek || 'Day of Week'}</Text>
                        <View style={styles.pickerContainer}>
                          {[
                            { value: 0, label: translations[language].static.sunday || 'Sunday' },
                            { value: 1, label: translations[language].static.monday || 'Monday' },
                            { value: 2, label: translations[language].static.tuesday || 'Tuesday' },
                            { value: 3, label: translations[language].static.wednesday || 'Wednesday' },
                            { value: 4, label: translations[language].static.thursday || 'Thursday' },
                            { value: 5, label: translations[language].static.friday || 'Friday' },
                            { value: 6, label: translations[language].static.saturday || 'Saturday' }
                          ].map((day) => (
                            <TouchableOpacity
                              key={day.value}
                              style={[
                                styles.optionButton,
                                selectedDayOfWeek === day.value && styles.optionButtonSelected
                              ]}
                              onPress={() => setSelectedDayOfWeek(day.value)}
                            >
                              <Text style={[
                                styles.optionButtonText,
                                selectedDayOfWeek === day.value && styles.optionButtonTextSelected
                              ]}>
                                {day.label}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>

                      {/* <View style={styles.inputGroup}>
                        <Text style={styles.label}>{translations[language].static.startDate || 'Start Date (Optional)'}</Text>
                        <TextInput
                          style={styles.input}
                          value={recurringStartDate}
                          onChangeText={setRecurringStartDate}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor="#BBBBBB"
                        />
                      </View>

                      <View style={styles.inputGroup}>
                        <Text style={styles.label}>{translations[language].static.endDate || 'End Date (Optional)'}</Text>
                        <TextInput
                          style={styles.input}
                          value={recurringEndDate}
                          onChangeText={setRecurringEndDate}
                          placeholder="YYYY-MM-DD"
                          placeholderTextColor="#BBBBBB"
                        />
                      </View> */}
                    </>
                  )}
                  
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>{translations[language].static.pricingOption || 'Pricing Option'}</Text>
                    <View style={styles.pickerContainer}>
                      {formData.pricing_options.map((option, index) => (
                        <TouchableOpacity
                          key={option.id}
                          style={[
                            styles.optionButton,
                            selectedPricingOption === option.id && styles.optionButtonSelected
                          ]}
                          onPress={() => setSelectedPricingOption(option.id)}
                        >
                          <Text style={[
                            styles.optionButtonText,
                            selectedPricingOption === option.id && styles.optionButtonTextSelected
                          ]}>
                            {option.duration} {translations[language].static[option.unit_type] || option.unit_type}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>{translations[language].static.specialPrice || 'Special Price'}</Text>
                    <View style={styles.priceInput}>
                      <Text style={styles.currencySymbol}>₪</Text>
                      <TextInput
                        style={styles.priceTextInput}
                        value={specialPrice}
                        onChangeText={setSpecialPrice}
                        placeholder="0.00"
                        placeholderTextColor="#BBBBBB"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                  
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>{translations[language].static.reason || 'Reason (Optional)'}</Text>
                    <TextInput
                      style={styles.input}
                      value={specialPricingReason}
                      onChangeText={setSpecialPricingReason}
                      placeholder={translations[language].static.reasonPlaceholder || 'e.g., Holiday, Weekend, Special Event'}
                      placeholderTextColor="#BBBBBB"
                    />
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.addSpecialPricingButton}
                    onPress={addSpecialPricing}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                  
                  {/* Display existing special pricing */}
                  {formData.special_pricing.length > 0 && (
                    <View style={styles.specialPricingList}>
                      <Text style={styles.specialPricingListTitle}>{translations[language].static.specialPrices || 'Special Prices'}</Text>
                      {formData.special_pricing.map((item, index) => (
                        <View key={index} style={styles.specialPricingItem}>
                          <View style={styles.specialPricingItemContent}>
                            <Text style={styles.specialPricingDate}>{item.date}</Text>
                            <Text style={styles.specialPricingPrice}>₪{item.price}</Text>
                            {item.reason && <Text style={styles.specialPricingReason}>{item.reason}</Text>}
                          </View>
                          <TouchableOpacity 
                            style={styles.removeSpecialPricingButton}
                            onPress={() => removeSpecialPricing(index)}
                          >
                            <Ionicons name="trash-outline" size={16} color="#FF5A5F" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        );
        
      case 4:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>{translations[language].static.amenitiesAndRules}</Text>
            
            {formData.listing_type === 'property' && (
              <>
                <Text style={styles.sectionTitle}>{translations[language].static.amenities}</Text>
                <Text style={styles.stepDescription}>
                  {translations[language].static.selectTheAmenitiesYourPropertyOffers}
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
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>{translations[language].static.houseRules}</Text>
                <Text style={styles.stepDescription}>
                  {translations[language].static.setRulesForYourProperty}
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
                            <Text style={styles.ruleDescriptionLabel}>{translations[language].static.additionalDetailsOptional}:</Text>
                            <TextInput
                              style={styles.ruleDescriptionInput}
                              value={selectedRules.find(r => r.id === rule.id)?.description || ''}
                              onChangeText={(text) => updateRuleDescription(rule.id, text)}
                                placeholder={translations[language].static.addAnySpecificDetailsAboutThisRule}
                              placeholderTextColor="#BBBBBB"
                              multiline
                            />
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>{translations[language].static.cancellationPolicy}</Text>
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
                          {typeof policy.name === 'string' ? policy.name.charAt(0).toUpperCase() + policy.name.slice(1) : policy.name}
                        </Text>
                        {formData.cancellation_policy === policy.name && (
                          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={styles.policyDescription}>{policy.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>{translations[language].static.additionalNotes}</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder={translations[language].static.addAnyAdditionalInformationGuestsShouldKnow}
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
                  {translations[language].static.amenitiesAndHouseRulesAreOnlyApplicableForPropertyListings}
                </Text>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>{translations[language].static.cancellationPolicy}</Text>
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
                          {typeof policy.name === 'string' ? policy.name.charAt(0).toUpperCase() + policy.name.slice(1) : policy.name}
                        </Text>
                        {formData.cancellation_policy === policy.name && (
                          <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={styles.policyDescription}>{policy.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <Text style={[styles.sectionTitle, {marginTop: 20}]}>{translations[language].static.additionalNotes}</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.notes}
                  onChangeText={(text) => updateField('notes', text)}
                  placeholder={translations[language].static.addAnyAdditionalInformationGuestsShouldKnow}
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
            <Text style={styles.stepTitle}>{translations[language].static.photos}</Text>
            <Text style={styles.stepDescription}>
              {translations[language].static.addUpTo10PhotosToShowcaseYourListingSelectWhichPhotoShouldBeUsedAsTheCoverImage}
            </Text>
            
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickImages}
            >
              <Ionicons name="camera" size={24} color="#FFFFFF" />
              <Text style={styles.uploadButtonText}>{translations[language].static.addPhotos}</Text>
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
                        {index === coverPhotoIndex ? translations[language].static.cover : translations[language].static.setAsCover}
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
                <Text style={styles.uploadingText}>{translations[language].static.uploadingImages}</Text>
              </View>
            )}
          </View>
        );
        
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#FF5A5F" />
        <Text style={styles.loadingText}>{translations[language].static.loadingListingData}</Text>
      </SafeAreaView>
    );
  }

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
          <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#484848" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{translations[language].static.editListing}</Text>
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
              <Text style={styles.nextButtonText}>{translations[language].static.next}</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                  <Text style={styles.submitButtonText}>{translations[language].static.updateListing}</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  durationContainer: {
    marginBottom: 15,
  },
  durationHelperText: {
    fontSize: 12,
    color: '#717171',
    marginTop: 5,
    fontStyle: 'italic',
  },
  pricingOptionContainer: {
    marginBottom: 15,
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  pricingOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  pricingOptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#484848',
  },
  removePricingButton: {
    padding: 5,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: '#EBEBEB',
    marginVertical: 10,
  },
  addPricingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 10,
  },
  addPricingButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#717171',
    marginTop: 10,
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
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F7F7',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginVertical: 5,
    marginHorizontal: 5,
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
    flex: 1,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
    marginBottom: 10,
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  uploadingText: {
    fontSize: 14,
    color: '#717171',
    marginLeft: 10,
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
  specialPricingSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  specialPricingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  specialPricingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FF5A5F',
    borderRadius: 5,
  },
  toggleButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  specialPricingForm: {
    marginBottom: 15,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    backgroundColor: 'white',
  },
  optionButtonSelected: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  optionButtonText: {
    fontSize: 14,
    color: '#333',
  },
  optionButtonTextSelected: {
    color: 'white',
  },
  addSpecialPricingButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  addSpecialPricingButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  specialPricingList: {
    marginTop: 15,
  },
  specialPricingListTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  specialPricingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 'white',
    borderRadius: 5,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  specialPricingItemContent: {
    flex: 1,
  },
  specialPricingDate: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  specialPricingPrice: {
    fontSize: 14,
    color: '#28a745',
    fontWeight: 'bold',
  },
  specialPricingReason: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  removeSpecialPricingButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  removeSpecialPricingButtonText: {
    color: 'white',
    fontSize: 12,
  },
});