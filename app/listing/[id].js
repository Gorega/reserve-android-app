import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { deleteRequest, getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';
import AvailabilityCalendar from '../../components/AvailabilityCalendar';

const { width } = Dimensions.get('window');

// Helper function to get the price display
const getPriceDisplay = (listing) => {
  // Check if pricing_options exists and has entries
  if (listing.pricing_options && Array.isArray(listing.pricing_options) && listing.pricing_options.length > 0) {
    // Find default pricing option or use the first one
    const defaultOption = listing.pricing_options.find(option => option.is_default) || listing.pricing_options[0];
    return defaultOption.price;
  } else {
    // Fallback to legacy pricing fields
    if (listing.unit_type === 'hour') {
      return listing.price_per_hour;
    } else if (listing.unit_type === 'night') {
      return listing.price_per_half_night;
    } else {
      return listing.price_per_day;
    }
  }
};

// Helper function to get the price unit label
const getPriceUnitLabel = (listing, language) => {
  // Check if pricing_options exists and has entries
  if (listing.pricing_options && Array.isArray(listing.pricing_options) && listing.pricing_options.length > 0) {
    // Find default pricing option or use the first one
    const defaultOption = listing.pricing_options.find(option => option.is_default) || listing.pricing_options[0];
    const unitType = defaultOption.unit_type;
    const duration = defaultOption.duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 
        ? `${duration} ${translations[language].static.hours}` 
        : translations[language].static.perHour;
    } else if (unitType === 'day') {
      return duration > 1 
        ? `${duration} ${translations[language].static.days}` 
        : translations[language].static.perDay;
    } else if (unitType === 'night') {
      return duration > 1 
        ? `${duration} ${translations[language].static.nights}` 
        : translations[language].static.perNight;
    } else {
      return unitType;
    }
  } else if (listing.price_duration && listing.price_unit_type) {
    // Use price_duration and price_unit_type if available
    const unitType = listing.price_unit_type;
    const duration = listing.price_duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 
        ? `${duration} ${translations[language].static.hours}` 
        : translations[language].static.perHour;
    } else if (unitType === 'day') {
      return duration > 1 
        ? `${duration} ${translations[language].static.days}` 
        : translations[language].static.perDay;
    } else if (unitType === 'night') {
      return duration > 1 
        ? `${duration} ${translations[language].static.nights}` 
        : translations[language].static.perNight;
    } else {
      return unitType;
    }
  } else {
    // Fallback to legacy pricing fields
    if (listing.unit_type === 'hour') {
      return translations[language].static.perHour;
    } else if (listing.unit_type === 'day') {
      return translations[language].static.perDay;
    } else if (listing.unit_type === 'night') {
      return translations[language].static.perNight;
    } else {
      return listing.unit_type;
    }
  }
};

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAuthenticated,user } = useAuth();
  const { language, isRTL } = useLanguage();
  const scrollY = useRef(new Animated.Value(0)).current;
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reportReason, setReportReason] = useState('inappropriate');
  const [reportDescription, setReportDescription] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [selectedDates, setSelectedDates] = useState([]);
  const [specialPricing, setSpecialPricing] = useState([]);

  // Check if listing is in wishlist
  useEffect(() => {
    const checkWishlistStatus = async () => {
      try {
        const response = await getRequest(`/api/wishlists/check/${id}`);
        if (response.status === 'success') {
          setIsWishlisted(response.data.isWishlisted);
        }
      } catch (error) {
      }
    };

    if (id) {
      checkWishlistStatus();
    }
  }, [id]);

  // Fetch listing details
  useEffect(() => {
    const fetchListingDetails = async () => {
      setLoading(true);
      try {
        const response = await getRequest(`/api/listings/${id}`);
        if (response.status === 'success') {
          setListing(response.data);
        } else {
          setError('Failed to load listing details');
        }
      } catch (error) {
        setError('Error loading listing details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchListingDetails();
    }
  }, [id]);

  // Fetch special pricing data
  useEffect(() => {
    const fetchSpecialPricing = async () => {
      try {
        const response = await getRequest(`/api/special-pricing/listing/${id}`);
        
        if (response.status === 'success') {
          setSpecialPricing(response.data);
        } else {
        }
      } catch (error) {
        // Special pricing is optional, so we don't show errors
      }
    };

    if (id) {
      fetchSpecialPricing();
    }
  }, [id]);

  // Handle date selection from calendar
  const handleDateSelection = (dateOrDates) => {
    
    // Handle both single date string and array of dates
    if (typeof dateOrDates === 'string') {
      setSelectedDates([dateOrDates]);
    } else if (Array.isArray(dateOrDates)) {
      setSelectedDates(dateOrDates);
    } else {
      setSelectedDates([]);
    }
  };

  // Get special price for selected dates
  const getSpecialPriceForDates = () => {
    
    if (!selectedDates.length || !specialPricing.length) {
      return null;
    }
    
    // Check if any selected date has special pricing
    for (const selectedDate of selectedDates) {      
      // First check for exact date match
      const exactDateMatch = specialPricing.find(sp => sp.date === selectedDate);
      if (exactDateMatch) {
        return exactDateMatch.price;
      }
      
      // Then check for recurring day-of-week match
      const selectedDateObj = new Date(selectedDate);
      const dayOfWeek = selectedDateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayName = dayNames[dayOfWeek];
            
      const recurringMatch = specialPricing.find(sp => {
         return sp.day_of_week === dayName && (sp.is_recurring === true || sp.is_recurring === 1);
       });
      
      if (recurringMatch) {
        return recurringMatch.price;
      }
    }
    
    return null;
  };

  // Get special pricing object for selected dates (for additional info like reason)
  const getSpecialPricingInfo = () => {
    
    if (!selectedDates.length || !specialPricing.length) {
      return null;
    }
    
    // Check if any selected date has special pricing
    for (const selectedDate of selectedDates) {      
      // First check for exact date match
      const exactDateMatch = specialPricing.find(sp => sp.date === selectedDate);
      if (exactDateMatch) {
        return exactDateMatch;
      }
      
      // Then check for recurring day-of-week match
      const selectedDateObj = new Date(selectedDate);
      const dayOfWeek = selectedDateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayName = dayNames[dayOfWeek];
            
      const recurringMatch = specialPricing.find(sp => {
         return sp.day_of_week === dayName && (sp.is_recurring === true || sp.is_recurring === 1);
       });
      
      if (recurringMatch) {
        return recurringMatch;
      }
    }
    
    return null;
  };

  // Share listing
  const shareListing = async () => {
    try {
      setShareLoading(true);
      const listingUrl = `https://reserve-app.com/listing/${id}`;
      const shareMessage = `${translations[language].static.checkOutThisListing}: ${title}`;
      
      await Share.share({
        message: `${shareMessage}\n${listingUrl}`,
        title: title,
      });
    } catch (error) {
      Alert.alert(
        translations[language].static.sharingError,
        translations[language].static.sharingErrorMessage
      );
    } finally {
      setShareLoading(false);
    }
  };
  
  // Report listing
  const reportListing = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        translations[language].static.loginRequired,
        translations[language].static.pleaseLoginToReportThisListing,
        [
          {
            text: translations[language].static.cancel,
            style: 'cancel',
          },
          {
            text: translations[language].static.signIn,
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    
    setShowReportModal(true);
  };
  
  // Submit report
  const submitReport = async () => {
    if (!reportDescription.trim()) {
      Alert.alert(
        translations[language].static.error,
        translations[language].static.pleaseEnterADescription
      );
      return;
    }
    
    try {
      setSubmittingReport(true);
      
      const response = await postRequest(`/api/reports/listings/${id}`, {
        reason: reportReason,
        description: reportDescription
      });
      
      if (response.status === 'success') {
        setShowReportModal(false);
        setReportDescription('');
        setReportReason('inappropriate');
        
        Alert.alert(
          translations[language].static.reportSubmitted,
          translations[language].static.thankYouForReportingThisListing
        );
      }
    } catch (error) {      
      // Check if it's already reported
      if (error.response && error.response.status === 400 && 
          error.response.data.message === 'You have already reported this listing') {
        Alert.alert(
          translations[language].static.alreadyReported,
          translations[language].static.youHaveAlreadyReportedThisListing
        );
      } else {
        Alert.alert(
          translations[language].static.error,
          translations[language].static.pleaseTryAgain
        );
      }
    } finally {
      setSubmittingReport(false);
    }
  };
  
  // Submit a review
  const submitReview = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        translations[language].static.loginRequired,
        translations[language].static.pleaseLoginToReviewThisListing,
        [
          {
            text: translations[language].static.cancel,
            style: 'cancel',
          },
          {
            text: translations[language].static.signIn,
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    
    if (!reviewComment.trim()) {
      Alert.alert(
        translations[language].static.error,
        translations[language].static.pleaseEnterAComment
      );
      return;
    }
    
    try {
      setSubmittingReview(true);
      
      // For now, submit the review directly without checking for bookings
      // In a production app, we would check for completed bookings first
      
      // Submit the review directly with the listing ID
      const response = await postRequest('/api/reviews', {
        listingId: id,
        rating: reviewRating,
        comment: reviewComment
      });
      
      if (response.status === 'success') {
        // Update the listing with the new review
        const updatedListing = await getRequest(`/api/listings/${id}`);
        if (updatedListing.status === 'success') {
          setListing(updatedListing.data);
        }
        
        setShowReviewModal(false);
        setReviewComment('');
        setReviewRating(5);
        
        Alert.alert(
          translations[language].static.success,
          translations[language].static.reviewAddedSuccessfully
        );
      }
    } catch (error) {      
      // If it's a 404, it means no bookings found
      if (error.response && error.response.status === 404) {
        Alert.alert(
          translations[language].static.noBookingsFound,
          translations[language].static.pleaseBookThisListingFirst
        );
      } else if (error.response && error.response.status === 400 && 
                error.response.data.message === 'You have already reviewed this booking') {
        Alert.alert(
          translations[language].static.alreadyReviewed,
          translations[language].static.youHaveAlreadyReviewedThisListing
        );
      } else {
        Alert.alert(
          translations[language].static.error,
          error.message || translations[language].static.pleaseTryAgain
        );
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  // Toggle wishlist status
  const toggleWishlist = async () => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      Alert.alert(
        translations[language].static.loginRequired,
        translations[language].static.pleaseLoginToAddThisListingToYourWishlist,
        [
          {
            text: translations[language].static.cancel,
            style: 'cancel',
          },
          {
            text: translations[language].static.signIn,
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    
    try {
      setWishlistLoading(true);
      
      if (isWishlisted) {
        // Remove from wishlist
        const response = await deleteRequest(`/api/wishlists/${id}`);
        if (response.status === 'success') {
          setIsWishlisted(false);
        }
      } else {
        // Add to wishlist
        const response = await postRequest('/api/wishlists', { listingId: id });
        if (response.status === 'success') {
          setIsWishlisted(true);
        }
      }
    } catch (error) {
    } finally {
      setWishlistLoading(false);
    }
  };

  // Header animation
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const headerHeight = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, Platform.OS === 'ios' ? 90 : 60],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#FF5A5F" />
        <Text style={[styles.errorText]}>
          {error || translations[language].static.listingNotFound}
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>
            {translations[language].static.goBack}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Extract data from listing
  const { 
    title, 
    description, 
    photos, 
    average_rating, 
    reviews_count, 
    host,
    user_id,
    location, 
    amenities = [],
    latitude,
    longitude,
    reviews = [],
    is_hourly,
    cancellation_policy,
    house_rules = [],
    safety_features = [],
    listing_type,
    property_details,
    car_details,
    service_details,
    host_name,
    host_image
  } = listing;

  // Render functions
  const renderImageItem = ({ item, index }) => (
    <Image 
      source={{ uri: item.image_url }} 
      style={styles.image} 
      resizeMode="cover"
    />
  );

  // Map custom icon names to valid Ionicons names
  const getValidIconName = (iconName) => {
    const iconMap = {
      'wifi': 'wifi-outline',
      'ac': 'snow-outline',
      'pool': 'water-outline',
      'parking': 'car-outline',
      'kitchen': 'restaurant-outline',
      'tv': 'tv-outline',
      'washer': 'water-outline',
      'hot_tub': 'flame-outline',
      'elevator': 'git-branch-outline',
      'gym': 'barbell-outline',
      'no_smoking': 'close-circle-outline',
      'no_pets': 'paw-outline',
      'no_parties': 'people-outline',
      'child_friendly': 'happy-outline',
      'clock': 'time-outline'
    };
    
    return iconMap[iconName] || "checkmark-circle-outline";
  };

  const amenityTranslations = {
    wifi: { en: "Wi-Fi", ar: "واي فاي", he: "וויי-פיי" },
    ac: { en: "Air Conditioning", ar: "تكييف هواء", he: "מיזוג אוויר" },
    pool: { en: "Swimming Pool", ar: "حمام سباحة", he: "בריכת שחייה" },
    parking: { en: "Parking", ar: "موقف سيارات", he: "חניה" },
    kitchen: { en: "Kitchen", ar: "مطبخ", he: "מטבח" },
    tv: { en: "TV", ar: "تلفزيون", he: "טלוויזיה" },
    washer: { en: "Washer", ar: "غسالة", he: "מכונת כביסה" },
    hot_tub: { en: "Hot Tub", ar: "جاكوزي", he: "ג'קוזי" },
    elevator: { en: "Elevator", ar: "مصعد", he: "מעלית" },
    gym: { en: "Gym", ar: "صالة رياضية", he: "חדר כושר" },
    no_smoking: { en: "No Smoking", ar: "ممنوع التدخين", he: "אסור לעשן" },
    no_pets: { en: "No Pets", ar: "ممنوع اصطحاب الحيوانات", he: "אין חיות מחמד" },
    no_parties: { en: "No Parties", ar: "ممنوع الحفلات", he: "אין מסיבות" },
    child_friendly: { en: "Child Friendly", ar: "ملائم للأطفال", he: "ידידותי לילדים" },
    clock: { en: "Clock", ar: "ساعة", he: "שעון" }
  };

  const renderAmenityItem = ({ item }) => {

    const translation = amenityTranslations[item.icon]?.[language] || item.name;

    return (
    <TouchableOpacity 
      style={[styles.amenityItem]}
      onPress={() => {
        if (item.description) {
          Alert.alert(
            item.name,
            item.description,
            [{ text: "OK" }]
          );
        }
      }}
    >
      <Ionicons 
        name={getValidIconName(item.icon)} 
        size={24} 
        color="#484848" 
      />
      <Text style={[styles.amenityText]}>
        {translation}
      </Text>
      {/* {item.description && (
        <Ionicons name="information-circle-outline" size={16} color="#717171" style={styles.infoIcon} />
      )} */}
    </TouchableOpacity>
    );
  };

  const renderReviewItem = ({ item }) => (
    <View style={[
      styles.reviewItem, 
      showAllReviews && { marginBottom: 15 }
    ]}>
      <View style={[styles.reviewHeader]}>
        <Image 
          source={{ uri: item.user?.profile_photo || 'https://via.placeholder.com/50' }} 
          style={styles.reviewerImage} 
        />
        <View style={[styles.reviewerInfo]}>
          <Text style={[styles.reviewerName]}>{item.user?.name || translations[language].static.guest}</Text>
          <Text style={[styles.reviewDate]}>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
      </View>
      <View style={[styles.ratingContainer]}>
        <Ionicons name="star" size={16} color="#FF5A5F" />
        <Text style={[styles.ratingText]}>{item.rating.toFixed(1)}</Text>
      </View>
      <Text style={[styles.reviewText]} numberOfLines={3}>{item.comment}</Text>
    </View>
  );

  const renderRuleItem = ({ item }) => (
    <View style={[styles.ruleItem]}>
      <Ionicons 
        name={item.icon ? getValidIconName(item.icon) : "information-circle-outline"} 
        size={20} 
        color="#484848" 
      />
      <Text style={[styles.ruleText]}>
        {typeof item === 'object' ? item.name : item}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Animated Header */}
      <Animated.View style={[styles.animatedHeader, { opacity: headerOpacity, height: headerHeight }]}>
        <View style={[styles.headerContent]}>
          <TouchableOpacity style={styles.backIconButton} onPress={() => router.back()}>
            <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle]} numberOfLines={1}>{title}</Text>
          <View style={[styles.headerRight]}>
            <TouchableOpacity 
              style={styles.headerIconButton}
              onPress={shareListing}
              disabled={shareLoading}
            >
              {shareLoading ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <Ionicons name="share-outline" size={24} color="#000" />
              )}
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerIconButton}
              onPress={toggleWishlist}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? (
                <ActivityIndicator size="small" color="#FF5A5F" />
              ) : (
                <Ionicons 
                  name={isWishlisted ? "heart" : "heart-outline"} 
                  size={24} 
                  color={isWishlisted ? "#FF5A5F" : "#000"} 
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      {/* Static Header for Stack Navigation */}
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          <FlatList
            data={photos || [{ image_url: 'https://via.placeholder.com/600x400?text=No+Image' }]}
            renderItem={renderImageItem}
            keyExtractor={(item, index) => `photo-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentImageIndex(newIndex);
            }}
          />
          
          {/* Image Counter */}
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {currentImageIndex + 1}/{photos?.length || 1}
            </Text>
          </View>

          {/* Header Buttons */}
          <View style={[styles.headerButtons]}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#fff" />
            </TouchableOpacity>
            <View style={[styles.rightButtons]}>
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={shareListing}
                disabled={shareLoading}
              >
                {shareLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="share-outline" size={24} color="#fff" />
                )}
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.iconButton}
                onPress={toggleWishlist}
                disabled={wishlistLoading}
              >
                {wishlistLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons 
                    name={isWishlisted ? "heart" : "heart-outline"} 
                    size={24} 
                    color={isWishlisted ? "#FF5A5F" : "#fff"} 
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.contentContainer}>
          {/* Title and Rating */}
          <View style={styles.titleContainer}>
            <Text style={[styles.title]}>{title}</Text>
            {reviews_count && (
              <View style={[styles.ratingRow]}>
                <View style={[styles.ratingContainer]}>
                  <Ionicons name="star" size={18} color="#FF5A5F" />
                  <Text style={[styles.ratingValue]}>{average_rating?.toFixed(1) || '0'}</Text>
                </View>
              </View>
            )}
            <Text style={[styles.location]}>{location}</Text>
          </View>

          {/* Host Info */}
          {/* <View style={[styles.hostInfoContainer]}>
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.hostedBy} {host_name}
            </Text>
            <View style={[styles.hostRow]}>
              <Image 
                source={{ uri: host_image }} 
                style={styles.hostImage} 
              />
            </View>
          </View> */}

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={[styles.description]}>{description}</Text>
          </View>

            {/* Availability Calendar */}
            <AvailabilityCalendar 
              listingId={id} 
              onDateSelection={handleDateSelection}
            />

          {/* Listing Type Specific Details */}
          {listing_type === 'property' && property_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle]}>
                {translations[language].static.propertyDetails}
              </Text>
              <View style={styles.detailsGrid}>
                {property_details.max_guests && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="people-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {`${property_details.max_guests} ${translations[language].static.guestsMax}`}
                    </Text>
                  </View>
                )}
                {property_details.bedrooms && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="bed-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {`${property_details.bedrooms} ${property_details.bedrooms > 1 ? translations[language].static.bedrooms : translations[language].static.bedroom}`}
                    </Text>
                  </View>
                )}
                {property_details.bathrooms && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="water-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {`${property_details.bathrooms} ${property_details.bathrooms > 1 ? translations[language].static.bathrooms : translations[language].static.bathroom}`}
                    </Text>
                  </View>
                )}
                {/* {property_details.property_type && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="home-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {property_details.property_type.charAt(0).toUpperCase() + property_details.property_type.slice(1)}
                    </Text>
                  </View>
                )} */}
              </View>
            </View>
          )}

          {listing_type === 'vehicle' && car_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle]}>
                {translations[language].static.vehicleDetails}
              </Text>
              <View style={styles.detailsGrid}>
                {car_details.brand && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="car-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {car_details.brand}
                    </Text>
                  </View>
                )}
                {car_details.model && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="information-circle-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {car_details.model}
                    </Text>
                  </View>
                )}
                {car_details.year && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="calendar-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {car_details.year}
                    </Text>
                  </View>
                )}
                {car_details.transmission && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="options-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {car_details.transmission === 'automatic' ? translations[language].static.automatic : translations[language].static.manual}
                    </Text>
                  </View>
                )}
                {car_details.seats && (
                  <View style={[styles.detailItem]}>
                    <Ionicons name="people-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText]}>
                      {`${car_details.seats} ${car_details.seats > 1 ? translations[language].static.seats : translations[language].static.seat}`}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* {listing_type === 'service' && service_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle]}>
                {translations[language].static.propertyDetails}
              </Text>
              <View style={styles.detailsGrid}>
                {Object.entries(service_details).map(([key, value]) => {
                  if (key !== 'listing_id' && value) {
                    return (
                        <View key={key} style={[styles.detailItem]}>
                        <Ionicons name="information-circle-outline" size={24} color="#484848" />
                        <Text style={[styles.detailText]}>
                          {`${key.replace(/_/g, ' ')}:  ${value}`}
                        </Text>
                      </View>
                    );
                  }
                  return null;
                })}
              </View>
            </View>
          )} */}

          {/* Amenities */}
          {listing_type === 'property' && (
            <View style={styles.amenitiesContainer}>
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.amenities}
            </Text>
            <FlatList
              data={amenities.slice(0, showAllAmenities ? amenities.length : 6)}
              renderItem={renderAmenityItem}
              keyExtractor={(item, index) => `amenity-${index}`}
              numColumns={2}
              scrollEnabled={false}
              style={styles.amenitiesList}
            />
            {amenities.length > 6 && (
              <TouchableOpacity 
                style={[styles.showAllButton]}
                onPress={() => setShowAllAmenities(!showAllAmenities)}
              >
                <Text style={[styles.showAllText]}>
                  {showAllAmenities ? translations[language].static.showLess : translations[language].static.showAll}
                </Text>
                <Ionicons 
                  name={showAllAmenities ? "chevron-up" : "chevron-forward"} 
                  size={18} 
                  color="#000" 
                />
              </TouchableOpacity>
            )}
          </View>
          )}

          {/* Location */}
          <View style={styles.locationContainer}>
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.location}
            </Text>
            <Text style={[styles.locationText]}>{location}</Text>
            
            {latitude && longitude && (
              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                >
                  <Marker
                    coordinate={{
                      latitude: parseFloat(latitude),
                      longitude: parseFloat(longitude),
                    }}
                    pinColor="#FF5A5F"
                  />
                </MapView>
              </View>
            )}
          </View>
          

          {/* Reviews */}
          <View style={styles.reviewsContainer}>
            <View style={[styles.reviewsHeader]}>
              <Text style={[styles.sectionTitle]}>
                {translations[language].static.reviews}
              </Text>
              {reviews_count && (
                <View style={[styles.ratingContainer]}>
                <Ionicons name="star" size={18} color="#FF5A5F" />
                    <Text style={[styles.ratingValue]}>
                  {average_rating?.toFixed(1) || '0'}
                </Text>
                <Text style={[styles.reviewCount]}>
                  ({reviews_count || 0})
                </Text>
              </View>
              )}
            </View>
            
            {reviews && reviews.length > 0 ? (
              <>
                <FlatList
                  data={reviews.slice(0, showAllReviews ? reviews.length : 3)}
                  renderItem={renderReviewItem}
                  keyExtractor={(item, index) => `review-${index}`}
                  horizontal={!showAllReviews}
                  showsHorizontalScrollIndicator={false}
                  scrollEnabled={!showAllReviews}
                  contentContainerStyle={showAllReviews ? styles.reviewsListVertical : styles.reviewsListHorizontal}
                />
                
                {reviews.length > 3 && (
                  <TouchableOpacity 
                    style={[styles.showAllButton]}
                    onPress={() => setShowAllReviews(!showAllReviews)}
                  >
                    <Text style={[styles.showAllText]}>
                      {showAllReviews ? translations[language].static.showLess : translations[language].static.showAll}
                    </Text>
                    <Ionicons 
                      name={showAllReviews ? "chevron-up" : "chevron-forward"} 
                      size={18} 
                      color="#000" 
                    />
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <Text style={[styles.noReviewsText]}>
                {translations[language].static.noReviews}
              </Text>
            )}
            
            {/* Add Review Button - Only show if user is not the host */}
            {isAuthenticated() && parseInt(user_id) !== parseInt(user?.id) && (
              <TouchableOpacity 
                style={[styles.addReviewButton]}
                onPress={() => {
                  // Check if user has completed a booking for this listing first
                  const checkBookingAndShowModal = async () => {
                    setShowReviewModal(true);
                    // try {
                    //   // Since we're having issues with the API, let's simplify for now
                    //   // and just show the review modal directly
                    //   // In a production app, we would check if the user has completed a booking
                      
                    //   /* 
                    //   // This is the ideal implementation once the API is fixed
                    //   const bookingsResponse = await getRequest(`/api/bookings/user/${isAuthenticated().id}/listing/${id}`);
                      
                    //   if (bookingsResponse.status !== 'success') {
                    //     throw new Error('Failed to fetch bookings');
                    //   }
                      
                    //   // Find a completed booking for this listing
                    //   const completedBooking = bookingsResponse.data.find(
                    //     booking => booking.status === 'completed'
                    //   );
                      
                    //   if (!completedBooking) {
                    //     Alert.alert(
                    //       'Cannot Review',
                    //       'You can only review listings after completing a booking'
                    //     );
                    //     return;
                    //   }
                      
                    //   setShowReviewModal(true);
                    //   */
                    // } catch (error) {
                    //   Alert.alert(
                    //     translations[language].static.error,
                    //     translations[language].static.failedToCheckBooking
                    //   );
                    // }
                  };
                  
                  checkBookingAndShowModal();
                }}
              >
                <Ionicons name="star-outline" size={18} color="#FF5A5F" />
                <Text style={[styles.addReviewText]}>
                  {translations[language].static.addYourReview}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Cancellation Policy */}
          <View style={styles.policyContainer}>
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.cancellationPolicy}
            </Text>
                    <View style={[styles.policyTypeContainer]}>
              <Ionicons 
                name={
                  cancellation_policy === 'flexible' ? 'calendar-outline' :
                  cancellation_policy === 'moderate' ? 'time-outline' :
                  'close-circle-outline'
                } 
                size={24} 
                color="#484848" 
              />
              <Text style={[styles.policyType]}>  
                {cancellation_policy === 'flexible' ? translations[language].static.flexible :
                cancellation_policy === 'moderate' ? translations[language].static.moderate :
                translations[language].static.strict}
              </Text>
            </View>
            <Text style={[styles.policyText]}>
              {cancellation_policy === 'flexible' ? translations[language].static.flexibleCancellationPolicy :
              cancellation_policy === 'moderate' ? translations[language].static.moderateCancellationPolicy :
              translations[language].static.strictCancellationPolicy}
            </Text>
          </View>

          {/* House Rules */}
          {house_rules && house_rules.length > 0 && (
            <View style={styles.rulesContainer}>
              <Text style={[styles.sectionTitle]}>
                {translations[language].static.houseRules}
              </Text>
              <FlatList
                data={house_rules}
                renderItem={renderRuleItem}
                keyExtractor={(item, index) => `rule-${index}`}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Safety Features */}
          {safety_features && safety_features.length > 0 && (
            <View style={styles.safetyContainer}>
                <Text style={[styles.sectionTitle]}>
                {translations[language].static.safetyAndProperty}
              </Text>
              <FlatList
                data={safety_features}
                renderItem={renderRuleItem}
                keyExtractor={(item, index) => `safety-${index}`}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Report Listing */}
         {isAuthenticated() && parseInt(user_id) !== parseInt(user?.id) && (
          <TouchableOpacity 
            style={[styles.reportContainer]}
            onPress={reportListing}
          >
            <Ionicons name="flag-outline" size={20} color="#717171" />
            <Text style={[styles.reportText]}>
              {translations[language].static.reportThisListing}
            </Text>
          </TouchableOpacity>
         )}

          {/* Bottom Padding for Reserve Button */}
          <View style={styles.bottomPadding} />
        </View>
      </Animated.ScrollView>

      {/* Review Modal */}
      <Modal
        visible={showReviewModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReviewModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.reviewModalContent}>
            <View style={[styles.reviewModalHeader]}>
              <Text style={[styles.reviewModalTitle]}>
                {translations[language].static.addYourReview}
              </Text>
              <TouchableOpacity onPress={() => setShowReviewModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.ratingInputContainer}>
              <Text style={[styles.ratingInputLabel]}>
                {translations[language].static.yourRating}
              </Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setReviewRating(star)}
                    style={styles.starButton}
                  >
                    <Ionicons
                      name={reviewRating >= star ? "star" : "star-outline"}
                      size={30}
                      color={reviewRating >= star ? "#FFD700" : "#CCCCCC"}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.commentInputContainer}>
              <Text style={[styles.commentInputLabel]}>
                {translations[language].static.yourComment}
              </Text>
              <TextInput
                style={[styles.commentInput]}
                multiline
                numberOfLines={5}
                placeholder={translations[language].static.writeYourCommentHere}
                value={reviewComment}
                onChangeText={setReviewComment}
                textAlignVertical="top"
              />
            </View>
            
            <TouchableOpacity
              style={styles.submitReviewButton}
              onPress={submitReview}
              disabled={submittingReview}
            >
              {submittingReview ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitReviewText}>
                  {translations[language].static.submitReview}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Report Modal */}
      <Modal
        visible={showReportModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.reviewModalContent}>
            <View style={[styles.reviewModalHeader]}>
              <Text style={[styles.reviewModalTitle]}>
                {translations[language].static.reportListing}
              </Text>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.reportReasonContainer}>
              <Text style={[styles.reportReasonLabel]}>
                {translations[language].static.reasonForReporting}
              </Text>
              <View style={styles.reportReasonOptions}>
                {[
                  { value: 'inappropriate', label: translations[language].static.inappropriateContent },
                  { value: 'scam', label: translations[language].static.scamOrFraud },
                  { value: 'not_as_described', label: translations[language].static.notAsDescribed },
                  { value: 'offensive', label: translations[language].static.offensiveContent },
                  { value: 'other', label: translations[language].static.other }
                ].map((reason) => (
                  <TouchableOpacity
                    key={reason.value}
                    style={[
                      styles.reportReasonOption,
                      reportReason === reason.value && styles.reportReasonSelected
                    ]}
                    onPress={() => setReportReason(reason.value)}
                  >
                    <Text style={[
                      styles.reportReasonText,
                      reportReason === reason.value && styles.reportReasonTextSelected,
                    ]}>
                      {reason.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.commentInputContainer}>
              <Text style={[styles.commentInputLabel]}>
                {translations[language].static.details}
              </Text>
              <TextInput
                  style={[styles.commentInput]}
                multiline
                numberOfLines={5}
                placeholder={translations[language].static.writeYourDetailsHere}
                value={reportDescription}
                onChangeText={setReportDescription}
                textAlignVertical="top"
              />
            </View>
            
            <TouchableOpacity
              style={styles.submitReviewButton}
              onPress={submitReport}
              disabled={submittingReport}
            >
              {submittingReport ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitReviewText}>
                  {translations[language].static.submitReport}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      

      {/* Reserve Button */}
      {isAuthenticated() && parseInt(user_id) === parseInt(user?.id) ? (
        // If the user is the host, show an edit button instead
        <View style={styles.reserveContainer}>
          <View style={[styles.priceContainer]}>  
            <Text style={[styles.price]}>
              ₪{(() => {
                const specialPrice = getSpecialPriceForDates();
                const regularPrice = getPriceDisplay(listing);
                return specialPrice || regularPrice;
              })()} / 
            </Text>
            <Text style={[styles.priceUnit]}>
              {getPriceUnitLabel(listing, language)}
            </Text>
            {(() => {
              const specialPrice = getSpecialPriceForDates();
              return specialPrice && (
                <Text style={[styles.specialPriceIndicator]}>
                  {translations[language].static.specialPrice}
                </Text>
              );
            })()}
          </View>
          {(() => {
            const specialPricingInfo = getSpecialPricingInfo();
            return specialPricingInfo && (
              <View style={styles.specialPricingDetails}>
                <Text style={styles.specialPricingReason}>
                  {specialPricingInfo.reason || translations[language].static.specialPricing}
                </Text>
              </View>
            );
          })()}
          <TouchableOpacity 
            style={[styles.reserveButton, {width: '100%'}]}
            onPress={() => router.push(`/edit-listing?id=${id}`)}
          >
            <Text style={styles.reserveButtonText}>
              {translations[language].static.editListing}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        // If the user is not the host, show reserve and contact buttons
        <View style={styles.reserveContainer}>
          <View style={[styles.priceContainer]}>
            <Text style={[styles.price]}>
              ₪{getSpecialPriceForDates() || getPriceDisplay(listing)} / 
            </Text>
            <Text style={[styles.priceUnit]}>
              {getPriceUnitLabel(listing, language)}
            </Text>
            {getSpecialPriceForDates() && (
              <Text style={[styles.specialPriceIndicator]}>
                {translations[language].static.specialPrice}
              </Text>
            )}
          </View>
          {getSpecialPricingInfo() && (
            <View style={styles.specialPricingDetails}>
              <Text style={styles.specialPricingReason}>
                {getSpecialPricingInfo().reason || translations[language].static.specialPricing}
              </Text>
            </View>
          )}
          <View style={[styles.buttonsContainer]}>
            <TouchableOpacity 
                style={[styles.contactHostButton]}
              onPress={() => {
                if (!isAuthenticated()) {
                  Alert.alert(
                    translations[language].static.loginRequired,
                    translations[language].static.pleaseSignInToContactTheHost,
                    [
                      {
                        text: translations[language].static.cancel,
                        style: 'cancel',
                      },
                      {
                        text: translations[language].static.signIn,
                        onPress: () => router.push('/auth/login'),
                      },
                    ]
                  );
                  return;
                }
                
                router.push({
                  pathname: `/messages/${user_id}`,
                  params: { 
                    userName: host?.name,
                    listingId: id,
                    listingTitle: title
                  }
                });
              }}
            >
              <Ionicons name="chatbubble-outline" size={18} color="#000" />
                  <Text style={[styles.contactHostText]}>
                {translations[language].static.contactHost}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.reserveButton}
              onPress={() => {
                // Pass selected dates as URL parameters
                const params = new URLSearchParams();
                if (selectedDates.length > 0) {
                  params.append('selectedDate', selectedDates[0]);
                }
                const queryString = params.toString();
                const url = queryString ? `/reserve/${id}?${queryString}` : `/reserve/${id}`;
                router.push(url);
              }}
            >
              <Text style={styles.reserveButtonText}>
                {translations[language].static.reserve}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

// Export moved to function declaration

const styles = StyleSheet.create({
  container: {
    paddingTop: 25,
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  animatedHeader: {
    position: 'absolute',
    top: 25,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    height: Platform.OS === 'ios' ? 44 : 56,
    marginTop: Platform.OS === 'ios' ? 44 : 0,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
  },
  headerIconButton: {
    padding: 8,
  },
  backIconButton: {
    padding: 8,
  },
  imageContainer: {
    height: 300,
    width: '100%',
    position: 'relative',
  },
  image: {
    width,
    height: 300,
  },
  imageCounter: {
    position: 'absolute',
    bottom: 15,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  imageCounterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  headerButtons: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  iconButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  rightButtons: {
    flexDirection: 'row',
  },
  contentContainer: {
    padding: 20,
  },
  titleContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 5,
  },
  ratingValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  reviewCount: {
    fontSize: 16,
    color: '#717171',
    marginRight: 10,
  },
  location: {
    fontSize: 16,
    color: '#717171',
    marginTop: 5,
  },
  hostInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  hostRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  superhostBadge: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginLeft: 10,
  },
  superhostText: {
    color: '#FF5A5F',
    fontWeight: 'bold',
    fontSize: 12,
  },
  descriptionContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#484848',
  },
  amenitiesContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  amenitiesList: {
    marginBottom: 10,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    paddingVertical: 8,
  },
  amenityText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#484848',
    flex: 1,
  },
  infoIcon: {
    marginLeft: 5,
  },
  detailsContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    paddingVertical: 8,
  },
  detailText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#484848',
  },
  showAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  showAllText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 5,
    color: '#000',
  },
  locationContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  locationText: {
    fontSize: 16,
    marginBottom: 15,
    color: '#484848',
  },
  mapContainer: {
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  map: {
    height: '100%',
    width: '100%',
  },
  reviewsContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  reviewsListHorizontal: {
    paddingRight: 20,
  },
  reviewsListVertical: {
    paddingBottom: 10,
  },
  reviewItem: {
    width: width * 0.75,
    marginRight: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewerImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewDate: {
    fontSize: 14,
    color: '#717171',
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#484848',
  },
  policyContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  policyText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#484848',
  },
  rulesContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ruleText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#484848',
  },
  safetyContainer: {
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 20,
  },
  reportContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  reportText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#717171',
    textDecorationLine: 'underline',
  },
  bottomPadding: {
    height: 80,
  },
  reserveContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 15,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceUnit: {
    fontSize: 16,
    color: '#717171',
  },
  specialPriceIndicator: {
    fontSize: 12,
    color: '#FF5A5F',
    fontWeight: '600',
    marginLeft: 5,
  },
  specialPricingDetails: {
    marginBottom: 8,
  },
  specialPricingReason: {
    fontSize: 12,
    color: '#717171',
    fontStyle: 'italic',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  contactHostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
  },
  contactHostText: {
    marginLeft: 5,
    fontWeight: '600',
    fontSize: 16,
  },
  reserveButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  reserveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  reviewModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  reviewModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  reviewModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  ratingInputContainer: {
    marginBottom: 20,
  },
  ratingInputLabel: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  starButton: {
    padding: 5,
  },
  commentInputContainer: {
    marginBottom: 20,
  },
  commentInputLabel: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    height: 120,
    fontSize: 16,
  },
  submitReviewButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitReviewText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  addReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF5A5F',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
    alignSelf: 'flex-start',
  },
  addReviewText: {
    color: '#FF5A5F',
    marginLeft: 5,
    fontWeight: '600',
  },
  noReviewsText: {
    fontSize: 16,
    color: '#717171',
    marginBottom: 15,
  },
  policyTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  policyType: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  reportReasonContainer: {
    marginBottom: 20,
  },
  reportReasonLabel: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: '600',
  },
  reportReasonOptions: {
    flexDirection: 'column',
  },
  reportReasonOption: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 8,
  },
  reportReasonSelected: {
    borderColor: '#FF5A5F',
    backgroundColor: '#FFF0F0',
  },
  reportReasonText: {
    fontSize: 16,
    color: '#484848',
  },
  reportReasonTextSelected: {
    color: '#FF5A5F',
    fontWeight: '500',
  },
});

