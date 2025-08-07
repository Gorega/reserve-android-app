import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRequest } from '../../utils/api';

export default function TodayScreen() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState('today');
  const [todayReservations, setTodayReservations] = useState([]);
  const [upcomingReservations, setUpcomingReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      // Fetch today's reservations
      try {
        const todayResponse = await getRequest('/api/hosts/reservations/today');
        if (todayResponse.status === 'success') {
          setTodayReservations(todayResponse.data);
        } else {
          console.warn('Failed to fetch today reservations:', todayResponse.message);
          setTodayReservations([]);
        }
      } catch (todayError) {
        console.error('Error fetching today reservations:', todayError);
        setTodayReservations([]);
      }

      // Fetch upcoming reservations
      try {
        const upcomingResponse = await getRequest('/api/hosts/reservations/upcoming');
        if (upcomingResponse.status === 'success') {
          setUpcomingReservations(upcomingResponse.data);
        } else {
          console.warn('Failed to fetch upcoming reservations:', upcomingResponse.message);
          setUpcomingReservations([]);
        }
      } catch (upcomingError) {
        console.error('Error fetching upcoming reservations:', upcomingError);
        setUpcomingReservations([]);
      }
    } catch (error) {
      console.error('Error in fetchReservations:', error);
      // Set empty arrays to prevent undefined errors
      setTodayReservations([]);
      setUpcomingReservations([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReservations();
  };

  const renderReservationItem = ({ item }) => (
    <View style={styles.reservationCard}>
      <View style={[styles.cardHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={[styles.guestInfo, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {item.guest.profile_image ? (
            <Image
              source={{ uri: item.guest.profile_image }}
              style={styles.guestImage}
            />
          ) : (
            <View style={[styles.guestImage, styles.guestImagePlaceholder]}>
              <Text style={styles.guestInitials}>
                {item.guest.name.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <View style={[styles.guestDetails, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>
            <Text style={[styles.guestName, { textAlign: isRTL ? 'right' : 'left' }]}>{item.guest.name}</Text>
            <Text style={[styles.bookingId, { textAlign: isRTL ? 'right' : 'left' }]}>{t('reservations.bookingId')} #{item.booking_id}</Text>
          </View>
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
            <Text style={styles.statusText}>{formatStatus(item.status)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.listingInfo, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Image
          source={{ uri: item.listing.primary_image }}
          style={styles.listingImage}
        />
        <View style={[styles.listingDetails, { marginLeft: isRTL ? 0 : 15, marginRight: isRTL ? 15 : 0 }]}>
          <Text style={[styles.listingName, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
            {item.listing.title}
          </Text>
          <Text style={[styles.listingLocation, { textAlign: isRTL ? 'right' : 'left' }]}>
            {item.listing.location}
          </Text>
        </View>
      </View>

      <View style={styles.reservationDetails}>
        <View style={[styles.detailRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="calendar-outline" size={18} color="#717171" />
          <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0, textAlign: isRTL ? 'right' : 'left' }]}>
            {formatDateRange(item.check_in_date, item.check_out_date)}
          </Text>
        </View>
        <View style={[styles.detailRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="people-outline" size={18} color="#717171" />
          <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0, textAlign: isRTL ? 'right' : 'left' }]}>
            {item.guests} {t('reservations.guests', { count: item.guests })}
          </Text>
        </View>
        <View style={[styles.detailRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="cash-outline" size={18} color="#717171" />
          <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0, textAlign: isRTL ? 'right' : 'left' }]}>
            ${typeof item.total_price === 'number' 
              ? item.total_price.toFixed(2) 
              : parseFloat(item.total_price).toFixed(2) || item.total_price}
          </Text>
        </View>
      </View>

      <View style={[styles.actionButtons, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity style={[styles.actionButton, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="chatbubble-outline" size={18} color="#FF5A5F" />
          <Text style={[styles.actionButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>{t('reservations.message')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Ionicons name="information-circle-outline" size={18} color="#FF5A5F" />
          <Text style={[styles.actionButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>{t('reservations.details')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const formatStatus = (status) => {
    switch (status) {
      case 'confirmed':
        return t('reservations.status.confirmed');
      case 'checked_in':
        return t('reservations.status.checkedIn');
      case 'completed':
        return t('reservations.status.completed');
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed':
        return styles.statusConfirmed;
      case 'checked_in':
        return styles.statusCheckedIn;
      case 'completed':
        return styles.statusCompleted;
      default:
        return {};
    }
  };

  const formatDateRange = (checkIn, checkOut) => {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    const options = { month: 'short', day: 'numeric' };
    return `${checkInDate.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', options)} - ${checkOutDate.toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', options)}`;
  };

  const EmptyState = ({ message }) => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={60} color="#DDDDDD" />
      <Text style={[styles.emptyText, { textAlign: 'center' }]}>{message}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>{t('reservations.title')}</Text>
        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={24} color="#484848" />
        </TouchableOpacity>
      </View>
      
      {/* Tab Selector */}
      <View style={[styles.tabSelector, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'today' && styles.activeTab]}
          onPress={() => setActiveTab('today')}
        >
          <Text style={[styles.tabText, activeTab === 'today' && styles.activeTabText]}>
            {t('reservations.today')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text style={[styles.tabText, activeTab === 'upcoming' && styles.activeTabText]}>
            {t('reservations.upcoming')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Reservation Lists */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : (
        <>
          {activeTab === 'today' && (
            todayReservations.length > 0 ? (
              <FlatList
                data={todayReservations}
                renderItem={renderReservationItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
              />
            ) : (
              <ScrollView
                contentContainerStyle={styles.emptyStateContainer}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
              >
                <EmptyState message={t('reservations.noTodayReservations')} />
              </ScrollView>
            )
          )}
          
          {activeTab === 'upcoming' && (
            upcomingReservations.length > 0 ? (
              <FlatList
                data={upcomingReservations}
                renderItem={renderReservationItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContainer}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
              />
            ) : (
              <ScrollView
                contentContainerStyle={styles.emptyStateContainer}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
              >
                <EmptyState message={t('reservations.noUpcomingReservations')} />
              </ScrollView>
            )
          )}
        </>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848',
  },
  headerButton: {
    padding: 5,
  },
  tabSelector: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF5A5F',
  },
  tabText: {
    fontSize: 16,
    color: '#717171',
  },
  activeTabText: {
    color: '#FF5A5F',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
  },
  emptyStateContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
  },
  reservationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  guestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  guestImagePlaceholder: {
    backgroundColor: '#FF5A5F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestInitials: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  guestDetails: {
    marginLeft: 10,
  },
  guestName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
  },
  bookingId: {
    fontSize: 12,
    color: '#717171',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor: '#EBEBEB',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusConfirmed: {
    backgroundColor: '#E8F4F5',
  },
  statusCheckedIn: {
    backgroundColor: '#E8F5E9',
  },
  statusCompleted: {
    backgroundColor: '#F5F5F5',
  },
  listingInfo: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  listingImage: {
    width: 60,
    height: 60,
    borderRadius: 5,
  },
  listingDetails: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  listingName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#484848',
    marginBottom: 5,
  },
  listingLocation: {
    fontSize: 14,
    color: '#717171',
  },
  reservationDetails: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#484848',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  actionButtonText: {
    marginLeft: 5,
    color: '#FF5A5F',
    fontWeight: '500',
  },
}); 