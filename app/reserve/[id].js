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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRequest, postRequest } from '../../utils/api';

export default function ReservationScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { t, isRTL } = useLanguage();
  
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
      console.log('Fetching available dates for listing:', id);
      const blockedDatesResponse = await getRequest(`/api/blocked-dates/listings/${id}`);
      
      if (blockedDatesResponse.status === 'success') {
        // Update availability mode from response if available
        if (blockedDatesResponse.availability_mode) {
          setAvailabilityMode(blockedDatesResponse.availability_mode);
        }
        
        console.log('Received blocked dates response:', blockedDatesResponse);
        
        // Special case for blocked-by-default mode with null datetime values
        if (blockedDatesResponse.availability_mode === 'blocked-by-default') {
          // Check if we have entries with null datetime values
          const nullDatetimeEntries = blockedDatesResponse.data.filter(
            date => date.is_available === true && 
                   !date.start_datetime && !date.end_datetime && 
                   !date.start_date && !date.end_date
          );
          
          if (nullDatetimeEntries.length > 0) {
            console.log('Found null datetime entries in blocked-by-default mode:', nullDatetimeEntries.length);
            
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
            console.log('Generated available dates:', availableDatesArray.length);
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
          console.log('Available-by-default mode: Found', blockedOnly.length, 'blocked dates');
        } else {
          // In blocked-by-default mode, we only care about available dates
          const availableOnly = processedDates.filter(date => date.isAvailable);
          setAvailableDates(availableOnly);
          console.log('Blocked-by-default mode: Found', availableOnly.length, 'available dates');
          console.log('Available dates:', availableOnly);
        }
      }
    } catch (error) {
      console.error('Error fetching available dates:', error);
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

  // Calculate price details
  const calculatePriceDetails = () => {
    if (!listing) return { totalPrice: 0, nights: 0, basePrice: 0, confirmationFee: 0 };

    const startDate = new Date(selectedDates.startDate);
    const endDate = new Date(selectedDates.endDate);
    
    let duration = 0;
    let basePrice = 0;
    
    if (listing.unit_type === 'hour') {
      // Calculate hours (rounded up)
      duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60));
      basePrice = duration * listing.price_per_hour;
    } else {
      // Calculate days (rounded up)
      duration = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      basePrice = duration * listing.price_per_day;
    }
    
    const confirmationFeePercent = 10;
    const confirmationFee = basePrice * (confirmationFeePercent / 100); // 10% confirmation fee
    const totalPrice = basePrice;
    
    return {
      totalPrice,
      duration,
      basePrice,
      confirmationFee,
      confirmationFeePercent,
      unitType: listing.unit_type === 'hour' ? 'hour' : 'night'
    };
  };

  const priceDetails = calculatePriceDetails();

  const handleContinue = async () => {
    if (!isAuthenticated()) {
      Alert.alert(
        t('auth.loginRequired'),
        t('auth.signInRequired'),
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
          t('error'),
          availabilityMode === 'available-by-default' 
            ? t('listing.dateRangeIsBlocked')
            : t('listing.dateRangeNotAvailable'),
          [{ text: t('common.ok') }]
        );
        setLoading(false);
        return;
      }
      
      setLoading(false);
    } catch (error) {
      Alert.alert(
        t('common.error'),
        t('listing.failedToVerifyAvailability'),
        [{ text: t('common.ok') }]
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
            t('listing.noPaymentLocations'),
            t('listing.noPaymentLocationsMessage'),
            [{ text: t('common.ok') }]
          );
        }
        setLoading(false);
      } catch (error) {
        Alert.alert(
          t('common.error'),
          t('listing.failedToFetchPaymentLocations'),
          [{ text: t('common.ok') }]
        );
        setLoading(false);
      }
    }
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
    
    // Set end time to 1 hour later
    let endHour = hour + 1;
    let endPeriod = period;
    
    // Handle period change if needed
    if (endHour > 12) {
      endHour = endHour - 12;
      endPeriod = period === 'AM' ? 'PM' : 'AM';
    }
    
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
      endMinute: minute,
      endPeriod
    });
    
    setShowTimePicker(true);
  };

  // Format date for calendar (YYYY-MM-DD)
  const formatCalendarDate = (date) => {
    return date.toISOString().split('T')[0];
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
        
        // Mark all dates in the blocked range
        let currentDate = new Date(start);
        currentDate.setHours(0, 0, 0, 0); // Reset time to start of day
        
        const endOfDay = new Date(end);
        endOfDay.setHours(23, 59, 59, 999); // Set to end of day
        
        while (currentDate <= endOfDay) {
          const dateString = formatCalendarDate(currentDate);
          markedDates[dateString] = {
            disabled: true,
            disableTouchEvent: true,
            color: '#E0E0E0',
            textColor: '#A0A0A0'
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
          color: '#E0E0E0',
          textColor: '#A0A0A0'
        };
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // Then mark available dates as enabled
      console.log('Marking available dates:', availableDates.length);
      availableDates.forEach(available => {
        if (!available.start) {
          console.log('Skipping available date with no start date:', available);
          return;
        }
        
        // For each available date, mark it as enabled in the calendar
        const dateString = formatCalendarDate(available.start);
        console.log('Marking date as available:', dateString);
        
        markedDates[dateString] = {
          disabled: false,
          disableTouchEvent: false,
          color: '#FFFFFF',
          textColor: '#000000',
          marked: true,
          dotColor: '#4CAF50' // Green dot to indicate available date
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
        color: '#FF5A5F',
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
          color: '#FF5A5F',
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
            color: '#FFCCCF',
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
        t('reservations.unavailableDate'), 
        availabilityMode === 'available-by-default' 
          ? t('reservations.dateIsBlocked')
          : t('reservations.dateIsNotAvailable'),
        [{ text: t('common.ok') }]
      );
      return;
    }
    
    if (dateType === 'start') {
      // If selecting start date, set both start and end date to the same day initially
      // But make sure to set the time to start of day for start date and end of day for end date
      const startDateWithTime = new Date(selectedDate);
      startDateWithTime.setHours(0, 0, 0, 0);
      
      const endDateWithTime = new Date(selectedDate);
      endDateWithTime.setHours(23, 59, 59, 999);
      
      setSelectedDates({
        startDate: startDateWithTime,
        endDate: endDateWithTime
      });
      
      // For non-hourly listings, prompt to select end date
      if (listing?.unit_type !== 'hour') {
        setDateType('end');
      } else {
        // For hourly listings, show time picker after selecting date
        setDatePickerVisible(false);
        showTimePickerWithCurrentTime();
      }
    } else {
      // If selecting end date, make sure it's not before start date
      if (selectedDate < selectedDates.startDate) {
        Alert.alert(
          t('reservations.invalidDate'), 
          t('reservations.endDateBeforeStart'),
          [{ text: t('common.ok') }]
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
          t('reservations.unavailableDates'), 
          availabilityMode === 'available-by-default' 
            ? t('reservations.rangeContainsBlockedDates')
            : t('reservations.rangeContainsUnavailableDates'),
          [{ text: t('common.ok') }]
        );
        return;
      }
      
      // Set end date with time at end of day
      const endDateWithTime = new Date(selectedDate);
      endDateWithTime.setHours(23, 59, 59, 999);
      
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
        t('reservations.invalidTime'),
        t('reservations.endTimeBeforeStart'),
        [{ text: t('common.ok') }]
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
        t('reservations.unavailableTime'),
        t('reservations.timeRangeNotAvailable'),
        [{ text: t('common.ok') }]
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

  const formatDate = (date) => {
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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
      console.error('Error formatting time:', error);
      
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
        <Text style={styles.errorText}>{error || t('common.listingNotFound')}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>{t('common.goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && {textAlign: 'right'}]}>{t('reservations.yourTrip')}</Text>
          
          <View style={styles.tripDetails}>
            <View style={styles.tripInfo}>
              <Text style={[styles.tripInfoTitle, isRTL && {textAlign: 'right'}]}>{t('reservations.dates')}</Text>
              <Text style={styles.tripInfoValue}>
                <Text>{formatDate(selectedDates.startDate)}</Text>
                {selectedDates.startDate.toDateString() !== selectedDates.endDate.toDateString() && (
                  <Text> - {formatDate(selectedDates.endDate)}</Text>
                )}
              </Text>
              {listing.unit_type === 'hour' && (
                <Text style={styles.tripInfoValue}>
                  <Text>{formatTime(selectedDates.startDate)}</Text>
                  <Text> - {formatTime(selectedDates.endDate)}</Text>
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.changeButton} onPress={() => handleChangeDates('start')}>
              <Text style={styles.changeButtonText}>{t('common.edit')}</Text>
            </TouchableOpacity>
          </View>
          
          {listing.unit_type === 'hour' ? (
            <Text style={styles.durationText}>
              {priceDetails.duration} {priceDetails.duration === 1 ? t('reservations.hour') : t('reservations.hours')}
            </Text>
          ) : (
            <Text style={styles.durationText}>
              {priceDetails.duration} {priceDetails.duration === 1 ? t('reservations.night') : t('reservations.nights')}
            </Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && {textAlign: 'right'}]}>{t('reservations.priceDetails')}</Text>
          
          <View style={[styles.priceRow, isRTL && {flexDirection: 'row-reverse'}]}>
            <Text style={[styles.priceLabel, isRTL && {textAlign: 'right'}]}>
             ₪{listing.unit_type === 'hour' ? listing.price_per_hour : listing.price_per_day} x {priceDetails.duration} {t(`reservations.${priceDetails.unitType}${priceDetails.duration > 1 ? 's' : ''}`)}
            </Text>
            <Text style={[styles.priceValue, isRTL && {textAlign: 'left'}]}>₪{priceDetails.basePrice.toFixed(2)}</Text>
          </View>
          
          <View style={[styles.priceRow, isRTL && {flexDirection: 'row-reverse'}]}>
            <Text style={[styles.priceLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.confirmationFee')} ({priceDetails.confirmationFeePercent}%)</Text>
            <Text style={[styles.priceValue, isRTL && {textAlign: 'left'}]}>₪{priceDetails.confirmationFee.toFixed(2)}</Text>
          </View>
          
          {showPriceDetails && (
            <View style={styles.priceDetailsContainer}>
              <Text style={[styles.priceDetailsText, isRTL && {textAlign: 'right'}]}>
                {t('reservations.confirmationFeeExplanation', {percent: priceDetails.confirmationFeePercent})}
              </Text>
            </View>
          )}
          
          <TouchableOpacity 
            style={[styles.priceDetailsButton, isRTL && {flexDirection: 'row-reverse'}]} 
            onPress={() => setShowPriceDetails(!showPriceDetails)}
          >
            <Text style={[styles.priceDetailsButtonText, isRTL && {textAlign: 'right', marginRight: 0, marginLeft: 5}]}>
              {showPriceDetails ? t('reservations.hidePriceDetails') : t('reservations.showPriceDetails')}
            </Text>
            <Ionicons 
              name={showPriceDetails ? 'chevron-up' : 'chevron-down'} 
              size={16} 
              color="#000" 
            />
          </TouchableOpacity>
          
          <View style={[styles.priceRow, styles.totalRow, isRTL && {flexDirection: 'row-reverse'}]}>
            <Text style={[styles.totalLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.total')}</Text>
            <Text style={[styles.totalValue, isRTL && {textAlign: 'left'}]}>
              <Text>₪{priceDetails.totalPrice.toFixed(2)}</Text>
            </Text>
          </View>
          
          <View style={[styles.priceRow, isRTL && {flexDirection: 'row-reverse'}]}>
            <Text style={[styles.priceLabel, isRTL && {textAlign: 'right'}]}>{t('payment.dueNowConfirmationFee')}</Text>
            <Text style={[styles.priceValue, isRTL && {textAlign: 'left'}]}>
              <Text>₪{priceDetails.confirmationFee.toFixed(2)}</Text>
            </Text>
          </View>
          
          <View style={[styles.priceRow, isRTL && {flexDirection: 'row-reverse'}]}>
            <Text style={[styles.priceLabel, isRTL && {textAlign: 'right'}]}>{t('payment.dueAtCheckIn')}</Text>
            <Text style={[styles.priceValue, isRTL && {textAlign: 'left'}]}>
              <Text>₪{(priceDetails.totalPrice - priceDetails.confirmationFee).toFixed(2)}</Text>
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isRTL && {textAlign: 'right'}]}>{t('reservations.payWith')}</Text>
          
          <TouchableOpacity 
            style={[
              styles.paymentOption,
              isRTL && {flexDirection: 'row-reverse'},
              paymentMethod === 'card' && styles.paymentOptionSelected
            ]}
            onPress={() => setPaymentMethod('card')}
          >
            <View style={[styles.paymentOptionContent, isRTL && {flexDirection: 'row-reverse'}]}>
              <Ionicons name="card-outline" size={24} color="#000" />
              <Text style={[styles.paymentOptionText, isRTL && {textAlign: 'right', marginLeft: 0, marginRight: 10}]}>{t('reservations.creditOrDebitCard')}</Text>
            </View>
            {paymentMethod === 'card' && (
              <Ionicons name="checkmark-circle" size={24} color="#FF5A5F" />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.paymentOption,
              isRTL && {flexDirection: 'row-reverse'},
              paymentMethod === 'cash' && styles.paymentOptionSelected
            ]}
            onPress={() => setPaymentMethod('cash')}
          >
            <View style={[styles.paymentOptionContent, isRTL && {flexDirection: 'row-reverse'}]}>
              <Ionicons name="cash-outline" size={24} color="#000" />
              <Text style={[styles.paymentOptionText, isRTL && {textAlign: 'right', marginLeft: 0, marginRight: 10}]}>{t('reservations.cashOnCheckIn')}</Text>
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
            {paymentMethod === 'card' ? t('reservations.continue') : t('reservations.reviewAndConfirm')}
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
            <View style={[styles.modalHeader, isRTL && {flexDirection: 'row-reverse'}]}>
              <Text style={[styles.modalTitle, isRTL && {textAlign: 'right'}]}>
                {dateType === 'start' ? t('reservations.selectDate') : t('reservations.selectEndDate')}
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
                <Text style={styles.legendText}>{t('reservations.selected')}</Text>
              </View>
              
              {availabilityMode === 'available-by-default' ? (
                <View style={styles.legendItem}>
                  <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                  <Text style={styles.legendText}>{t('reservations.unavailable')}</Text>
                </View>
              ) : (
                <>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#E0E0E0' }]} />
                    <Text style={styles.legendText}>{t('reservations.unavailable')}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { 
                      backgroundColor: '#FFFFFF', 
                      borderWidth: 1, 
                      borderColor: '#4CAF50' 
                    }]} />
                    <Text style={styles.legendText}>{t('reservations.available')}</Text>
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
              theme={{
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#b6c1cd',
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
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '300',
                textDayFontSize: 16,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 16,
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
                }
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
                  ? t('reservations.availableByDefaultMode') 
                  : `${t('reservations.blockedByDefaultMode')} (${availableDates.length} ${t('reservations.availableDates')})`}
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
                <Text style={styles.saveButtonText}>{t('common.done')}</Text>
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
            <View style={[styles.modalHeader, isRTL && {flexDirection: 'row-reverse'}]}>
              <Text style={[styles.modalTitle, isRTL && {textAlign: 'right'}]}>{t('reservations.selectTime')}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowTimePicker(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.timePickerContainer}>
              <View style={styles.timeSection}>
                <Text style={[styles.timeLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.startTime')}</Text>
                <View style={[styles.timeInputRow, isRTL && {flexDirection: 'row-reverse'}]}>
                  <View style={styles.timeInputContainer}>
                    <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.hour')}</Text>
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
                    <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.minute')}</Text>
                    <TextInput
                      style={[styles.timeInput, isRTL && {textAlign: 'right'}]}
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
                    <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.period')}</Text>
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
                  <Text style={[styles.timeLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.endTime')}</Text>
                  <View style={[styles.timeInputRow, isRTL && {flexDirection: 'row-reverse'}]}>
                    <View style={styles.timeInputContainer}>
                      <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.hour')}</Text>
                      <TextInput
                        style={[styles.timeInput, isRTL && {textAlign: 'right'}]}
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
                      <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.minute')}</Text>
                      <TextInput
                        style={[styles.timeInput, isRTL && {textAlign: 'right'}]}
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
                      <Text style={[styles.timeInputLabel, isRTL && {textAlign: 'right'}]}>{t('reservations.period')}</Text>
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
                <Text style={styles.saveButtonText}>{t('common.done')}</Text>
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