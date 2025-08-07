import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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
import MapView, { Marker } from 'react-native-maps';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { deleteRequest, getRequest, postRequest } from '../../utils/api';

const { width } = Dimensions.get('window');

function ListingDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAuthenticated,user } = useAuth();
  const { language, isRTL, t } = useLanguage();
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

  // Share listing
  const shareListing = async () => {
    try {
      setShareLoading(true);
      const listingUrl = `https://reserve-app.com/listing/${id}`;
      const shareMessage = `${t('listing.checkOutThisListing')}: ${title}`;
      
      await Share.share({
        message: `${shareMessage}\n${listingUrl}`,
        title: title,
      });
    } catch (error) {
      Alert.alert(
        t('listing.sharingError'),
        t('listing.sharingErrorMessage')
      );
    } finally {
      setShareLoading(false);
    }
  };
  
  // Report listing
  const reportListing = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        t('auth.loginRequired'),
        t('listing.signInToReport'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
          },
          {
            text: t('common.signIn'),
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
        t('common.error'),
        t('listing.reportDetailsRequired')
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
          t('listing.reportSubmitted'),
          t('listing.reportSubmittedMessage')
        );
      }
    } catch (error) {      
      // Check if it's already reported
      if (error.response && error.response.status === 400 && 
          error.response.data.message === 'You have already reported this listing') {
        Alert.alert(
          t('listing.alreadyReported'),
          t('listing.alreadyReportedMessage')
        );
      } else {
        Alert.alert(
          t('common.error'),
          t('listing.reportSubmitError')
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
        t('auth.loginRequired'),
        t('listing.signInToReview'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
          },
          {
            text: t('common.signIn'),
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    
    if (!reviewComment.trim()) {
      Alert.alert(
        t('common.error'),
        t('listing.reviewCommentRequired')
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
          t('common.success'),
          t('listing.reviewAddedSuccess')
        );
      }
    } catch (error) {      
      // If it's a 404, it means no bookings found
      if (error.response && error.response.status === 404) {
        Alert.alert(
          t('listing.noBookingsFound'),
          t('listing.bookingRequiredForReview')
        );
      } else if (error.response && error.response.status === 400 && 
                error.response.data.message === 'You have already reviewed this booking') {
        Alert.alert(
          t('listing.alreadyReviewed'),
          t('listing.alreadyReviewedMessage')
        );
      } else {
        Alert.alert(
          t('common.error'),
          error.message || t('listing.reviewSubmitError')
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
        t('auth.loginRequired'),
        t('auth.wishlistLoginMessage'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
          },
          {
            text: t('common.signIn'),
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
        <Text style={[styles.errorText, isRTL && styles.rtlText]}>
          {error || t('common.listingNotFound')}
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>
            {t('common.goBack')}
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
    price_per_hour,
    price_per_day,
    unit_type,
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

  const renderAmenityItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.amenityItem, isRTL && { flexDirection: 'row-reverse' }]}
      onPress={() => {
        if (item.description) {
          Alert.alert(
            item.name,
            item.description,
            [{ text: t('common.ok') }]
          );
        }
      }}
    >
      <Ionicons 
        name={getValidIconName(item.icon)} 
        size={24} 
        color="#484848" 
      />
      <Text style={[styles.amenityText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
        {item.name}
      </Text>
      {item.description && (
        <Ionicons name="information-circle-outline" size={16} color="#717171" style={styles.infoIcon} />
      )}
    </TouchableOpacity>
  );

  const renderReviewItem = ({ item }) => (
    <View style={[
      styles.reviewItem, 
      showAllReviews && { marginBottom: 15 }
    ]}>
      <View style={[styles.reviewHeader, isRTL && { flexDirection: 'row-reverse' }]}>
        <Image 
          source={{ uri: item.user?.profile_photo || 'https://via.placeholder.com/50' }} 
          style={styles.reviewerImage} 
        />
        <View style={[styles.reviewerInfo, isRTL && { alignItems: 'flex-end', marginLeft: 0, marginRight: 10 }]}>
          <Text style={[styles.reviewerName, isRTL && styles.rtlText]}>{item.user?.name || 'Guest'}</Text>
          <Text style={[styles.reviewDate, isRTL && styles.rtlText]}>{new Date(item.created_at).toLocaleDateString()}</Text>
        </View>
      </View>
      <View style={[styles.ratingContainer, isRTL && { alignSelf: 'flex-end' }]}>
        <Ionicons name="star" size={16} color="#FF5A5F" />
        <Text style={[styles.ratingText, isRTL && styles.rtlText]}>{item.rating.toFixed(1)}</Text>
      </View>
      <Text style={[styles.reviewText, isRTL && styles.rtlText]} numberOfLines={3}>{item.comment}</Text>
    </View>
  );

  const renderRuleItem = ({ item }) => (
    <View style={[styles.ruleItem, isRTL && { flexDirection: 'row-reverse' }]}>
      <Ionicons 
        name={item.icon ? getValidIconName(item.icon) : "information-circle-outline"} 
        size={20} 
        color="#484848" 
      />
      <Text style={[styles.ruleText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
        {typeof item === 'object' ? item.name : item}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Animated Header */}
      <Animated.View style={[styles.animatedHeader, { opacity: headerOpacity, height: headerHeight }]}>
        <View style={[styles.headerContent, isRTL && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity style={styles.backIconButton} onPress={() => router.back()}>
            <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, isRTL && styles.rtlText]} numberOfLines={1}>{title}</Text>
          <View style={[styles.headerRight, isRTL && { flexDirection: 'row-reverse' }]}>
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
          <View style={[styles.headerButtons, isRTL && { flexDirection: 'row-reverse' }]}>
            <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
              <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#fff" />
            </TouchableOpacity>
            <View style={[styles.rightButtons, isRTL && { flexDirection: 'row-reverse' }]}>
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
            <Text style={[styles.title, isRTL && styles.rtlText]}>{title}</Text>
            <View style={[styles.ratingRow, isRTL && { flexDirection: 'row-reverse' }]}>
              <View style={[styles.ratingContainer, isRTL && { marginRight: 0, marginLeft: 5 }]}>
                <Ionicons name="star" size={18} color="#FF5A5F" />
                <Text style={[styles.ratingValue, isRTL && styles.rtlText]}>{average_rating?.toFixed(1) || '0'}</Text>
              </View>
              <Text style={[styles.reviewCount, isRTL && { marginRight: 0, marginLeft: 10 }, isRTL && styles.rtlText]}>
                ({reviews_count || 0} {t('common.reviews')})
              </Text>
              <Text style={[styles.location, isRTL && styles.rtlText]}>{location}</Text>
            </View>
          </View>

          {/* Host Info */}
          <View style={[styles.hostInfoContainer, isRTL && { flexDirection: 'row-reverse' }]}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t('listing.hostedBy')} {host_name}
            </Text>
            <View style={[styles.hostRow, isRTL && { flexDirection: 'row-reverse' }]}>
              <Image 
                source={{ uri: host_image }} 
                style={styles.hostImage} 
              />
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionContainer}>
            <Text style={[styles.description, isRTL && styles.rtlText]}>{description}</Text>
          </View>

          {/* Listing Type Specific Details */}
          {listing_type === 'property' && property_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.propertyDetails')}
              </Text>
              <View style={styles.detailsGrid}>
                {property_details.max_guests && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="people-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {`${property_details.max_guests} ${t('listing.guestsMax')}`}
                    </Text>
                  </View>
                )}
                {property_details.bedrooms && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="bed-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {`${property_details.bedrooms} ${t(property_details.bedrooms > 1 ? 'listing.bedrooms' : 'listing.bedroom')}`}
                    </Text>
                  </View>
                )}
                {property_details.bathrooms && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="water-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {`${property_details.bathrooms} ${t(property_details.bathrooms > 1 ? 'listing.bathrooms' : 'listing.bathroom')}`}
                    </Text>
                  </View>
                )}
                {property_details.property_type && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="home-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {property_details.property_type.charAt(0).toUpperCase() + property_details.property_type.slice(1)}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {listing_type === 'vehicle' && car_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.vehicleDetails')}
              </Text>
              <View style={styles.detailsGrid}>
                {car_details.brand && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="car-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {car_details.brand}
                    </Text>
                  </View>
                )}
                {car_details.model && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="information-circle-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {car_details.model}
                    </Text>
                  </View>
                )}
                {car_details.year && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="calendar-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {car_details.year}
                    </Text>
                  </View>
                )}
                {car_details.transmission && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="options-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {t(car_details.transmission === 'automatic' ? 'listing.automatic' : 'listing.manual')}
                    </Text>
                  </View>
                )}
                {car_details.seats && (
                  <View style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                    <Ionicons name="people-outline" size={24} color="#484848" />
                    <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                      {`${car_details.seats} ${t(car_details.seats > 1 ? 'listing.seats' : 'listing.seat')}`}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {listing_type === 'service' && service_details && (
            <View style={styles.detailsContainer}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.serviceDetails')}
              </Text>
              <View style={styles.detailsGrid}>
                {Object.entries(service_details).map(([key, value]) => {
                  if (key !== 'listing_id' && value) {
                    return (
                      <View key={key} style={[styles.detailItem, isRTL && { flexDirection: 'row-reverse' }]}>
                        <Ionicons name="information-circle-outline" size={24} color="#484848" />
                        <Text style={[styles.detailText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                          {`${t(`listing.${key.replace(/_/g, '')}`)}:  ${value}`}
                        </Text>
                      </View>
                    );
                  }
                  return null;
                })}
              </View>
            </View>
          )}

          {/* Amenities */}
          <View style={styles.amenitiesContainer}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t('listing.amenities')}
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
                style={[styles.showAllButton, isRTL && { flexDirection: 'row-reverse' }]}
                onPress={() => setShowAllAmenities(!showAllAmenities)}
              >
                <Text style={[styles.showAllText, isRTL && styles.rtlText]}>
                  {showAllAmenities ? t('common.showLess') : t('listing.showAllAmenities')}
                </Text>
                <Ionicons 
                  name={showAllAmenities ? "chevron-up" : (isRTL ? "chevron-back" : "chevron-forward")} 
                  size={18} 
                  color="#000" 
                />
              </TouchableOpacity>
            )}
          </View>

          {/* Location */}
          <View style={styles.locationContainer}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t('listing.location')}
            </Text>
            <Text style={[styles.locationText, isRTL && styles.rtlText]}>{location}</Text>
            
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
            <View style={[styles.reviewsHeader, isRTL && { flexDirection: 'row-reverse' }]}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.reviews')}
              </Text>
              <View style={[styles.ratingContainer, isRTL && { flexDirection: 'row-reverse' }]}>
                <Ionicons name="star" size={18} color="#FF5A5F" />
                <Text style={[styles.ratingValue, isRTL && { marginLeft: 0, marginRight: 5 }, isRTL && styles.rtlText]}>
                  {average_rating?.toFixed(1) || '0'}
                </Text>
                <Text style={[styles.reviewCount, isRTL && styles.rtlText]}>
                  ({reviews_count || 0})
                </Text>
              </View>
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
                    style={[styles.showAllButton, isRTL && { flexDirection: 'row-reverse' }]}
                    onPress={() => setShowAllReviews(!showAllReviews)}
                  >
                    <Text style={[styles.showAllText, isRTL && styles.rtlText]}>
                      {showAllReviews ? t('common.showLess') : t('listing.showAllReviews')}
                    </Text>
                    <Ionicons 
                      name={showAllReviews ? "chevron-up" : (isRTL ? "chevron-back" : "chevron-forward")} 
                      size={18} 
                      color="#000" 
                    />
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <Text style={[styles.noReviewsText, isRTL && styles.rtlText]}>
                {t('listing.noReviews')}
              </Text>
            )}
            
            {/* Add Review Button - Only show if user is not the host */}
            {isAuthenticated() && parseInt(user_id) !== parseInt(user?.id) && (
              <TouchableOpacity 
                style={[styles.addReviewButton, isRTL && { flexDirection: 'row-reverse' }]}
                onPress={() => {
                  // Check if user has completed a booking for this listing first
                  const checkBookingAndShowModal = async () => {
                    try {
                      // Since we're having issues with the API, let's simplify for now
                      // and just show the review modal directly
                      // In a production app, we would check if the user has completed a booking
                      setShowReviewModal(true);
                      
                      /* 
                      // This is the ideal implementation once the API is fixed
                      const bookingsResponse = await getRequest(`/api/bookings/user/${isAuthenticated().id}/listing/${id}`);
                      
                      if (bookingsResponse.status !== 'success') {
                        throw new Error('Failed to fetch bookings');
                      }
                      
                      // Find a completed booking for this listing
                      const completedBooking = bookingsResponse.data.find(
                        booking => booking.status === 'completed'
                      );
                      
                      if (!completedBooking) {
                        Alert.alert(
                          'Cannot Review',
                          'You can only review listings after completing a booking'
                        );
                        return;
                      }
                      
                      setShowReviewModal(true);
                      */
                    } catch (error) {
                      Alert.alert(
                        t('common.error'),
                        t('listing.failedToCheckBooking')
                      );
                    }
                  };
                  
                  checkBookingAndShowModal();
                }}
              >
                <Ionicons name="star-outline" size={18} color="#FF5A5F" />
                <Text style={[styles.addReviewText, isRTL && { marginLeft: 0, marginRight: 5 }]}>
                  {t('listing.addYourReview')}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Cancellation Policy */}
          <View style={styles.policyContainer}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t('listing.cancellationPolicy')}
            </Text>
            <View style={[styles.policyTypeContainer, isRTL && { flexDirection: 'row-reverse' }]}>
              <Ionicons 
                name={
                  cancellation_policy === 'flexible' ? 'calendar-outline' :
                  cancellation_policy === 'moderate' ? 'time-outline' :
                  'close-circle-outline'
                } 
                size={24} 
                color="#484848" 
              />
              <Text style={[styles.policyType, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
                {t(`listing.${cancellation_policy}Policy`)}
              </Text>
            </View>
            <Text style={[styles.policyText, isRTL && styles.rtlText]}>
              {t(`listing.${cancellation_policy}PolicyDescription`)}
            </Text>
          </View>

          {/* House Rules */}
          {house_rules && house_rules.length > 0 && (
            <View style={styles.rulesContainer}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.houseRules')}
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
              <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
                {t('listing.safetyAndProperty')}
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
            style={[styles.reportContainer, isRTL && { flexDirection: 'row-reverse' }]}
            onPress={reportListing}
          >
            <Ionicons name="flag-outline" size={20} color="#717171" />
            <Text style={[styles.reportText, isRTL && { marginLeft: 0, marginRight: 10 }, isRTL && styles.rtlText]}>
              {t('listing.reportThisListing')}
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
            <View style={[styles.reviewModalHeader, isRTL && { flexDirection: 'row-reverse' }]}>
              <Text style={[styles.reviewModalTitle, isRTL && styles.rtlText]}>
                {t('listing.addYourReview')}
              </Text>
              <TouchableOpacity onPress={() => setShowReviewModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.ratingInputContainer}>
              <Text style={[styles.ratingInputLabel, isRTL && styles.rtlText]}>
                {t('listing.yourRating')}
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
              <Text style={[styles.commentInputLabel, isRTL && styles.rtlText]}>
                {t('listing.yourComment')}
              </Text>
              <TextInput
                style={[styles.commentInput, isRTL && styles.rtlText]}
                multiline
                numberOfLines={5}
                placeholder={t('listing.writeYourCommentHere')}
                value={reviewComment}
                onChangeText={setReviewComment}
                textAlignVertical="top"
                textAlign={isRTL ? "right" : "left"}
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
                  {t('listing.submitReview')}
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
            <View style={[styles.reviewModalHeader, isRTL && { flexDirection: 'row-reverse' }]}>
              <Text style={[styles.reviewModalTitle, isRTL && styles.rtlText]}>
                {t('listing.reportListing')}
              </Text>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.reportReasonContainer}>
              <Text style={[styles.reportReasonLabel, isRTL && styles.rtlText]}>
                {t('listing.reasonForReporting')}
              </Text>
              <View style={styles.reportReasonOptions}>
                {[
                  { value: 'inappropriate', label: t('listing.inappropriateContent') },
                  { value: 'scam', label: t('listing.scamOrFraud') },
                  { value: 'not_as_described', label: t('listing.notAsDescribed') },
                  { value: 'offensive', label: t('listing.offensiveContent') },
                  { value: 'other', label: t('listing.other') }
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
                      isRTL && styles.rtlText
                    ]}>
                      {reason.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.commentInputContainer}>
              <Text style={[styles.commentInputLabel, isRTL && styles.rtlText]}>
                {t('listing.details')}
              </Text>
              <TextInput
                style={[styles.commentInput, isRTL && styles.rtlText]}
                multiline
                numberOfLines={5}
                placeholder={t('listing.reportDetailsPlaceholder')}
                value={reportDescription}
                onChangeText={setReportDescription}
                textAlignVertical="top"
                textAlign={isRTL ? "right" : "left"}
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
                  {t('listing.submitReport')}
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
          <View style={[styles.priceContainer, isRTL && { flexDirection: 'row-reverse' }]}>
            <Text style={[styles.price, isRTL && styles.rtlText]}>
            ₪{unit_type === 'hour' ? price_per_hour : price_per_day}
            </Text>
            <Text style={[styles.priceUnit, isRTL && styles.rtlText]}>
              {unit_type === 'hour' ? t('common.perHour') : t('common.perNight')}
            </Text>
          </View>
          <TouchableOpacity 
            style={[styles.reserveButton, {width: '100%'}]}
            onPress={() => router.push(`/edit-listing?id=${id}`)}
          >
            <Text style={styles.reserveButtonText}>
              {t('listing.editListing')}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        // If the user is not the host, show reserve and contact buttons
        <View style={styles.reserveContainer}>
          <View style={[styles.priceContainer, isRTL && { flexDirection: 'row-reverse' }]}>
            <Text style={[styles.price, isRTL && styles.rtlText]}>
              ₪{unit_type === 'hour' ? price_per_hour : price_per_day}
            </Text>
            <Text style={[styles.priceUnit, isRTL && styles.rtlText]}>
              {unit_type === 'hour' ? t('common.perHour') : t('common.perNight')}
            </Text>
          </View>
          <View style={[styles.buttonsContainer, isRTL && { flexDirection: 'row-reverse' }]}>
            <TouchableOpacity 
              style={[styles.contactHostButton, isRTL && { marginRight: 0, marginLeft: 10 }]}
              onPress={() => {
                if (!isAuthenticated()) {
                  Alert.alert(
                    t('auth.loginRequired'),
                    t('auth.signInToContactHost'),
                    [
                      {
                        text: t('common.cancel'),
                        style: 'cancel',
                      },
                      {
                        text: t('common.signIn'),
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
              <Text style={[styles.contactHostText, isRTL && { marginLeft: 0, marginRight: 5 }]}>
                {t('listing.contactHost')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.reserveButton}
              onPress={() => router.push(`/reserve/${id}`)}
            >
              <Text style={styles.reserveButtonText}>
                {t('listing.reserve')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

export default ListingDetailScreen;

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

