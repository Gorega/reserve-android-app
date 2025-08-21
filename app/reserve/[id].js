import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';
import { toUTCDateString, createUTCDateTime, extractTimeFromDateTime, extractDateFromDateTime, startOfDay, endOfDay, ensureUTCDate, formatDate, formatTime } from '../../utils/dateUtils';

// Calendar translations for different languages
const calendarTranslations = {
  en: {
    monthNames: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    today: 'Today'
  },
  ar: {
    monthNames: [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ],
    monthNamesShort: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
    dayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    dayNamesShort: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    today: 'اليوم'
  },
  he: {
    monthNames: [
      'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
      'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
    ],
    monthNamesShort: ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יונ', 'יול', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ'],
    dayNames: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'],
    dayNamesShort: ['א\'', 'ב\'', 'ג\'', 'ד\'', 'ה\'', 'ו\'', 'שבת'],
    today: 'היום'
  }
};

export default function ReservationScreen() {
  const { id, selectedDate } = useLocalSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {  isRTL, language } = useLanguage();
  
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDates, setSelectedDates] = useState({
    startDate: new Date(),
    endDate: new Date(Date.now() + 86400000), // Tomorrow
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [showPriceDetails, setShowPriceDetails] = useState(false);
  
  // Date picker states
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dateType, setDateType] = useState('start');
  const [blockedDates, setBlockedDates] = useState([]);
  const [availabilityMode, setAvailabilityMode] = useState('available-by-default');
  const [availableDates, setAvailableDates] = useState([]);
  
  // Time picker states for hourly bookings
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedTime, setSelectedTime] = useState({
    startHour: 9,
    startMinute: 0,
    startPeriod: 'AM',
    endHour: 10,
    endMinute: 0,
    endPeriod: 'AM'
  });

  // Add a new function to fetch available dates
  const fetchAvailableDates = async () => {
    if (!id) return;
    
    try {
      const blockedDatesResponse = await getRequest(`/api/blocked-dates/listings/${id}`);
      
      if (blockedDatesResponse.status === 'success') {
        // Update availability mode from response if available
        if (blockedDatesResponse.availability_mode) {
          setAvailabilityMode(blockedDatesResponse.availability_mode);
        }
        
        
        // Special case for blocked-by-default mode with null datetime values
        if (blockedDatesResponse.availability_mode === 'blocked-by-default') {
          // Check if we have entries with null datetime values
          const nullDatetimeEntries = blockedDatesResponse.data.filter(
            date => date.is_available === true && 
                   !date.start_datetime && !date.end_datetime && 
                   !date.start_date && !date.end_date
          );
          
          if (nullDatetimeEntries.length > 0) {
            
            // Generate available dates for the next 30 days as a fallback
            const availableDatesArray = [];
            const today = new Date();
            
            // Create 30 days of available dates
            for (let i = 0; i < 30; i++) {
              const date = new Date(today);
              date.setDate(today.getDate() + i);
              
              availableDatesArray.push({
                id: `generated_${i}`,
                start: date,
                end: date,
                reason: 'Available date',
                isAvailable: true
              });
            }
            
            setAvailableDates(availableDatesArray);
            return; // Skip the rest of the processing
          }
        }
        
        // Process dates based on availability mode
        const processedDates = blockedDatesResponse.data.map(date => {
          // Handle dates with missing start/end times
          let startDate, endDate;
          
          if (date.date) {
            // If there's a date field, use it for both start and end
            startDate = new Date(date.date);
            endDate = new Date(date.date);
          } else if (date.start_datetime || date.start_date) {
            startDate = new Date(date.start_datetime || date.start_date);
            endDate = date.end_datetime || date.end_date ? 
                     new Date(date.end_datetime || date.end_date) : 
                     startDate; // Use start date as end date if end is missing
          } else {
            // If no date info at all, use current date (this is a fallback)
            const today = new Date();
            startDate = today;
            endDate = today;
          }
          
          return {
            id: date.id,
            start: startDate,
            end: endDate,
            reason: date.reason,
            isAvailable: date.is_available === true
          };
        });
        
        // Filter based on availability mode
        if (blockedDatesResponse.availability_mode === 'available-by-default') {
          // In available-by-default mode, we only care about blocked dates
          const blockedOnly = processedDates.filter(date => !date.isAvailable);
          setBlockedDates(blockedOnly);
        } else {
          // In blocked-by-default mode, we only care about available dates
          const availableOnly = processedDates.filter(date => date.isAvailable);
          setAvailableDates(availableOnly);
        }
      }
    } catch (error) {
    }
  };

  // Update the handleChangeDates function to fetch available dates when opening the modal
  const handleChangeDates = (type) => {
    setDateType(type);
    // Fetch available dates when opening the date picker
    fetchAvailableDates().then(() => {
      setDatePickerVisible(true);
    });
  };

  // Update the useEffect hook that fetches listing details
  useEffect(() => {
    const fetchListingDetails = async () => {
      setLoading(true);
      try {
        const response = await getRequest(`/api/listings/${id}`);
        if (response.status === 'success') {
          setListing(response.data);
          
          // Get availability mode
          if (response.data.availability_mode) {
            setAvailabilityMode(response.data.availability_mode);
          }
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
      // Also fetch available dates immediately
      fetchAvailableDates();
    }
  }, [id]);

  // State for smart pricing calculation
  const [smartPricing, setSmartPricing] = useState(null);
  const [priceCalculating, setPriceCalculating] = useState(false);

  // Calculate smart price details using the backend API
  const calculateSmartPriceDetails = async () => {
    if (!listing || !selectedDates.startDate || !selectedDates.endDate) {
      return { 
        totalPrice: 0, 
        duration: 0, 
        basePrice: 0, 
        confirmationFee: 0, 
        confirmationFeePercent: 10,
        unitType: 'hour',
        pricePerUnit: 0
      };
    }

    // Check if we have pricing_options for smart calculation
    if (listing.pricing_options && Array.isArray(listing.pricing_options) && listing.pricing_options.length > 0) {
      try {
        setPriceCalculating(true);
        
        const response = await postRequest(`/api/listings/${id}/calculate-pricing`, {
          start_datetime: selectedDates.startDate.toISOString(),
          end_datetime: selectedDates.endDate.toISOString(),
          unit_type: listing.unit_type
        });

        if (response.status === 'success') {
          const smartPricingData = response.data;
          setSmartPricing(smartPricingData);
          
          return {
            totalPrice: smartPricingData.totalPrice,
            duration: smartPricingData.totalUnits,
            basePrice: smartPricingData.basePrice,
            confirmationFee: smartPricingData.confirmationFee,
            confirmationFeePercent: 10,
            unitType: smartPricingData.unitType,
            pricePerUnit: smartPricingData.pricePerUnit,
            minimumUnits: smartPricingData.minimumUnits,
            maximumUnits: smartPricingData.maximumUnits,
            effectiveDuration: smartPricingData.effectiveDuration,
            constraints: smartPricingData.constraints
          };
        }
      } catch (error) {
        console.error('Error calculating smart pricing:', error);
      } finally {
        setPriceCalculating(false);
      }
    }

    // Fallback to legacy calculation
    return calculateLegacyPriceDetails();
  };

  // Legacy price calculation for backward compatibility
  const calculateLegacyPriceDetails = () => {
    if (!listing) return { 
      totalPrice: 0, 
      duration: 0, 
      basePrice: 0, 
      confirmationFee: 0, 
      confirmationFeePercent: 10,
      unitType: 'hour',
      pricePerUnit: 0
    };

    const startDate = new Date(selectedDates.startDate);
    const endDate = new Date(selectedDates.endDate);
    
    let duration = 0;
    let basePrice = 0;
    let unitType = listing.unit_type || 'hour';
    let pricePerUnit = 0;
    
    // Check if pricing_options exists and has entries (for legacy compatibility)
    if (listing.pricing_options && Array.isArray(listing.pricing_options) && listing.pricing_options.length > 0) {
      // Use the default pricing option or the first one
      const primaryPricing = listing.pricing_options.find(option => option.is_default) || listing.pricing_options[0];
      unitType = primaryPricing.unit_type || unitType;
      pricePerUnit = parseFloat(primaryPricing.price);
      
      // Calculate duration based on unit type and pricing option duration
      const optionDuration = primaryPricing.duration || 1;
      const minimumUnits = primaryPricing.minimum_units || 1;
      
      if (unitType === 'hour') {
        duration = Math.max(Math.ceil((endDate - startDate) / (1000 * 60 * 60) / optionDuration), minimumUnits);
      } else if (unitType === 'day' || unitType === 'night') {
        duration = Math.max(Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24) / optionDuration), minimumUnits);
      } else {
        duration = Math.max(Math.ceil((endDate - startDate) / (1000 * 60 * 60) / optionDuration), minimumUnits);
      }
      
      basePrice = duration * pricePerUnit;
    } else {
      // Fallback to legacy pricing fields
      if (unitType === 'hour' && listing.price_per_hour) {
        duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60));
        basePrice = duration * parseFloat(listing.price_per_hour);
      } else if (listing.price_per_day && (unitType === 'day' || !unitType)) {
        duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        basePrice = duration * parseFloat(listing.price_per_day);
        unitType = 'day';
      } else if (listing.price_per_half_night && (unitType === 'night' || !unitType)) {
        duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        basePrice = duration * parseFloat(listing.price_per_half_night);
        unitType = 'night';
      } else if (listing.price) {
        duration = unitType === 'hour' ? 
          Math.ceil((endDate - startDate) / (1000 * 60 * 60)) : 
          Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        basePrice = duration * parseFloat(listing.price);
      } else {
        duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        basePrice = 0;
      }
    }
    
    const confirmationFeePercent = 10;
    const confirmationFee = basePrice * (confirmationFeePercent / 100);
    const totalPrice = basePrice;
    
    return {
      totalPrice,
      duration,
      basePrice,
      confirmationFee,
      confirmationFeePercent,
      unitType,
      pricePerUnit: pricePerUnit || 0
    };
  };

  // Async function to get price details
  const [priceDetails, setPriceDetails] = useState({ 
    totalPrice: 0, 
    duration: 0, 
    basePrice: 0, 
    confirmationFee: 0, 
    confirmationFeePercent: 10,
    unitType: 'hour',
    pricePerUnit: 0
  });

  // Effect to recalculate pricing when dates or listing change
  useEffect(() => {
    const updatePriceDetails = async () => {
      const details = await calculateSmartPriceDetails();
      setPriceDetails(details);
    };

    if (listing && selectedDates.startDate && selectedDates.endDate) {
      updatePriceDetails();
    }
  }, [listing, selectedDates.startDate, selectedDates.endDate]);

  // Effect to handle selectedDate parameter from URL
  useEffect(() => {
    if (selectedDate) {
      try {
        const date = new Date(selectedDate);
        if (!isNaN(date.getTime())) {
          // Set both start and end date to the selected date
          // End date is set to the next day for single day selection
          const endDate = new Date(date);
          endDate.setDate(endDate.getDate() + 1);
          
          setSelectedDates({
            startDate: date,
            endDate: endDate
          });
        }
      } catch (error) {
      }
    }
  }, [selectedDate]);

  const handleContinue = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        translations[language].static.loginRequired,
        translations[language].static.pleaseSignInToContinue,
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
    
    // Double-check availability with the server
    try {
      setLoading(true);
      const response = await postRequest(`/api/listings/${id}/check-availability`, {
        start_datetime: selectedDates.startDate.toISOString(),
        end_datetime: selectedDates.endDate.toISOString(),
        availability_mode: availabilityMode // Pass the mode to the server
      });
      
      if (!response.data?.is_available) {
        Alert.alert(
          translations[language].static.error,
          availabilityMode === 'available-by-default' 
            ? translations[language].static.dateRangeIsBlocked
            : translations[language].static.dateRangeNotAvailable,
          [{ text: 'OK' }]
        );
        setLoading(false);
        return;
      }
      
      setLoading(false);
    } catch (error) {
      Alert.alert(
        translations[language].static.error,
        translations[language].static.failedToVerifyAvailability,
        [{ text: 'OK' }]
      );
      setLoading(false);
      return;
    }

    if (paymentMethod === 'card') {
      // Go to payment method screen
      router.push({
        pathname: '/reserve/payment',
        params: {
          listingId: id,
          startDate: selectedDates.startDate.toISOString(),
          endDate: selectedDates.endDate.toISOString(),
          totalPrice: priceDetails.totalPrice,
          basePrice: priceDetails.basePrice,
          confirmationFee: priceDetails.confirmationFee,
          duration: priceDetails.duration,
          unitType: priceDetails.unitType
        }
      });
    } else {
      // For cash payment, check if payment locations are available
      try {
        setLoading(true);
        const locationsResponse = await getRequest('/api/payment-locations');
        
        if (locationsResponse.status === 'success' && locationsResponse.data && locationsResponse.data.length > 0) {
          // Go to confirmation screen with payment locations
      router.push({
        pathname: '/reserve/confirm',
        params: {
          listingId: id,
          startDate: selectedDates.startDate.toISOString(),
          endDate: selectedDates.endDate.toISOString(),
          totalPrice: priceDetails.totalPrice,
          basePrice: priceDetails.basePrice,
          confirmationFee: priceDetails.confirmationFee,
          duration: priceDetails.duration,
          unitType: priceDetails.unitType,
              paymentMethod: 'cash',
              paymentLocations: JSON.stringify(locationsResponse.data)
        }
      });
        } else {
          // No payment locations available
          Alert.alert(
            translations[language].static.noPaymentLocations,
            translations[language].static.noPaymentLocationsAvailable,
            [{ text: 'OK' }]
          );
        }
        setLoading(false);
      } catch (error) {
        Alert.alert(
          translations[language].static.error,
          translations[language].static.failedToFetchPaymentLocations,
          [{ text: 'OK' }]
        );
        setLoading(false);
      }
    }
  };

  // Smart duration adjustment based on pricing options
  const adjustEndTimeForSmartPricing = (startDate, pricingOption) => {
    if (!pricingOption) return new Date(startDate.getTime() + 60 * 60 * 1000); // Default 1 hour

    const { unit_type, duration, minimum_units } = pricingOption;
    let minimumDurationMs = 0;

    switch (unit_type) {
      case 'hour':
      case 'session':
        minimumDurationMs = minimum_units * duration * 60 * 60 * 1000; // hours to ms
        break;
      case 'day':
      case 'night':
        minimumDurationMs = minimum_units * duration * 24 * 60 * 60 * 1000; // days to ms
        break;
      case 'week':
        minimumDurationMs = minimum_units * duration * 7 * 24 * 60 * 60 * 1000; // weeks to ms
        break;
      case 'month':
        minimumDurationMs = minimum_units * duration * 30 * 24 * 60 * 60 * 1000; // months to ms
        break;
      default:
        minimumDurationMs = 60 * 60 * 1000; // Default 1 hour
    }

    return new Date(startDate.getTime() + minimumDurationMs);
  };

  // Initialize time picker with current time when showing it
  const showTimePickerWithCurrentTime = () => {
    const now = new Date();
    const { hour, minute, period } = convert24to12(now.getHours(), now.getMinutes());
    
    // Set start time to current time
    const startTime = {
      startHour: hour,
      startMinute: minute,
      startPeriod: period
    };

    // Determine end time based on smart pricing
    let suggestedEndTime;
    if (listing.pricing_options && listing.pricing_options.length > 0) {
      const defaultPricingOption = listing.pricing_options.find(option => option.is_default) || listing.pricing_options[0];
      const smartStartDate = new Date(selectedDates.startDate);
      smartStartDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
      
      suggestedEndTime = adjustEndTimeForSmartPricing(smartStartDate, defaultPricingOption);
    } else {
      // Default to 1 hour later
      suggestedEndTime = new Date(now.getTime() + 60 * 60 * 1000);
    }

    const { hour: endHr, minute: endMin, period: endPer } = convert24to12(suggestedEndTime.getHours(), suggestedEndTime.getMinutes());
    
    // Set end time to suggested time
    let endHour = endHr;
    let endPeriod = endPer;
    
    // Check if the selected time range is available
    const startDate = new Date(selectedDates.startDate);
    startDate.setHours(now.getHours(), now.getMinutes(), 0, 0);
    
    const endDate = new Date(selectedDates.startDate);
    const end24 = convert12to24(endHour, minute, endPeriod);
    endDate.setHours(end24.hour, end24.minute, 0, 0);
    
    // If the current time is not available, try to find the next available time slot
    let isTimeAvailable = true;
    
    if (availabilityMode === 'available-by-default') {
      // In available-by-default mode, check if time overlaps with any blocked dates
      blockedDates.forEach(blocked => {
        if (!blocked.start || !blocked.end) return;
        
        const blockStart = new Date(blocked.start);
        const blockEnd = new Date(blocked.end);
        
        if ((startDate >= blockStart && startDate <= blockEnd) || 
            (endDate >= blockStart && endDate <= blockEnd) ||
            (startDate <= blockStart && endDate >= blockEnd)) {
          isTimeAvailable = false;
        }
      });
      
      // If not available, set time to the next available slot after all blocked periods
      if (!isTimeAvailable && blockedDates.length > 0) {
        // Sort blocked dates by end time
        const sortedBlocks = [...blockedDates].sort((a, b) => {
          if (!a.end) return -1;
          if (!b.end) return 1;
          return new Date(a.end) - new Date(b.end);
        });
        
        // Get the latest end time from blocked dates
        const latestBlock = sortedBlocks[sortedBlocks.length - 1];
        if (latestBlock && latestBlock.end) {
          const latestEnd = new Date(latestBlock.end);
          latestEnd.setMinutes(latestEnd.getMinutes() + 30); // Add buffer
          
          const { hour, minute, period } = convert24to12(latestEnd.getHours(), latestEnd.getMinutes());
          
          // Update start time
          startTime.startHour = hour;
          startTime.startMinute = minute;
          startTime.startPeriod = period;
          
          // Update end time (1 hour later)
          let newEndHour = hour + 1;
          let newEndPeriod = period;
          
          if (newEndHour > 12) {
            newEndHour = newEndHour - 12;
            newEndPeriod = period === 'AM' ? 'PM' : 'AM';
          }
          
          endHour = newEndHour;
          endPeriod = newEndPeriod;
        }
      }
    } else {
      // In blocked-by-default mode, check if time is within any available slot
      isTimeAvailable = false;
      
      availableDates.forEach(available => {
        if (!available.start || !available.end) return;
        
        const availStart = new Date(available.start);
        const availEnd = new Date(available.end);
        
        if (startDate >= availStart && endDate <= availEnd) {
          isTimeAvailable = true;
        }
      });
      
      // If not available, set time to the first available slot
      if (!isTimeAvailable && availableDates.length > 0) {
        // Sort available dates by start time
        const sortedAvailable = [...availableDates].sort((a, b) => {
          if (!a.start) return 1;
          if (!b.start) return -1;
          return new Date(a.start) - new Date(b.start);
        });
        
        // Get the earliest available slot
        const earliestSlot = sortedAvailable[0];
        if (earliestSlot && earliestSlot.start) {
          const earliestStart = new Date(earliestSlot.start);
          
          const { hour, minute, period } = convert24to12(earliestStart.getHours(), earliestStart.getMinutes());
          
          // Update start time
          startTime.startHour = hour;
          startTime.startMinute = minute;
          startTime.startPeriod = period;
          
          // Update end time (1 hour later or end of available slot, whichever is sooner)
          const availEnd = new Date(earliestSlot.end);
          const oneHourLater = new Date(earliestStart);
          oneHourLater.setHours(oneHourLater.getHours() + 1);
          
          const endTime = oneHourLater <= availEnd ? oneHourLater : availEnd;
          const { hour: endHr, minute: endMin, period: endPer } = convert24to12(endTime.getHours(), endTime.getMinutes());
          
          endHour = endHr;
          endPeriod = endPer;
        }
      }
    }
    
    setSelectedTime({
      ...startTime,
      endHour,
      endMinute: endMin,
      endPeriod
    });
    
    setShowTimePicker(true);
  };

  // Format date for calendar (YYYY-MM-DD) using our utility function
  const formatCalendarDate = (date) => {
    return toUTCDateString(date);
  };

  // Create marked dates object for calendar
  const getMarkedDates = () => {
    const markedDates = {};
    
    // First handle availability based on mode
    if (availabilityMode === 'available-by-default') {
      // In available-by-default mode, all dates are available by default
      
      // Mark blocked dates as disabled
      blockedDates.forEach(blocked => {
        if (!blocked.start || !blocked.end) return;
        
        const start = new Date(blocked.start);
        const end = new Date(blocked.end);
        
        // Mark all dates in the blocked range using our utility functions
        let currentDate = startOfDay(start);
        const endOfDayDate = endOfDay(end);
        
        while (currentDate <= endOfDayDate) {
          const dateString = formatCalendarDate(currentDate);
          markedDates[dateString] = {
            disabled: true,
            disableTouchEvent: true,
            color: '#F5F5F5', // Consistent gray for blocked dates
            textColor: '#9E9E9E'
          };
          currentDate.setDate(currentDate.getDate() + 1);
        }
      });
    } else {
      // In blocked-by-default mode, mark all dates as disabled first
      const today = new Date();
      const sixMonthsLater = new Date();
      sixMonthsLater.setMonth(today.getMonth() + 6);
      
      let currentDate = new Date(today);
      while (currentDate <= sixMonthsLater) {
        const dateString = formatCalendarDate(currentDate);
        markedDates[dateString] = {
        disabled: true,
        disableTouchEvent: true,
        color: '#F5F5F5', // Consistent gray for unavailable dates
        textColor: '#9E9E9E'
      };
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // Then mark available dates as enabled
      availableDates.forEach(available => {
        if (!available.start) {
          return;
        }
        
        // For each available date, mark it as enabled in the calendar
        const dateString = formatCalendarDate(available.start);
        
        markedDates[dateString] = {
          disabled: false,
          disableTouchEvent: false,
          color: '#E8F5E8', // Consistent green background for available dates
          textColor: '#4CAF50',
          marked: true,
          dotColor: '#4CAF50'
        };
      });
    }
    
    // Now mark selected dates (these should override any availability settings)
    // Mark start date only if it's not disabled
    const startDateString = formatCalendarDate(selectedDates.startDate);
    if (markedDates[startDateString]?.disabled !== true) {
      markedDates[startDateString] = {
          ...markedDates[startDateString],
          selected: true,
          startingDay: true,
          color: '#F44336', // Consistent red for selected dates
          textColor: '#FFFFFF'
        };
    }
    
    // Mark end date if different from start date and not disabled
    if (selectedDates.startDate.toDateString() !== selectedDates.endDate.toDateString()) {
      const endDateString = formatCalendarDate(selectedDates.endDate);
      if (markedDates[endDateString]?.disabled !== true) {
        markedDates[endDateString] = {
          ...markedDates[endDateString],
          selected: true,
          endingDay: true,
          color: '#F44336', // Consistent red for selected dates
          textColor: '#FFFFFF'
        };
      }
      
      // Add one day to start date to begin the range
      const start = new Date(selectedDates.startDate);
      start.setDate(start.getDate() + 1);
      
      const end = new Date(selectedDates.endDate);
      
      // Mark all dates between start and end
      while (start < end) {
        const dateStr = formatCalendarDate(start);
        // Only mark as selected if the date is not disabled
        if (markedDates[dateStr]?.disabled !== true) {
          markedDates[dateStr] = {
            ...markedDates[dateStr],
            selected: true,
            color: '#FFCDD2', // Lighter red for date range
            textColor: '#000000'
          };
        }
        start.setDate(start.getDate() + 1);
      }
    }
    
    return markedDates;
  };

  const handleDayPress = (day) => {
    const selectedDate = new Date(day.dateString);
    
    // Check if the date is available
    const markedDates = getMarkedDates();
    const dateString = formatCalendarDate(selectedDate);
    
    if (markedDates[dateString]?.disabled) {
      Alert.alert(
        translations[language].static.unavailableDate, 
        availabilityMode === 'available-by-default' 
          ? translations[language].static.dateIsBlocked
          : translations[language].static.dateIsNotAvailable,
        [{ text: 'OK' }]
      );
      return;
    }
    
    if (dateType === 'start') {
      // If selecting start date, set both start and end date to the same day initially
      // But make sure to set the time to start of day for start date and end of day for end date
      const startDateWithTime = startOfDay(selectedDate);
      let endDateWithTime = endOfDay(selectedDate);
      
      // Apply smart pricing for non-hourly bookings
      if (listing?.unit_type !== 'hour' && listing.pricing_options && listing.pricing_options.length > 0) {
        const defaultPricingOption = listing.pricing_options.find(option => option.is_default) || listing.pricing_options[0];
        endDateWithTime = adjustEndTimeForSmartPricing(startDateWithTime, defaultPricingOption);
      }
      
      setSelectedDates({
        startDate: startDateWithTime,
        endDate: endDateWithTime
      });
      
      // For non-hourly listings, prompt to select end date (unless smart pricing set a specific duration)
      if (listing?.unit_type !== 'hour') {
        // If smart pricing has set a specific end date and it's not the same day, close the picker
        if (endDateWithTime.toDateString() !== startDateWithTime.toDateString()) {
          setDatePickerVisible(false);
        } else {
          setDateType('end');
        }
      } else {
        // For hourly listings, show time picker after selecting date
        setDatePickerVisible(false);
        showTimePickerWithCurrentTime();
      }
    } else {
      // If selecting end date, make sure it's not before start date
      if (selectedDate < selectedDates.startDate) {
        Alert.alert(
          translations[language].static.invalidDate, 
          translations[language].static.endDateMustBeAfterStartDate,
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Check if any date in the range is unavailable
      const startDate = new Date(selectedDates.startDate);
      const endDate = new Date(selectedDate);
      let currentDate = new Date(startDate);
      let allDatesAvailable = true;
      
      while (currentDate <= endDate) {
        const dateStr = formatCalendarDate(currentDate);
        if (markedDates[dateStr]?.disabled) {
          allDatesAvailable = false;
          break;
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      if (!allDatesAvailable) {
        Alert.alert(
          translations[language].static.unavailableDates, 
          availabilityMode === 'available-by-default' 
            ? translations[language].static.rangeContainsBlockedDates
            : translations[language].static.rangeContainsUnavailableDates,
          [{ text: 'OK' }]
        );
        return;
      }
      
      // Set end date with time at end of day using our utility function
      const endDateWithTime = endOfDay(selectedDate);
      
      setSelectedDates({
        ...selectedDates,
        endDate: endDateWithTime
      });
      setDatePickerVisible(false);
    }
  };

  const handleTimeChange = (field, value) => {
    if (field.includes('Hour')) {
      // For hour fields, ensure value is between 1 and 12
      const hour = parseInt(value);
      if (!isNaN(hour)) {
        const validHour = Math.max(1, Math.min(12, hour));
        setSelectedTime({
          ...selectedTime,
          [field]: validHour
        });
      }
    } else if (field.includes('Minute')) {
      // For minute fields, ensure value is between 0 and 59
      const minute = parseInt(value);
      if (!isNaN(minute)) {
        const validMinute = Math.max(0, Math.min(59, minute));
        setSelectedTime({
          ...selectedTime,
          [field]: validMinute
        });
      }
    } else {
      // For period fields (AM/PM)
      setSelectedTime({
        ...selectedTime,
        [field]: value
      });
    }
  };

  // Convert 24-hour format to 12-hour format with AM/PM
  const convert24to12 = (hour, minute) => {
    let period = 'AM';
    let hour12 = hour;
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) {
        hour12 = hour - 12;
      }
    }
    
    if (hour === 0) {
      hour12 = 12;
    }
    
    return {
      hour: hour12,
      minute,
      period
    };
  };

  // Convert 12-hour format to 24-hour format
  const convert12to24 = (hour, minute, period) => {
    let hour24 = hour;
    
    if (period === 'PM' && hour < 12) {
      hour24 = hour + 12;
    } else if (period === 'AM' && hour === 12) {
      hour24 = 0;
    }
    
    return {
      hour: hour24,
      minute
    };
  };

  const handleSaveTime = () => {
    const { startHour, startMinute, startPeriod, endHour, endMinute, endPeriod } = selectedTime;
    
    // Convert to 24-hour format for internal calculations
    const start24 = convert12to24(parseInt(startHour), parseInt(startMinute), startPeriod);
    const end24 = convert12to24(parseInt(endHour), parseInt(endMinute), endPeriod);
    
    // Create new date objects with selected times
    const startDate = new Date(selectedDates.startDate);
    startDate.setHours(start24.hour, start24.minute, 0, 0);
    
    const endDate = new Date(selectedDates.startDate); // Same day for hourly bookings
    endDate.setHours(end24.hour, end24.minute, 0, 0);
    
    // Validate time selection
    if (endDate <= startDate) {
      Alert.alert(
        translations[language].static.invalidTime,
        translations[language].static.endTimeMustBeAfterStartTime,
        [{ text: 'OK' }]
      );
      return;
    }
    
    // Check if selected time range conflicts with any blocked dates
    let isTimeRangeAvailable = true;
  
    if (availabilityMode === 'available-by-default') {
      // In available-by-default mode, check if time range overlaps with any blocked dates
      blockedDates.forEach(blocked => {
        if (!blocked.start || !blocked.end) return;
        
        const blockStart = new Date(blocked.start);
        const blockEnd = new Date(blocked.end);
        
        // Check if selected time range overlaps with this blocked range
        if ((startDate >= blockStart && startDate <= blockEnd) || 
            (endDate >= blockStart && endDate <= blockEnd) ||
            (startDate <= blockStart && endDate >= blockEnd)) {
          isTimeRangeAvailable = false;
        }
      });
    } else {
      // In blocked-by-default mode, check if time range is within any available slot
      isTimeRangeAvailable = false;
      
      availableDates.forEach(available => {
        if (!available.start || !available.end) return;
        
        const availStart = new Date(available.start);
        const availEnd = new Date(available.end);
        
        // Check if selected time range is completely within this available range
        if (startDate >= availStart && endDate <= availEnd) {
          isTimeRangeAvailable = true;
        }
      });
    }
    
    if (!isTimeRangeAvailable) {
      Alert.alert(
        translations[language].static.unavailableTime,
        translations[language].static.timeRangeNotAvailable,
        [{ text: 'OK' }]
      );
      return;
    }
    
    // Ensure end time is at least 1 minute later than start time
    if ((endDate - startDate) < 60000) { // 60000 ms = 1 minute
      endDate.setTime(startDate.getTime() + 60000);
    }
    
    // Update selected dates with time
    setSelectedDates({
      startDate,
      endDate
    });
    
    setShowTimePicker(false);
  };

  const formatDateString = (date) => {
    // Use our utility function for consistent date formatting
    const locale = language === 'en' ? 'en-US' : language === 'ar' ? 'ar-EG' : 'he-IL';
    
    try {
      return formatDate(date, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      // Fallback formatting if locale is not supported
      const dateObj = ensureUTCDate(date);
      const monthName = calendarTranslations[language]?.monthNamesShort[dateObj.getMonth()] || 
                      calendarTranslations.en.monthNamesShort[dateObj.getMonth()];
      const dayName = calendarTranslations[language]?.dayNamesShort[dateObj.getDay()] || 
                     calendarTranslations.en.dayNamesShort[dateObj.getDay()];
      
      // Format: "Sun, Jan 1, 2023" or RTL equivalent
      return `${dayName}, ${monthName} ${dateObj.getDate()}, ${dateObj.getFullYear()}`;
    }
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
  
  // Helper function to get price per unit from listing
  const getPricePerUnit = (listing) => {
    // Check if pricing_details exists and has entries
    if (listing.pricing_details && Array.isArray(listing.pricing_details) && listing.pricing_details.length > 0) {
      // Use the first pricing option as the default
      return parseFloat(listing.pricing_details[0].price).toFixed(0);
    } else {
      // Fallback to legacy pricing fields
      if (listing.unit_type === 'hour' && listing.price_per_hour) {
        return parseFloat(listing.price_per_hour).toFixed(0);
      } else if (listing.price_per_day) {
        return parseFloat(listing.price_per_day).toFixed(0);
      } else if (listing.price_per_half_night) {
        return parseFloat(listing.price_per_half_night).toFixed(0);
      } else {
        // Last resort, check if there's a generic price field
        if (listing.price) {
          return parseFloat(listing.price).toFixed(0);
        }
        return '0';
      }
    }
  };

  // Format time to 12-hour format with AM/PM
  const formatTime = (date) => {
    if (!date) return '';
    
    try {
      return date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } catch (error) {
      
      // Fallback formatting if toLocaleTimeString fails
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hours12 = hours % 12 || 12; // Convert 0 to 12 for 12 AM
      
      return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    }
  };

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
        <Text style={styles.errorText}>{error || translations[language].static.listingNotFound}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>{translations[language].static.goBack}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.section}>
          <Text style={[
            styles.sectionTitle,
            isRTL && styles.rtlText
          ]}>{translations[language].static.yourTrip}</Text>
          
          <View style={styles.tripDetails}>
            <View style={styles.tripInfo}>
              <Text style={[
                styles.tripInfoTitle,
                isRTL && styles.rtlText
              ]}>{translations[language].static.dates}</Text>
              <Text style={[
                styles.tripInfoValue,
                isRTL && styles.rtlText
              ]}>
                <Text>{formatDateString(selectedDates.startDate)}</Text>
                {selectedDates.startDate.toDateString() !== selectedDates.endDate.toDateString() && (
                  <Text> {isRTL ? '- ' : '- '} {formatDateString(selectedDates.endDate)}</Text>
                )}
              </Text>
              {listing.unit_type === 'hour' && (
                <Text style={[
                  styles.tripInfoValue,
                  isRTL && styles.rtlText
                ]}>
                  <Text>{formatTime(selectedDates.startDate)}</Text>
                  <Text> {isRTL ? '- ' : '- '} {formatTime(selectedDates.endDate)}</Text>
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.changeButton} onPress={() => handleChangeDates('start')}>
              <Text style={[
                styles.changeButtonText,
                isRTL && styles.rtlText
              ]}>{translations[language].static.edit}</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.durationText}>
            {priceDetails.duration} {getPriceLabel(priceDetails.unitType, priceDetails.duration)}
            {smartPricing && smartPricing.minimumUnits && priceDetails.duration === smartPricing.minimumUnits && (
              <Text style={styles.minimumDurationNote}>
                {` (${translations[language].static.minimumBooking || 'Minimum booking'})`}
              </Text>
            )}
            {priceCalculating && (
              <Text style={styles.calculatingText}>
                {` ${translations[language].static.calculating || 'Calculating...'}`}
              </Text>
            )}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle]}>{translations[language].static.priceDetails}</Text>
          
          <View style={[styles.priceRow]}>
            <Text style={[styles.priceLabel,]}>
             ₪{priceDetails.pricePerUnit && typeof priceDetails.pricePerUnit === 'number' ? priceDetails.pricePerUnit.toFixed(0) : getPricePerUnit(listing)} x {priceDetails.duration} {getPriceLabel(priceDetails.unitType, priceDetails.duration)}
             {smartPricing && smartPricing.pricingOption && smartPricing.pricingOption.duration > 1 && (
               <Text style={styles.pricingOptionNote}>
                 {` (${smartPricing.pricingOption.duration} ${smartPricing.unitType} blocks)`}
               </Text>
             )}
            </Text>
            <Text style={[styles.priceValue]}>₪{priceDetails.basePrice ? priceDetails.basePrice.toFixed(0) : '0'}</Text>
          </View>
          
          <View style={[styles.priceRow]}>
            <Text style={[styles.priceLabel]}>{translations[language].static.confirmationFee} ({priceDetails.confirmationFeePercent || 0}%)</Text>
            <Text style={[styles.priceValue]}>₪{priceDetails.confirmationFee ? priceDetails.confirmationFee.toFixed(0) : '0'}</Text>
          </View>
          
          {showPriceDetails && (
            <View style={styles.priceDetailsContainer}>
              <Text style={[styles.priceDetailsText]}>
                {translations[language].static.confirmationFee} ({priceDetails.confirmationFeePercent}%)
              </Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={[styles.priceDetailsButton]} 
            onPress={() => setShowPriceDetails(!showPriceDetails)}
          >
            <Text style={[styles.priceDetailsButtonText]}>
              {showPriceDetails ? translations[language].static.hidePriceDetails : translations[language].static.showPriceDetails}
            </Text>
            <Ionicons 
              name={showPriceDetails ? 'chevron-up' : 'chevron-down'} 
              size={16} 
              color="#000" 
            />
          </TouchableOpacity>
          
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={[styles.totalLabel]}>{translations[language].static.total}</Text>
            <Text style={[styles.totalValue]}>
              <Text>₪{priceDetails.totalPrice ? priceDetails.totalPrice.toFixed(0) : '0'}</Text>
            </Text>
          </View>
          
          <View style={[styles.priceRow]}>
            <Text style={[styles.priceLabel]}>{translations[language].static.dueNowConfirmationFee}</Text>
            <Text style={[styles.priceValue]}>
              <Text>₪{priceDetails.confirmationFee ? priceDetails.confirmationFee.toFixed(0) : '0'}</Text>
            </Text>
          </View>
          
          <View style={[styles.priceRow]}>
            <Text style={[styles.priceLabel]}>{translations[language].static.dueAtCheckIn}</Text>
            <Text style={[styles.priceValue]}>
              <Text>₪{(priceDetails.totalPrice && priceDetails.confirmationFee) ? (priceDetails.totalPrice - priceDetails.confirmationFee).toFixed(0) : '0'}</Text>
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle]}>{translations[language].static.payWith}</Text>
          
          <TouchableOpacity 
            style={[
              styles.paymentOption,
              paymentMethod === 'card' && styles.paymentOptionSelected
            ]}
            onPress={() => setPaymentMethod('card')}
          >
            <View style={[styles.paymentOptionContent]}>
              <Ionicons name="card-outline" size={24} color="#000" />
              <Text style={[styles.paymentOptionText]}>{translations[language].static.creditOrDebitCard}</Text>
            </View>
            {paymentMethod === 'card' && (
              <Ionicons name="checkmark-circle" size={24} color="#FF5A5F" />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.paymentOption,
              paymentMethod === 'cash' && styles.paymentOptionSelected
            ]}
            onPress={() => setPaymentMethod('cash')}
          >
            <View style={[styles.paymentOptionContent]}>
              <Ionicons name="cash-outline" size={24} color="#000" />
              <Text style={[
                styles.paymentOptionText,
                isRTL && styles.rtlText
              ]}>{translations[language].static.cashOnCheckIn}</Text>
            </View>
            {paymentMethod === 'cash' && (
              <Ionicons name="checkmark-circle" size={24} color="#FF5A5F" />
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
          <Text style={styles.continueButtonText}>
            {paymentMethod === 'card' ? translations[language].static.continue : translations[language].static.reviewAndConfirm}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Calendar Modal */}
      <Modal
        visible={datePickerVisible}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={[styles.modalHeader]}>
              <Text style={[styles.modalTitle]}>
                {dateType === 'start' ? translations[language].static.selectDate : translations[language].static.selectEndDate}
              </Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setDatePickerVisible(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            {/* Calendar availability legend */}
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: '#FF5A5F' }]} />
                <Text style={styles.legendText}>{translations[language].static.selected}</Text>
              </View>
              
              {availabilityMode === 'available-by-default' ? (
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                  <Text style={styles.legendText}>{translations[language].static.unavailable}</Text>
                </View>
              ) : (
                <>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                    <Text style={styles.legendText}>{translations[language].static.unavailable}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { 
                      backgroundColor: '#FFFFFF', 
                      borderWidth: 1, 
                      borderColor: '#4CAF50' 
                    }]} />
                    <Text style={styles.legendText}>{translations[language].static.available}</Text>
                  </View>
                </>
              )}
            </View>
            
            <Calendar
              current={dateType === 'start' ? formatCalendarDate(selectedDates.startDate) : formatCalendarDate(selectedDates.endDate)}
              minDate={dateType === 'start' ? formatCalendarDate(new Date()) : formatCalendarDate(selectedDates.startDate)}
              markedDates={getMarkedDates()}
              markingType="period"
              onDayPress={handleDayPress}
              // Add localization for day names
              dayNames={calendarTranslations[language]?.dayNames || calendarTranslations.en.dayNames}
              dayNamesShort={calendarTranslations[language]?.dayNamesShort || calendarTranslations.en.dayNamesShort}
              monthNames={calendarTranslations[language]?.monthNames || calendarTranslations.en.monthNames}
              firstDay={isRTL ? 6 : 0} // Start with Saturday for RTL, Sunday for LTR
              theme={{
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#000000',
                selectedDayBackgroundColor: '#FF5A5F',
                selectedDayTextColor: '#ffffff',
                todayTextColor: '#FF5A5F',
                dayTextColor: '#2d4150',
                textDisabledColor: '#d9e1e8',
                dotColor: '#4CAF50', // Green dot for available dates
                selectedDotColor: '#ffffff',
                arrowColor: '#FF5A5F',
                monthTextColor: '#2d4150',
                indicatorColor: '#FF5A5F',
                textDayFontWeight: '600',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: 'bold',
                textDayFontSize: 16,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 10,
                'stylesheet.calendar.main': {
                  week: {
                    marginTop: 7,
                    marginBottom: 7,
                    flexDirection: 'row',
                    justifyContent: 'space-around'
                  }
                },
                'stylesheet.day.basic': {
                  base: {
                    width: 32,
                    height: 32,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 16,
                  },
                  today: {
                    borderWidth: 1,
                    borderColor: '#FF5A5F',
                  },
                  // Add special styling for available dates in blocked-by-default mode
                  ...(availabilityMode === 'blocked-by-default' ? {
                    marked: {
                      borderWidth: 1,
                      borderColor: '#4CAF50', // Green border for available dates
                    }
                  } : {})
                },
                'stylesheet.calendar.header': {
                  header: {
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    paddingLeft: 10,
                    paddingRight: 10,
                    marginTop: 6,
                    alignItems: 'center'
                  }
                }
              }}
              renderArrow={(direction) => (
                <Ionicons
                  name={direction === 'left' ? (isRTL ? 'chevron-forward' : 'chevron-back') : (isRTL ? 'chevron-back' : 'chevron-forward')}
                  size={20}
                  color="#FF5A5F"
                />
              )}
              renderHeader={(date) => {
                const monthName = calendarTranslations[language]?.monthNames[date.getMonth()] || 
                                 calendarTranslations.en.monthNames[date.getMonth()];
                return (
                  <Text style={styles.calendarHeaderText}>
                    {monthName} {date.getFullYear()}
                  </Text>
                );
              }}
            />
            
            {/* Availability mode indicator */}
            <View style={styles.availabilityModeContainer}>
              <Ionicons 
                name={availabilityMode === 'available-by-default' ? "information-circle-outline" : "alert-circle-outline"} 
                size={20} 
                color={availabilityMode === 'available-by-default' ? "#4CAF50" : "#FF5A5F"} 
              />
              <Text style={styles.availabilityModeText}>
                {availabilityMode === 'available-by-default' 
                  ? translations[language].static.availableByDefaultMode 
                  : `${translations[language].static.blockedByDefaultMode} (${availableDates.length} ${translations[language].static.availableDates})`}
              </Text>
              <TouchableOpacity 
                style={styles.refreshButton}
                onPress={fetchAvailableDates}
              >
                <Ionicons name="refresh" size={20} color="#717171" />
              </TouchableOpacity>
            </View>
            
            {dateType === 'end' && (
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={() => setDatePickerVisible(false)}
              >
                    <Text style={styles.saveButtonText}>Done</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal
        visible={showTimePicker}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={[styles.modalHeader]}>
              <Text style={[styles.modalTitle]}>{translations[language].static.selectTime}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowTimePicker(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.timePickerContainer}>
              <View style={styles.timeSection}>
                <Text style={[styles.timeLabel]}>{translations[language].static.startTime}</Text>
                <View style={[styles.timeInputRow]}>
                  <View style={styles.timeInputContainer}>
                    <Text style={[styles.timeInputLabel]}>{translations[language].static.hour}</Text>
                    <TextInput
                      style={styles.timeInput}
                      value={selectedTime.startHour.toString()}
                      onChangeText={(value) => {
                        const hour = parseInt(value);
                        if (!isNaN(hour) && hour >= 1 && hour <= 12) {
                          handleTimeChange('startHour', value);
                        }
                      }}
                      keyboardType="numeric"
                      maxLength={2}
                    />
                  </View>
                  <Text style={styles.timeSeparator}>:</Text>
                  <View style={styles.timeInputContainer}>
                    <Text style={[styles.timeInputLabel]}>{translations[language].static.minute}</Text>
                    <TextInput
                      style={[styles.timeInput]}
                      value={selectedTime.startMinute.toString().padStart(2, '0')}
                      onChangeText={(value) => {
                        const minute = parseInt(value);
                        if (!isNaN(minute) && minute >= 0 && minute <= 59) {
                          handleTimeChange('startMinute', value);
                        }
                      }}
                      keyboardType="numeric"
                      maxLength={2}
                    />
                  </View>
                  <View style={styles.periodContainer}>
                    <Text style={[styles.timeInputLabel]}>{translations[language].static.period}</Text>
                    <View style={styles.periodButtonsContainer}>
                      <TouchableOpacity 
                        style={[
                          styles.periodButton, 
                          selectedTime.startPeriod === 'AM' && styles.periodButtonSelected
                        ]}
                        onPress={() => handleTimeChange('startPeriod', 'AM')}
                      >
                        <Text style={[
                          styles.periodButtonText,
                          selectedTime.startPeriod === 'AM' && styles.periodButtonTextSelected
                        ]}>AM</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[
                          styles.periodButton, 
                          selectedTime.startPeriod === 'PM' && styles.periodButtonSelected
                        ]}
                        onPress={() => handleTimeChange('startPeriod', 'PM')}
                      >
                        <Text style={[
                          styles.periodButtonText,
                          selectedTime.startPeriod === 'PM' && styles.periodButtonTextSelected
                        ]}>PM</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
                
                <View style={styles.timeSection}>
                  <Text style={[styles.timeLabel]}>{translations[language].static.endTime}</Text>
                  <View style={[styles.timeInputRow]}>
                    <View style={styles.timeInputContainer}>
                      <Text style={[styles.timeInputLabel]}>{translations[language].static.hour}</Text>
                      <TextInput
                        style={[styles.timeInput]}
                        value={selectedTime.endHour.toString()}
                        onChangeText={(value) => {
                          const hour = parseInt(value);
                          if (!isNaN(hour) && hour >= 1 && hour <= 12) {
                            handleTimeChange('endHour', value);
                          }
                        }}
                        keyboardType="numeric"
                        maxLength={2}
                      />
                    </View>
                    <Text style={styles.timeSeparator}>:</Text>
                    <View style={styles.timeInputContainer}>
                      <Text style={[styles.timeInputLabel]}>{translations[language].static.minute}</Text>
                      <TextInput
                        style={[styles.timeInput]}
                        value={selectedTime.endMinute.toString().padStart(2, '0')}
                        onChangeText={(value) => {
                          const minute = parseInt(value);
                          if (!isNaN(minute) && minute >= 0 && minute <= 59) {
                            handleTimeChange('endMinute', value);
                          }
                        }}
                        keyboardType="numeric"
                        maxLength={2}
                      />
                    </View>
                    <View style={styles.periodContainer}>
                      <Text style={[styles.timeInputLabel]}>{translations[language].static.period}</Text>
                      <View style={styles.periodButtonsContainer}>
                        <TouchableOpacity 
                          style={[
                            styles.periodButton, 
                            selectedTime.endPeriod === 'AM' && styles.periodButtonSelected
                          ]}
                          onPress={() => handleTimeChange('endPeriod', 'AM')}
                        >
                          <Text style={[
                            styles.periodButtonText,
                            selectedTime.endPeriod === 'AM' && styles.periodButtonTextSelected
                          ]}>AM</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[
                            styles.periodButton, 
                            selectedTime.endPeriod === 'PM' && styles.periodButtonSelected
                          ]}
                          onPress={() => handleTimeChange('endPeriod', 'PM')}
                        >
                          <Text style={[
                            styles.periodButtonText,
                            selectedTime.endPeriod === 'PM' && styles.periodButtonTextSelected
                          ]}>PM</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSaveTime}
              >
                  <Text style={styles.saveButtonText}>{translations[language].static.done}</Text>
              </TouchableOpacity>
            </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d4150',
    paddingTop: 6,
    paddingBottom: 10,
    textAlign: 'center',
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
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  tripDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tripInfo: {
    flex: 1,
  },
  tripInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  tripInfoValue: {
    fontSize: 16,
    color: '#484848',
  },
  changeButton: {
    padding: 8,
  },
  changeButtonText: {
    color: '#FF5A5F',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  durationText: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
  minimumDurationNote: {
    fontSize: 12,
    color: '#FF5A5F',
    fontStyle: 'italic',
  },
  calculatingText: {
    fontSize: 12,
    color: '#717171',
    fontStyle: 'italic',
  },
  pricingOptionNote: {
    fontSize: 12,
    color: '#717171',
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginHorizontal: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  priceLabel: {
    fontSize: 16,
    color: '#484848',
  },
  priceValue: {
    fontSize: 16,
    color: '#484848',
  },
  priceDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  priceDetailsButtonText: {
    color: '#000',
    fontWeight: '600',
    textDecorationLine: 'underline',
    marginRight: 5,
  },
  priceDetailsContainer: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  priceDetailsText: {
    fontSize: 14,
    color: '#717171',
    lineHeight: 20,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 15,
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancellationText: {
    fontSize: 16,
    color: '#484848',
    lineHeight: 22,
  },
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    marginBottom: 15,
  },
  paymentOptionSelected: {
    borderColor: '#FF5A5F',
    backgroundColor: '#FFF8F8',
  },
  paymentOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentOptionText: {
    fontSize: 16,
    marginLeft: 10,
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
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 5,
  },
  saveButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  timePickerContainer: {
    marginVertical: 20,
  },
  timeSection: {
    marginBottom: 20,
  },
  timeLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  timeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInputContainer: {
    flex: 1,
  },
  timeInputLabel: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  timeSeparator: {
    fontSize: 24,
    marginHorizontal: 10,
  },
  periodContainer: {
    flex: 1,
    marginLeft: 10,
  },
  periodButtonsContainer: {
    flexDirection: 'row',
    height: 45,
  },
  periodButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  periodButtonSelected: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  periodButtonText: {
    fontSize: 14,
    color: '#484848',
  },
  periodButtonTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginVertical: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 14,
    color: '#717171',
  },
  availabilityModeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginHorizontal: 20,
  },
  availabilityModeText: {
    fontSize: 14,
    color: '#717171',
    marginLeft: 5,
  },
  refreshButton: {
    marginLeft: 10,
  },
});