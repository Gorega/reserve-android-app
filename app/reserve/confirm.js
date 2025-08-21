import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';

export default function ConfirmScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { isRTL, language } = useLanguage();
  
  const [loading, setLoading] = useState(false);
  const [listing, setListing] = useState(null);
  const [selectedPaymentLocation, setSelectedPaymentLocation] = useState(null);
  const [paymentLocations, setPaymentLocations] = useState([]);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocationDetails, setSelectedLocationDetails] = useState(null);
  
  // Parse params
  const listingId = params.listingId;
  const startDate = new Date(params.startDate);
  const endDate = new Date(params.endDate);
  const totalPrice = parseFloat(params.totalPrice);
  const basePrice = parseFloat(params.basePrice);
  const confirmationFee = parseFloat(params.confirmationFee);
  const duration = parseInt(params.duration);
  const unitType = params.unitType;
  
  // Parse payment method if it exists
  let paymentMethod = params.paymentMethod === 'cash' ? 'cash' : JSON.parse(params.paymentMethod || '{}');
  
  // Parse payment locations if they exist
  useEffect(() => {
    if (params.paymentLocations) {
      try {
        const parsedLocations = JSON.parse(params.paymentLocations);
        setPaymentLocations(parsedLocations);
        
        // Set the first location as selected if using cash payment
        if (parsedLocations.length > 0 && paymentMethod === 'cash' && !selectedPaymentLocation) {
          setSelectedPaymentLocation(parsedLocations[0].id);
          setSelectedLocationDetails(parsedLocations[0]);
        }
      } catch (error) {
        console.error('Error parsing payment locations:', error);
      }
    }
  }, [params.paymentLocations, paymentMethod]);
  
  // Fetch listing details for additional information
  useEffect(() => {
    const fetchListingDetails = async () => {
      try {
        const response = await getRequest(`/api/listings/${listingId}`);
        if (response.status === 'success') {
          setListing(response.data);
        }
      } catch (error) {
        console.error('Error fetching listing details:', error);
      }
    };

    if (listingId) {
      fetchListingDetails();
    }
  }, [listingId]);

  // Fetch cancellation policy details
  useEffect(() => {
    const fetchCancellationPolicy = async () => {
      if (listing && listing.cancellation_policy) {
        try {
          const response = await getRequest(`/api/cancellation-policies/name/${listing.cancellation_policy}`);
          if (response.status === 'success') {
            setListing(prev => ({
              ...prev,
              cancellation_policy_details: response.data
            }));
          }
        } catch (error) {
          console.error('Error fetching cancellation policy:', error);
        }
      }
    };

    if (listing) {
      fetchCancellationPolicy();
    }
  }, [listing]);
  
  const handleConfirm = async () => {
    setLoading(true);
    
    try {
      // Ensure start date is before end date
      if (startDate >= endDate) {
        Alert.alert(
          translations[language].static.invalidDates,
          translations[language].static.startDateBeforeEndDate,
          [{ text: translations[language].static.ok }]
        );
        setLoading(false);
        return;
      }
      
      // For cash payment, ensure a payment location is selected
      if (paymentMethod === 'cash' && !selectedPaymentLocation && paymentLocations.length > 0) {
        Alert.alert(
          translations[language].static.paymentLocationRequired,
          translations[language].static.pleaseSelectPaymentLocation,
          [{ text: translations[language].static.ok }]
        );
        setLoading(false);
        return;
      }
      
      // Prepare booking data
      const bookingData = {
        listing_id: parseInt(listingId),
        start_datetime: startDate.toISOString(),
        end_datetime: endDate.toISOString(),
        booking_type: unitType === 'hour' ? 'hourly' : 'daily',
        guests_count: 1, // This could be passed from previous screens
        total_price: parseFloat(totalPrice),
        notes: 'Booked via mobile app'
      };
            
      // Create booking
      try {
        const bookingResponse = await postRequest('/api/bookings', bookingData);
        
        if (bookingResponse && bookingResponse.status === 'success') {
          // Create payment
          const paymentData = {
            booking_id: bookingResponse.data.id,
            method: typeof paymentMethod === 'string' ? paymentMethod : paymentMethod.type,
            payment_location_id: selectedPaymentLocation
          };
          
          const paymentResponse = await postRequest('/api/payments', paymentData);
          
          if (paymentResponse && paymentResponse.status === 'success') {
            // Show success message
            Alert.alert(
              translations[language].static.bookingConfirmed,
              paymentMethod === 'cash' 
                ? translations[language].static.yourReservationHasBeenBookedPleasePayTheConfirmationFeeAtTheSelectedLocationWithin12Hours
                : translations[language].static.yourReservationHasBeenSuccessfullyBookedAndConfirmationFeePaid,
              [
                {
                  text: translations[language].static.viewReservations,
                  onPress: () => router.push('/(tabs)/reservations'),
                },
              ]
            );
            
            // Navigate to reservations tab
            setTimeout(() => {
              router.push('/(tabs)/reservations');
            }, 1000);
          } else {
            throw new Error(paymentResponse?.message || translations[language].static.failedToCreatePayment);
          }
        } else {
          throw new Error(bookingResponse?.message || translations[language].static.failedToCreateBooking);
        }
      } catch (apiError) {
        console.error('API error creating booking:', apiError);
        
        // Check if it's a validation error
        if (apiError.message && apiError.message.includes('validation')) {
          Alert.alert(
            translations[language].static.validationError,
            translations[language].static.pleaseCheckYourBookingDetailsAndTryAgain,
            [{ text: translations[language].static.ok }]
          );
        } else {
          // General error
          Alert.alert(
            translations[language].static.bookingFailed,
            translations[language].static.thereWasAnErrorCreatingYourBookingPleaseTryAgainLater,
            [{ text: translations[language].static.ok }]
          );
        }
      }
    } catch (error) {
      console.error('Error in handleConfirm:', error);
      Alert.alert(
        translations[language].static.bookingFailed,
        translations[language].static.thereWasAnErrorProcessingYourBookingPleaseCheckYourConnectionAndTryAgainLater,
        [{ text: translations[language].static.ok }]
      );
    } finally {
      setLoading(false);
    }
  };
  
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };
  
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  // Helper function to get appropriate price label based on unit type and duration
  const getPriceLabel = (unitType, duration) => {
    if (unitType === 'hour') {
      return duration > 1 ? translations[language].static.hours : translations[language].static.hour;
    } else if (unitType === 'day') {
      return duration > 1 ? translations[language].static.days : translations[language].static.day;
    } else if (unitType === 'night') {
      return duration > 1 ? translations[language].static.nights : translations[language].static.night;
    } else {
      return unitType;
    }
  };
  
  const renderPaymentMethod = () => {
    if (paymentMethod === 'cash') {
      return (
        <View style={[styles.paymentMethodContainer]}>
          <Ionicons name="cash-outline" size={24} color="#000" />
          <View style={[styles.paymentMethodDetails]}>
            <Text style={[styles.paymentMethodTitle]}>{translations[language].static.cashPayment}</Text>
            <Text style={[styles.paymentMethodSubtitle]}>{translations[language].static.payConfirmationFeeAtLocation}</Text>
          </View>
        </View>
      );
    } else {
      return (
        <View style={[styles.paymentMethodContainer]}>
          <Ionicons name="card-outline" size={24} color="#000" />
          <View style={[styles.paymentMethodDetails]}>
            <Text style={styles.paymentMethodTitle}>
              {paymentMethod.brand} •••• {paymentMethod.last4}
              </Text>
            <Text style={styles.paymentMethodSubtitle}>
              {translations[language].static.expires} {paymentMethod.expMonth}/{paymentMethod.expYear}
            </Text>
          </View>
        </View>
      );
    }
  };
  
  const renderPaymentLocations = () => {
    if (paymentMethod !== 'cash' || paymentLocations.length === 0) {
      return null;
    }
    
    return (
      <View style={styles.card}>
        <Text style={[styles.cardTitle]}>{translations[language].static.paymentLocation}</Text>
        
        <TouchableOpacity 
          style={[styles.locationSelector]}
          onPress={() => setShowLocationModal(true)}
        >
          {selectedLocationDetails ? (
            <View style={styles.selectedLocation}>
              <Text style={styles.selectedLocationName}>{selectedLocationDetails.name}</Text>
              <Text style={styles.selectedLocationAddress}>{selectedLocationDetails.address}</Text>
              {selectedLocationDetails.working_hours && (
                <Text style={[styles.selectedLocationHours]}>{translations[language].static.hours}: {selectedLocationDetails.working_hours}</Text>
              )}
            </View>
          ) : (
            <Text style={[styles.locationPlaceholder]}>{translations[language].static.selectAPaymentLocation}</Text>
          )}
          <Ionicons name="chevron-down" size={20} color="#717171" />
        </TouchableOpacity>
        
        <Text style={[styles.locationNote]}>
          {translations[language].static.paymentLocationNote}
        </Text>
      </View>
    );
  };
  
  // Filter locations based on search query
  const filteredLocations = paymentLocations.filter(location => 
    location.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    location.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle]}>{translations[language].static.reviewYourReservation}</Text>
          
          <View style={styles.card}>
            <Text style={[styles.cardTitle]}>{translations[language].static.tripDetails}</Text>
            
                          <View style={[styles.detailRow]}>
                <Text style={[styles.detailLabel]}>{translations[language].static.dates}</Text>
              <Text style={styles.detailValue}>
                <Text>{formatDate(startDate)}</Text>
                {startDate.toDateString() !== endDate.toDateString() && (
                  <Text> - {formatDate(endDate)}</Text>
                )}
              </Text>
            </View>
            
                          {unitType === 'hour' && (
                <View style={[styles.detailRow]}>
                  <Text style={[styles.detailLabel]}>{translations[language].static.time}</Text>
                <Text style={styles.detailValue}>
                  <Text>{formatTime(startDate)}</Text>
                  <Text> - {formatTime(endDate)}</Text>
                </Text>
              </View>
            )}
            
                          <View style={[styles.detailRow]}>
                <Text style={[styles.detailLabel]}>{translations[language].static.duration}</Text>
              <Text style={styles.detailValue}>
                <Text>{duration}</Text>
                <Text> {unitType}</Text>
                <Text>{duration > 1 ? 's' : ''}</Text>
              </Text>
            </View>
          </View>
          
          <View style={styles.card}>
                <Text style={[styles.cardTitle]}>{translations[language].static.priceDetails}</Text>
            
            <View style={[styles.detailRow]}>
              <Text style={[styles.detailLabel]}>
                <Text>${(basePrice / duration).toFixed(2)}</Text>
                <Text> x {duration} {getPriceLabel(unitType, duration)}</Text>
              </Text>
              <Text style={[styles.detailValue]}>
                <Text>${basePrice.toFixed(2)}</Text>
              </Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                <Text>{translations[language].static.reservationConfirmationFee} (10%)</Text>
              </Text>
              <Text style={styles.detailValue}>
                <Text>₪{confirmationFee.toFixed(0)}</Text>
              </Text>
            </View>
            
            <View style={[styles.detailRow, styles.totalRow]}>
              <Text style={[styles.totalLabel]}>{translations[language].static.total}</Text>
              <Text style={styles.totalValue}>
                <Text>₪{totalPrice.toFixed(0)}</Text>
              </Text>
            </View>
            
            <View style={styles.paymentSchedule}>
              <View style={styles.detailRow}>
                <Text style={[styles.paymentScheduleLabel]}>{translations[language].static.dueNowConfirmationFee}:</Text>
                <Text style={styles.paymentScheduleValue}>
                  <Text>₪{confirmationFee.toFixed(0)}</Text>
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={[styles.paymentScheduleLabel]}>{translations[language].static.dueAtCheckIn}:</Text>
                <Text style={styles.paymentScheduleValue}>
                  <Text>₪{(totalPrice - confirmationFee).toFixed(0)}</Text>
                </Text>
              </View>
            </View>
          </View>
          
          <View style={styles.card}>
            <Text style={[styles.cardTitle]}>{translations[language].static.paymentMethod}</Text>
            {renderPaymentMethod()}
          </View>
          
          {renderPaymentLocations()}
          
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{translations[language].static.cancellationPolicy}</Text>
            {listing?.cancellation_policy_details ? (
              <>
                <Text style={styles.policyName}>{listing.cancellation_policy_details.name.charAt(0).toUpperCase() + listing.cancellation_policy_details.name.slice(1)}</Text>
                <Text style={styles.policyText}>{listing.cancellation_policy_details.description}</Text>
                <View style={styles.policyDetails}>
                  <Text style={styles.policyDetail}>
                    <Text>• {translations[language].static.fullRefund} </Text>
                    <Text>{listing.cancellation_policy_details.refund_before_percentage}</Text>
                    <Text>% {translations[language].static.ifCancelled} </Text>
                    <Text>{listing.cancellation_policy_details.refund_before_days}</Text>
                    <Text> {translations[language].static.daysBeforeCheckIn}</Text>
                  </Text>
                  <Text style={styles.policyDetail}>
                    <Text>• {translations[language].static.partialRefund} </Text>
                    <Text>{listing.cancellation_policy_details.refund_after_percentage}</Text>
                    <Text>% {translations[language].static.ifCancelledAfter}</Text>
                  </Text>
                </View>
              </>
            ) : (
              <Text style={styles.policyText}>
                {listing?.cancellation_policy?.description || 
                  translations[language].static.freeCancellationBeforeCheckInGetAFullRefundOfTheUnitTypeRateMinusTheServiceFee}
              </Text>
            )}
          </View>
          
          <View style={styles.agreementContainer}>
            <Text style={styles.agreementText}>
              {translations[language].static.byConfirmingYouAgreeToTheHouseRulesAndCancellationPolicyYouAlsoAgreeToPayTheConfirmationFeeNowAndTheRemainingAmountAtCheckIn}
            </Text>
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.confirmButton} 
          onPress={handleConfirm}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
                      <Text style={styles.confirmButtonText}>
            {paymentMethod === 'cash' ? 
              <Text>{translations[language].static.confirmReservation}</Text> : 
              <Text>{translations[language].static.payAndConfirm} {confirmationFee.toFixed(0)}</Text>
            }
          </Text>
          )}
        </TouchableOpacity>
      </View>
      
      {/* Payment Location Selection Modal */}
      <Modal
        visible={showLocationModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLocationModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={[styles.modalHeader]}>
              <Text style={[styles.modalTitle]}>{translations[language].static.selectPaymentLocation}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowLocationModal(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={[styles.searchContainer]}>
              <Ionicons name="search" size={20} color="#717171" style={[styles.searchIcon]} />
              <TextInput
                style={[styles.searchInput]}
                placeholder={translations[language].static.searchByLocation}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#717171" />
                </TouchableOpacity>
              )}
            </View>
            
            <FlatList
              data={filteredLocations}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.locationItem,
                    selectedPaymentLocation === item.id && styles.locationItemSelected
                  ]}
                  onPress={() => {
                    setSelectedPaymentLocation(item.id);
                    setSelectedLocationDetails(item);
                    setShowLocationModal(false);
                  }}
                >
                  <View style={styles.locationItemContent}>
                    <Text style={styles.locationItemName}>{item.name}</Text>
                    <Text style={styles.locationItemAddress}>{item.address}</Text>
                    {item.working_hours && (
                      <Text style={styles.locationItemHours}>{translations[language].static.hours}: {item.working_hours}</Text>
                    )}
                  </View>
                  {selectedPaymentLocation === item.id && (
                    <Ionicons name="checkmark-circle" size={24} color="#FF5A5F" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyListContainer}>
                  <Text style={[styles.emptyListText]}>{translations[language].static.noPaymentLocationsFound}</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#484848',
  },
  detailValue: {
    fontSize: 16,
    color: '#484848',
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  paymentSchedule: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  paymentScheduleLabel: {
    fontSize: 15,
    color: '#484848',
  },
  paymentScheduleValue: {
    fontSize: 15,
    color: '#484848',
    fontWeight: '500',
  },
  paymentMethodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodDetails: {
    marginLeft: 12,
  },
  paymentMethodTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  paymentMethodSubtitle: {
    fontSize: 14,
    color: '#717171',
  },
  locationSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  selectedLocation: {
    flex: 1,
  },
  selectedLocationName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  selectedLocationAddress: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 2,
  },
  selectedLocationHours: {
    fontSize: 14,
    color: '#717171',
  },
  locationPlaceholder: {
    fontSize: 16,
    color: '#717171',
  },
  locationNote: {
    fontSize: 14,
    color: '#FF5A5F',
    fontStyle: 'italic',
  },
  policyName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  policyText: {
    fontSize: 16,
    color: '#484848',
    lineHeight: 22,
    marginBottom: 12,
  },
  policyDetails: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
  },
  policyDetail: {
    fontSize: 14,
    color: '#484848',
    marginBottom: 6,
  },
  agreementContainer: {
    marginTop: 10,
    marginBottom: 20,
  },
  agreementText: {
    fontSize: 14,
    color: '#717171',
    lineHeight: 20,
    textAlign: 'center',
  },
  footer: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  confirmButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    margin: 16,
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  locationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  locationItemSelected: {
    backgroundColor: '#FFF8F8',
  },
  locationItemContent: {
    flex: 1,
  },
  locationItemName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  locationItemAddress: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 2,
  },
  locationItemHours: {
    fontSize: 14,
    color: '#717171',
  },
  emptyListContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyListText: {
    fontSize: 16,
    color: '#717171',
  },
});