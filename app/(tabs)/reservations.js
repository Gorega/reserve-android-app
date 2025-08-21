import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';

// Helper function to get price from reservation with pricing_details support
const getPriceFromReservation = (item) => {
  // First check if the reservation has a total_price field
  if (item.total_price) {
    return parseFloat(item.total_price).toFixed(2);
  }
  
  // Check if pricing_details exists and has entries
  if (item.pricing_details && Array.isArray(item.pricing_details) && item.pricing_details.length > 0) {
    // Calculate based on the first pricing option
    const primaryPricing = item.pricing_details[0];
    return parseFloat(primaryPricing.price).toFixed(0);
  } else {
    // Fallback to legacy pricing fields
    if (item.listing_unit_type === 'hour' && item.price_per_hour) {
      return parseFloat(item.price_per_hour).toFixed(0);
    } else if (item.price_per_day) {
      return parseFloat(item.price_per_day).toFixed(0);
    } else if (item.price_per_half_night) {
      return parseFloat(item.price_per_half_night).toFixed(0);
    } else if (item.price) {
      // If there's a generic price field
      return parseFloat(item.price).toFixed(0);
    } else {
      return '0';
    }
  }
};

// Helper function to get price unit label based on reservation
const getPriceUnitLabel = (item,language) => {
  // Check if pricing_details exists and has entries
  if (item.pricing_details && Array.isArray(item.pricing_details) && item.pricing_details.length > 0) {
    const primaryPricing = item.pricing_details[0];
    const unitType = primaryPricing.unit_type;
    const duration = primaryPricing.duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 
        ? `${duration} ${translations[language].static.hours}` 
        : translations[language].static.hour;
    } else if (unitType === 'day') {
      return duration > 1 
        ? `${duration} ${translations[language].static.days}` 
        : translations[language].static.day;
    } else if (unitType === 'night') {
      return duration > 1 
        ? `${duration} ${translations[language].static.nights}` 
        :  translations[language].static.night;
    } else {
      return unitType;
    }
  } else {
    // Fallback to legacy pricing fields
    const unitType = item.unit_type || 'hour'; // Default to hour if unit_type is missing
    
    if (unitType === 'hour') {
      return translations[language].static.hour;
    } else if (unitType === 'day') {
      return translations[language].static.day;
    } else if (unitType === 'night') {
      return translations[language].static.night;
    } else {
      return unitType;
    }
  }
};

export default function ReservationsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isRTL, language } = useLanguage();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch reservations data
  const fetchReservations = async () => {
    try {
      setLoading(true);
      // Get all bookings from API
      const response = await getRequest('/api/bookings');
      
      if (response.status === 'success') {
        // Set reservations from the data array in the response
        setReservations(response.data || []);
        setError(null);
      } else {
        setError('Failed to load reservations');
      }
    } catch (error) {
      console.error('Error fetching reservations data:', error);
      setError('Error loading reservations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (isAuthenticated()) {
      fetchReservations();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchReservations();
  };

  // Cancel a reservation
  const cancelReservation = async (bookingId) => {
    try {
      // Confirm cancellation
      Alert.alert(
        translations[language].static.confirmCancellation,
        translations[language].static.areYouSureYouWantToCancelThisReservation,
        [
          {
            text: translations[language].static.cancel,
            style: 'cancel',
          },
          {
            text: 'Confirm',
            onPress: async () => {
              const response = await postRequest(`/api/bookings/${bookingId}/cancel`);
              
              if (response.status === 'success') {
                // Update the local state
                fetchReservations(); // Refresh the list
                Alert.alert(
                  translations[language].static.canceled,
                  translations[language].static.yourReservationHasBeenCancelledSuccessfully
                );
              } else {
                Alert.alert(
                  translations[language].static.error,
                  translations[language].static.failedToCancelReservation
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      Alert.alert(
        translations[language].static.error,
        translations[language].static.somethingWentWrong
      );
    }
  };

  // Navigate to listing details
  const navigateToListing = (listingId) => {
    router.push(`/listing/${listingId}`);
  };

  // Navigate to login screen
  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  // Filter reservations based on active tab
  const filteredReservations = () => {
    if (!reservations || reservations.length === 0) return [];
    
    switch (activeTab) {
      case 'upcoming':
        return reservations.filter(booking => 
          ['pending', 'confirmed'].includes(booking.status));
      case 'past':
        return reservations.filter(booking => 
          ['completed'].includes(booking.status));
      case 'cancelled':
        return reservations.filter(booking => 
          ['cancelled'].includes(booking.status));
      default:
        return [];
    }
  };

  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
  
    const date = new Date(dateTimeString);
    
    // Use different date formatting based on language
    if (isRTL) {
      // Arabic/Hebrew date format
      const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      };
      
      return date.toLocaleString(language === 'ar' ? 'ar-EG' : 'he-IL', options);
    } else {
      // English date format
    return date.toLocaleString('en-US', {
        weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
        hour12: true
    });
    }
  };

  const renderReservationItem = ({ item }) => (
    <Pressable 
      style={styles.reservationCard}
      onPress={() => navigateToListing(item.listing_id)}
    >
      {/* Property Image */}
      <Image 
        source={{ uri: item.listing_cover_photo || 'https://via.placeholder.com/300?text=No+Image' }} 
        style={styles.propertyImage} 
      />
      
      {/* Reservation Details */}
      <View style={styles.reservationDetails}>
        <Text style={[styles.propertyTitle]}>
          {item.listing_title}
        </Text>
        <Text style={[styles.propertyLocation]}>
          {item.listing_location || ''}
        </Text>
        
        <View style={styles.divider} />
        
        <View style={[styles.dateContainer]}>
          <View style={styles.dateItem}>
            <Text style={[styles.dateLabel]}>{translations[language].static.checkIn}</Text>
            <Text style={[styles.dateValue]}>
              {formatDateTime(item.start_datetime)}
            </Text>
          </View>
        </View>

        <View style={[styles.dateContainer]}>
          <View style={styles.dateItem}>
            <Text style={[styles.dateLabel]}>{translations[language].static.checkOut}</Text>
            <Text style={[styles.dateValue]}>
              {formatDateTime(item.end_datetime)}
            </Text>
          </View>
        </View>
        
        <View style={[styles.priceContainer]}>
          <Text style={[styles.priceLabel]}>{translations[language].static.totalPrice}:</Text>
          <Text style={[styles.priceValue]}>
            ₪{getPriceFromReservation(item)} / {getPriceUnitLabel(item,language)}
          </Text>
        </View>
        
        {/* <View style={[styles.bookingTypeContainer]}>
          <Text style={[styles.bookingTypeLabel]}>{translations[language].static.bookingType}:</Text>
          <Text style={[styles.bookingTypeValue]}>
            {item.listing_unit_type === 'hour' ? translations[language].static.hourly : translations[language].static.daily}
          </Text>
        </View> */}
        
        <View style={styles.divider} />
        
        {item.status === 'cancelled' && (
          <View style={styles.cancellationContainer}>
            <Text style={[styles.cancellationText]}>
              {translations[language].static.cancelled}: {item.cancellation_reason || translations[language].static.noReasonProvided}
            </Text>
          </View>
        )}
        
        <View style={[styles.actionsContainer]}>
          {['pending', 'confirmed'].includes(item.status) && (
            <>
              <TouchableOpacity 
                style={[styles.messageButton]}
                onPress={() => router.push('/messages')}
              >
                <Text style={styles.messageButtonText}>{translations[language].static.messageHost}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.detailsButton}
                onPress={() => router.push(`/reserve/confirm?bookingId=${item.id}&listingId=${item.listing_id}`)}
              >
                <Text style={styles.detailsButtonText}>{translations[language].static.bookingDetails}</Text>
              </TouchableOpacity>
            </>
          )}
          
          {item.status === 'pending' && (
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => cancelReservation(item.id)}
            >
              <Text style={styles.cancelButtonText}>{translations[language].static.cancelReservation}</Text>
            </TouchableOpacity>
          )}
          
          {item.status === 'completed' && (
            <TouchableOpacity 
              style={styles.reviewButton}
              onPress={() => router.push(`/listing/${item.listing_id}?review=true`)}
            >
              <Text style={styles.reviewButtonText}>{translations[language].static.addReview}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Pressable>
  );

  // Empty state component
  const EmptyReservations = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={80} color="#DDDDDD" />
      <Text style={[styles.emptyText]}>
        {activeTab === 'upcoming' 
          ? translations[language].static.noUpcomingReservations 
          : activeTab === 'past' 
            ? translations[language].static.noPastReservations 
            : translations[language].static.noCancelledReservations}
      </Text>
      {activeTab === 'upcoming' && (
        <TouchableOpacity 
          style={styles.exploreButton}
          onPress={() => router.push('/')}
        >
          <Text style={styles.exploreButtonText}>{translations[language].static.exploreProperties}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // Not logged in view
  if (!isAuthenticated()) {
    return (
      <View style={styles.notLoggedInContainer}>
        <Image 
          source={require('../../assets/images/logo.png')} 
          style={styles.notLoggedInLogo} 
          resizeMode="contain"
        />
        <Text style={[styles.notLoggedInTitle]}>
          {translations[language].static.myReservations}
        </Text>
        <Text style={[styles.notLoggedInSubtitle]}>
          {translations[language].static.signInToViewYourReservations}
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={navigateToLogin}
        >
          <Text style={styles.loginButtonText}>
            {translations[language].static.signIn}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle]}>{translations[language].static.myReservations}</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'upcoming' && styles.activeTabText
            ]}>
            {translations[language].static.upcoming}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'past' && styles.activeTabText
            ]}>
            {translations[language].static.past}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cancelled' && styles.activeTab]}
          onPress={() => setActiveTab('cancelled')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'cancelled' && styles.activeTabText
            ]}>
            {translations[language].static.cancelled}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Reservations List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={50} color="#FF5A5F" />
          <Text style={[styles.errorText]}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchReservations}>
            <Text style={styles.retryButtonText}>
              {translations[language].static.tryAgain}
            </Text>
          </TouchableOpacity>
        </View>
      ) : filteredReservations().length === 0 ? (
        <EmptyReservations />
      ) : (
        <FlatList
          data={filteredReservations()}
          renderItem={renderReservationItem}
          keyExtractor={(item) => `reservation-${item.id}`}
          contentContainerStyle={styles.reservationsContainer}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  tab: {
    paddingVertical: 15,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#000',
  },
  tabText: {
    fontSize: 16,
    color: '#717171',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '500',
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
  retryButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  reservationsContainer: {
    padding: 20,
  },
  reservationCard: {
    marginBottom: 25,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  propertyImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  reservationDetails: {
    padding: 15,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  propertyLocation: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#EBEBEB',
    marginVertical: 15,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateItem: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  hostContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  hostImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  hostName: {
    fontSize: 14,
    fontWeight: '500',
  },
  cancellationContainer: {
    backgroundColor: '#FFF1F1',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  cancellationText: {
    color: '#FF5A5F',
    fontSize: 14,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap:10
  },
  messageButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 8,
    paddingVertical: 10,
    marginRight: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  messageButtonText: {
    color: '#000000',
    fontWeight: '500',
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  detailsButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  reviewButton: {
    flex: 1,
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  reviewButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#717171',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  exploreButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  notLoggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  notLoggedInLogo: {
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  notLoggedInTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  notLoggedInSubtitle: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  loginButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  priceLabel: {
    fontSize: 14,
    color: '#717171',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  bookingTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  bookingTypeLabel: {
    fontSize: 14,
    color: '#717171',
  },
  bookingTypeValue: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 