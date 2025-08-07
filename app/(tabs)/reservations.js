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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRequest, postRequest } from '../../utils/api';

export default function ReservationsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isRTL, t, language } = useLanguage();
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
        setError(t('reservations.failedToLoad'));
      }
    } catch (error) {
      console.error('Error fetching reservations data:', error);
      setError(t('reservations.errorLoading'));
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
        t('reservations.confirmCancellation'),
        t('reservations.confirmCancellationMessage'),
        [
          {
            text: t('common.cancel'),
            style: 'cancel',
          },
          {
            text: t('common.confirm'),
            onPress: async () => {
              const response = await postRequest(`/api/bookings/${bookingId}/cancel`);
              
              if (response.status === 'success') {
                // Update the local state
                fetchReservations(); // Refresh the list
                Alert.alert(
                  t('reservations.cancelled'),
                  t('reservations.cancelledSuccessfully')
                );
              } else {
                Alert.alert(
                  t('common.error'),
                  t('reservations.failedToCancel')
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error cancelling reservation:', error);
      Alert.alert(
        t('common.error'),
        t('common.somethingWentWrong')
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
      
      return date.toLocaleString(language?.code === 'ar' ? 'ar-EG' : 'he-IL', options);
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
        <Text style={[styles.propertyTitle, isRTL && styles.rtlText]}>
          {item.listing_title}
        </Text>
        <Text style={[styles.propertyLocation, isRTL && styles.rtlText]}>
          {item.listing_location || ''}
        </Text>
        
        <View style={styles.divider} />
        
        <View style={[styles.dateContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          <View style={styles.dateItem}>
            <Text style={[styles.dateLabel, isRTL && styles.rtlText]}>{t('reservations.checkIn')}</Text>
            <Text style={[styles.dateValue, isRTL && styles.rtlText]}>
              {formatDateTime(item.start_datetime)}
            </Text>
          </View>
        </View>

        <View style={[styles.dateContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          <View style={styles.dateItem}>
            <Text style={[styles.dateLabel, isRTL && styles.rtlText]}>{t('reservations.checkOut')}</Text>
            <Text style={[styles.dateValue, isRTL && styles.rtlText]}>
              {formatDateTime(item.end_datetime)}
            </Text>
          </View>
        </View>
        
        <View style={[styles.priceContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          <Text style={[styles.priceLabel, isRTL && styles.rtlText]}>{t('reservations.totalPrice')}:</Text>
          <Text style={[styles.priceValue, isRTL && styles.rtlText]}>
            ₪{item.listing_unit_type === 'hour' ? parseFloat(item.price_per_hour).toFixed(2) : parseFloat(item.price_per_day).toFixed(2)}
          </Text>
        </View>
        
        <View style={[styles.bookingTypeContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          <Text style={[styles.bookingTypeLabel, isRTL && styles.rtlText]}>{t('reservations.bookingType')}:</Text>
          <Text style={[styles.bookingTypeValue, isRTL && styles.rtlText]}>
            {item.listing_unit_type === 'hour' ? t('reservations.hourly') : t('reservations.daily')}
          </Text>
        </View>
        
        <View style={styles.divider} />
        
        {item.status === 'cancelled' && (
          <View style={styles.cancellationContainer}>
            <Text style={[styles.cancellationText, isRTL && styles.rtlText]}>
              {t('reservations.cancelled')}: {item.cancellation_reason || t('reservations.noReasonProvided')}
            </Text>
          </View>
        )}
        
        <View style={[styles.actionsContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          {['pending', 'confirmed'].includes(item.status) && (
            <>
              <TouchableOpacity 
                style={[styles.messageButton, isRTL && { marginRight: 0, marginLeft: 10 }]}
                onPress={() => router.push('/messages')}
              >
                <Text style={styles.messageButtonText}>{t('reservations.messageHost')}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.detailsButton}
                onPress={() => router.push(`/reserve/confirm?bookingId=${item.id}&listingId=${item.listing_id}`)}
              >
                <Text style={styles.detailsButtonText}>{t('reservations.bookingDetails')}</Text>
              </TouchableOpacity>
            </>
          )}
          
          {item.status === 'pending' && (
            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => cancelReservation(item.id)}
            >
              <Text style={styles.cancelButtonText}>{t('reservations.cancelReservation')}</Text>
            </TouchableOpacity>
          )}
          
          {item.status === 'completed' && (
            <TouchableOpacity 
              style={styles.reviewButton}
              onPress={() => router.push(`/listing/${item.listing_id}?review=true`)}
            >
              <Text style={styles.reviewButtonText}>{t('reservations.addReview')}</Text>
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
      <Text style={[styles.emptyText, isRTL && styles.rtlText]}>
        {t('reservations.noReservations', {
          type: activeTab === 'upcoming' 
            ? t('reservations.upcoming') 
            : activeTab === 'past' 
              ? t('reservations.past') 
              : t('reservations.cancelled')
        })}
      </Text>
      {activeTab === 'upcoming' && (
        <TouchableOpacity 
          style={styles.exploreButton}
          onPress={() => router.push('/')}
        >
          <Text style={styles.exploreButtonText}>{t('reservations.exploreProperties')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // Not logged in view
  if (!isAuthenticated()) {
    return (
      <View style={styles.notLoggedInContainer}>
        <Image 
          source={require('../../assets/images/react-logo.png')} 
          style={styles.notLoggedInLogo} 
          resizeMode="contain"
        />
        <Text style={[styles.notLoggedInTitle, isRTL && styles.rtlText]}>
          {t('reservations.myReservations')}
        </Text>
        <Text style={[styles.notLoggedInSubtitle, isRTL && styles.rtlText]}>
          {t('reservations.signInToViewReservations')}
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={navigateToLogin}
        >
          <Text style={styles.loginButtonText}>
            {t('common.signIn')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>{t('reservations.myReservations')}</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, isRTL && { flexDirection: 'row-reverse' }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab, isRTL && { marginRight: 0, marginLeft: 20 }]}
          onPress={() => setActiveTab('upcoming')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'upcoming' && styles.activeTabText,
              isRTL && styles.rtlText,
            ]}>
            {t('reservations.upcoming')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'past' && styles.activeTab, isRTL && { marginRight: 0, marginLeft: 20 }]}
          onPress={() => setActiveTab('past')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'past' && styles.activeTabText,
              isRTL && styles.rtlText,
            ]}>
            {t('reservations.past')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cancelled' && styles.activeTab]}
          onPress={() => setActiveTab('cancelled')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'cancelled' && styles.activeTabText,
              isRTL && styles.rtlText,
            ]}>
            {t('reservations.cancelled')}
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
          <Text style={[styles.errorText, isRTL && styles.rtlText]}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchReservations}>
            <Text style={styles.retryButtonText}>
              {t('common.tryAgain')}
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