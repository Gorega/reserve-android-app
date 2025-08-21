import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  I18nManager,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../utils/languageContext';
import { deleteRequest, getRequest, postRequest, putRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';
import { toUTCDateString, createUTCDateTime, ensureUTCDate } from '../../utils/dateUtils';


export default function CalendarScreen() {
  // Always call hooks at the top level in the same order
  const { isRTL, language } = useLanguage();
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [markedDates, setMarkedDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [selectedDates, setSelectedDates] = useState({});
  const [calendarView, setCalendarView] = useState('month');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('05:00 PM');
  const [useTimeRange, setUseTimeRange] = useState(false);
  const [availabilityMode, setAvailabilityMode] = useState('available-by-default');
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  useEffect(() => {
    if (selectedListing) {
      fetchCalendarData();
    }
  }, [selectedListing, availabilityMode]);
  
  // Force UI update when availability mode changes
  useEffect(() => {    
    // Force re-render of the modal content if it's open
    if (showBlockModal) {
      setShowBlockModal(false);
      setTimeout(() => setShowBlockModal(true), 100);
    }
    
    // Refresh calendar data when mode changes
    if (selectedListing) {
      // Clear existing data
      setMarkedDates({});
      setEvents([]);
      // Fetch new data
      fetchCalendarData();
    }
  }, [availabilityMode]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await getRequest('/api/hosts/listings');
      if (response.status === 'success' && response.data.length > 0) {
        setListings(response.data);
        setSelectedListing(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCalendarData = async () => {
    if (!selectedListing) return;
    
    try {
      setLoading(true);
      
      // Clear existing data
      setMarkedDates({});
      setEvents([]);
      setSelectedDates({});
      
      // Fetch reservations
      const reservationsResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/reservations`);
      
      // Fetch blocked dates
      const blockedDatesResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates`);
      
      // Fetch availability settings and availability data
      const availabilityResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/availability`);
      
      // Get availability mode from response
      let currentMode = availabilityMode;
      if (availabilityResponse.status === 'success') {
        const mode = availabilityResponse.data.mode || 'available-by-default';
        currentMode = mode;
        setAvailabilityMode(mode);
      }
      
      const newMarkedDates = {};
      const newEvents = [];
      
      // Store availability data for reference
      const availabilityData = availabilityResponse.status === 'success' ? 
        availabilityResponse.data.availability || [] : [];
      
      
      // Process reservations
      if (reservationsResponse.status === 'success') {
        reservationsResponse.data.forEach(reservation => {
          // Validate reservation data
          if (!reservation.check_in_date || !reservation.check_out_date) {
            return; // Skip this reservation
          }
          
          // Use ensureUTCDate to properly parse dates with local timezone handling
          const startDate = ensureUTCDate(reservation.check_in_date);
          const endDate = ensureUTCDate(reservation.check_out_date);
          
          // Validate dates
          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return; // Skip this reservation
          }
          
          // Mark dates in calendar
          let currentDate = new Date(startDate);
          while (currentDate <= endDate) {
            const dateString = toUTCDateString(currentDate);
            newMarkedDates[dateString] = {
              selected: true,
              selectedColor: '#F44336', // Consistent red for reserved dates
              marked: true,
              dotColor: '#F44336',
              disabled: true,
              disableTouchEvent: true
            };
            currentDate.setDate(currentDate.getDate() + 1);
          }
          
          // Get guest information safely
          const guestName = reservation.guest && reservation.guest.name ? 
            reservation.guest.name : 'Guest';
          
          // Add to events - ensure proper date formatting
          newEvents.push({
            id: reservation.id,
            type: 'reservation',
            startDate: ensureUTCDate(reservation.check_in_date).toISOString(),
            endDate: ensureUTCDate(reservation.check_out_date).toISOString(),
            title: `Reservation: ${guestName}`,
            guestName: guestName,
            guests: reservation.guests_count || reservation.guests || 1,
            totalPrice: reservation.total_price,
            status: reservation.status
          });
        });
      }
            
      if (currentMode === 'available-by-default') {
        
        // In available-by-default mode, we show blocked dates
        if (blockedDatesResponse.status === 'success') {
          
          blockedDatesResponse.data.forEach(blockedDate => {
            // Get the correct date fields based on API response format
            // Handle both camelCase (startDate/endDate) and snake_case (start_date/end_date) formats
            const startDateField = blockedDate.startDate || blockedDate.start_date;
            const endDateField = blockedDate.endDate || blockedDate.end_date;
            
            // Validate blocked date data
            if (!startDateField || !endDateField) {
              return; // Skip this blocked date
            }
            
            try {
              // Extract date and time parts directly from YYYY-MM-DDTHH:MM:SS format
              // This avoids timezone conversion issues
              let startDateStr = startDateField;
              let endDateStr = endDateField;
              
              // Remove any timezone info if present
              if (typeof startDateStr === 'string' && startDateStr.includes('T')) {
                startDateStr = startDateStr.split('.')[0].replace('Z', '');
              }
              if (typeof endDateStr === 'string' && endDateStr.includes('T')) {
                endDateStr = endDateStr.split('.')[0].replace('Z', '');
              }
              
              // Parse start date/time components
              const [startDatePart, startTimePart] = startDateStr.split('T');
              const [endDatePart, endTimePart] = endDateStr.split('T');
              
              if (!startDatePart || !endDatePart || !startTimePart || !endTimePart) {
                return; // Skip if we can't parse the date/time
              }
              
              // Parse time components to check if it's a full day
              const [startHour, startMin] = startTimePart.split(':').map(Number);
              const [endHour, endMin] = endTimePart.split(':').map(Number);
              
              const isFullDay = 
                startHour === 0 && startMin === 0 && 
                endHour === 23 && (endMin === 59 || endMin === 0);
              
              // Parse date components for calendar marking
              const [startYear, startMonth, startDay] = startDatePart.split('-').map(Number);
              const [endYear, endMonth, endDay] = endDatePart.split('-').map(Number);
              
              // Create Date objects for calendar marking (local timezone)
              const startDate = new Date(startYear, startMonth - 1, startDay);
              const endDate = new Date(endYear, endMonth - 1, endDay);
              
              // Mark dates in calendar
              let currentDate = new Date(startDate);
              while (currentDate <= endDate) {
                const year = currentDate.getFullYear();
                const month = String(currentDate.getMonth() + 1).padStart(2, '0');
                const day = String(currentDate.getDate()).padStart(2, '0');
                const dateString = `${year}-${month}-${day}`;
                
                // Use consistent gray color for all blocked/unavailable dates
                newMarkedDates[dateString] = {
                  selected: true,
                  selectedColor: '#9E9E9E', // Consistent gray for blocked dates
                  marked: true,
                  dotColor: '#9E9E9E',
                  disabled: true,
                  disableTouchEvent: true
                };
                
                currentDate.setDate(currentDate.getDate() + 1);
              }
              
              // Add to events - use the cleaned date strings directly (no timezone conversion)
              const reasonText = blockedDate.reason || translations[language].static.noReasonProvided;
              const title = isFullDay ? 
                `${translations[language].static.blocked}: ${reasonText}` : 
                `${translations[language].static.blockedPartial}: ${reasonText}`;
                
              newEvents.push({
                id: blockedDate.id,
                type: 'blocked',
                startDate: startDateStr, // Use cleaned string directly
                endDate: endDateStr,     // Use cleaned string directly
                title: title,
                reason: blockedDate.reason,
                isFullDay: isFullDay
              });
            } catch (error) {
              console.error('Error processing blocked date:', error, blockedDate);
              return; // Skip this blocked date
            }
          });
        }
      } else {        
        // In blocked-by-default mode, we show available dates
        if (availabilityData.length > 0) {
          
          // Group availability by date
          const availabilityByDate = {};
          
          availabilityData.forEach(avail => {
            if (!avail.is_available) return; // Skip unavailable slots
            
            // Ensure we have a clean YYYY-MM-DD format without timezone
            let dateString = avail.date;
            
            // If the date includes timezone info (T or Z), extract just the date part
            if (typeof dateString === 'string' && (dateString.includes('T') || dateString.includes('Z'))) {
              const dateObj = new Date(dateString);
              dateString = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
            }
            
            if (!availabilityByDate[dateString]) {
              availabilityByDate[dateString] = [];
            }
            
            availabilityByDate[dateString].push({
              start_time: avail.start_time,
              end_time: avail.end_time,
              id: avail.id
            });
          });
          
          // Process each available date
          Object.keys(availabilityByDate).forEach(dateString => {
            const slots = availabilityByDate[dateString];
            
            // Mark the date as available in the calendar
            newMarkedDates[dateString] = {
              selected: true,
              selectedColor: '#4CAF50', // Consistent green for available dates
              marked: true,
              dotColor: '#4CAF50',
              disabled: false,
              disableTouchEvent: false
            };
            
            // Add each availability slot as an event
            slots.forEach((slot, index) => {
              try {
                // Create simple datetime strings without timezone conversion
                // Use the dateString directly as it's already in YYYY-MM-DD format
                const startDateTime = `${dateString}T${slot.start_time}`;
                const endDateTime = `${dateString}T${slot.end_time}`;
                
                newEvents.push({
                  id: `avail_${slot.id || index}`,
                  type: 'available',
                  startDate: startDateTime,
                  endDate: endDateTime,
                  title: `Available: ${slot.start_time} - ${slot.end_time}`,
                  isFullDay: false
                });
              } catch (error) {
                console.error(`Error creating event for slot ${index}:`, error);
              }
            });
          });
        } else {
        }
      }
            
      setMarkedDates(newMarkedDates);
      setEvents(newEvents);
    } catch (error) {
      console.error('Error fetching calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDayPress = (day) => {
    const dateString = day.dateString;
    
    const newSelectedDates = { ...selectedDates };
    
    // Toggle selection of the date
    if (newSelectedDates[dateString]) {
      delete newSelectedDates[dateString];
    } else {
      newSelectedDates[dateString] = {
        selected: true,
        selectedColor: '#008489'
      };
    }
    
    setSelectedDates(newSelectedDates);
    updateMarkedDatesWithSelection(newSelectedDates);
  };

  const updateMarkedDatesWithSelection = (newSelectedDates) => {
    const updatedMarkedDates = { ...markedDates };
    
    // Clear previous user selections
    Object.keys(updatedMarkedDates).forEach(date => {
      if (updatedMarkedDates[date].selected && updatedMarkedDates[date].selectedColor === '#008489') {
        delete updatedMarkedDates[date].selected;
        delete updatedMarkedDates[date].selectedColor;
      }
    });
    
    // Add new selections
    Object.keys(newSelectedDates).forEach(date => {
      updatedMarkedDates[date] = {
        ...updatedMarkedDates[date],
        selected: true,
        selectedColor: '#008489'
      };
    });
    
    setMarkedDates(updatedMarkedDates);
  };

      const handleBlockDates = async () => {
    const selectedDatesList = Object.keys(selectedDates);
    if (selectedDatesList.length === 0) return;
    
    try {
      // Sort the dates
      selectedDatesList.sort();
      
      
      // Convert 12-hour time format to 24-hour format
      const convert12to24 = (time12h) => {
        if (!time12h || typeof time12h !== 'string') {
          console.warn('Invalid time format:', time12h);
          return '00:00'; // Return default time if input is invalid
        }
        
        const [time, modifier] = time12h.split(' ');
        if (!time || !modifier) {
          console.warn('Invalid time format (missing time or AM/PM):', time12h);
          return '00:00';
        }
        
        let [hours, minutes] = time.split(':');
        if (!hours || !minutes) {
          console.warn('Invalid time format (missing hours or minutes):', time12h);
          return '00:00';
        }
        
        hours = hours.trim();
        minutes = minutes.trim();
        
        // Convert hours to number for validation
        let hoursNum = parseInt(hours, 10);
        if (isNaN(hoursNum) || hoursNum < 0 || hoursNum > 12) {
          console.warn('Invalid hours:', hours);
          hoursNum = 0;
        }
        
        if (hours === '12') {
          hoursNum = 0;
        }
        
        if (modifier.toUpperCase() === 'PM') {
          hoursNum += 12;
        }
        
        // Ensure hours is between 0-23
        hoursNum = Math.max(0, Math.min(23, hoursNum));
        
        // Format as two digits
        const formattedHours = hoursNum.toString().padStart(2, '0');
        const formattedMinutes = minutes.padStart(2, '0');
        
        return `${formattedHours}:${formattedMinutes}`;
      };
      
      // Get 24-hour format times for API
      const startTime24 = convert12to24(startTime);
      const endTime24 = convert12to24(endTime);
      
      
      // If using time range, we need to apply it to each selected date
      if (useTimeRange) {
        if (availabilityMode === 'available-by-default') {
          // Create a separate block for each selected date with the specified time range
          const blockPromises = selectedDatesList.map(async (date) => {
            // Ensure we're using the correct date format without timezone issues
            // The date string from the calendar is already in YYYY-MM-DD format
            const formattedDate = date; // No conversion needed, already in correct format
            
            // Use our utility function to create proper UTC datetime strings
            const startDateTime = createUTCDateTime(formattedDate, `${startTime24}:00`);
            const endDateTime = createUTCDateTime(formattedDate, `${endTime24}:00`);
                        
            // Log the exact request we're sending to the API
            const requestData = {
              start_date: startDateTime,
              end_date: endDateTime,
              reason: blockReason
            };
                        
            return postRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates`, requestData);
          });
          
          const responses = await Promise.all(blockPromises);
          
          // Check if all requests were successful
          const allSuccessful = responses.every(response => response.status === 'success');
          
          if (allSuccessful) {
            // Reset and refresh
            setBlockReason('');
            setSelectedDates({});
            setStartTime('09:00 AM');
            setEndTime('05:00 PM');
            setUseTimeRange(false);
            setShowBlockModal(false);
            fetchCalendarData();
          } else {
            Alert.alert(translations[language].static.error, translations[language].static.someDatesCouldNotBeBlocked);
          }
        } else {
          // Set specific hours as available
          const availabilityPromises = selectedDatesList.map(async (date) => {
            // Ensure we're using the correct date format without timezone issues
            // The date string from the calendar is already in YYYY-MM-DD format
            const formattedDate = date; // No conversion needed, already in correct format
                        
            // Log the exact request we're sending to the API
            const requestData = {
              date: formattedDate,
              start_time: startTime24,
              end_time: endTime24,
              is_available: true,
              reason: blockReason
            };
                        
            return postRequest(`/api/hosts/listings/${selectedListing.id}/availability`, requestData);
          });
          
          const responses = await Promise.all(availabilityPromises);
          
          // Check if all requests were successful
          const allSuccessful = responses.every(response => response.status === 'success');
          
          if (allSuccessful) {
            // Reset and refresh
            setBlockReason('');
            setSelectedDates({});
            setStartTime('09:00 AM');
            setEndTime('05:00 PM');
            setUseTimeRange(false);
            setShowBlockModal(false);
            fetchCalendarData();
          } else {
            console.error('Some availability requests failed:', responses);
            Alert.alert(translations[language].static.error, translations[language].static.someDatesCouldNotBeSetAsAvailable);
          }
        }
      } else {
        // For full day blocks, we can group consecutive dates together
        const dateRanges = [];
        let rangeStart = selectedDatesList[0];
        let rangeEnd = rangeStart;
        
              // Helper function to get the next day in YYYY-MM-DD format using our utility functions
      const getNextDay = (dateStr) => {
        // Parse the date string (which is in YYYY-MM-DD format)
        const date = ensureUTCDate(dateStr);
        
        // Add one day
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        
        // Format back to YYYY-MM-DD
        return toUTCDateString(nextDay);
      };
        
        // Group consecutive dates into ranges
        for (let i = 1; i < selectedDatesList.length; i++) {
          const currentDate = selectedDatesList[i];
          const nextDayAfterRangeEnd = getNextDay(rangeEnd);
                    
          // If dates are consecutive, extend the range
          if (currentDate === nextDayAfterRangeEnd) {
            rangeEnd = currentDate;
          } else {
            // Otherwise, save the current range and start a new one
            dateRanges.push({ start: rangeStart, end: rangeEnd });
            rangeStart = currentDate;
            rangeEnd = currentDate;
          }
        }
        
        // Add the last range
        dateRanges.push({ start: rangeStart, end: rangeEnd });
                
        if (availabilityMode === 'available-by-default') {
          // Block each date range
          const blockPromises = dateRanges.map(async (range) => {
            // Use the date strings directly without conversion to avoid timezone issues
            // Add a specific time but ensure we're not adding timezone information
            // This is critical to prevent the day from shifting
            const startDateTime = createUTCDateTime(range.start, '00:00:00');
            const endDateTime = createUTCDateTime(range.end, '23:59:59');
            
            
            // Log the exact request we're sending to the API
            const requestData = {
              start_date: startDateTime,
              end_date: endDateTime,
              reason: blockReason
            };
                        
            return postRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates`, requestData);
          });
          
          const responses = await Promise.all(blockPromises);
          
          // Check if all requests were successful
          const allSuccessful = responses.every(response => response.status === 'success');
          
          if (allSuccessful) {
            // Reset and refresh
            setBlockReason('');
            setSelectedDates({});
            setStartTime('09:00 AM');
            setEndTime('05:00 PM');
            setUseTimeRange(false);
            setShowBlockModal(false);
            fetchCalendarData();
          } else {
            console.error('Some block requests failed:', responses);
            Alert.alert(translations[language].static.error, translations[language].static.someDatesCouldNotBeBlocked);
          }
        } else {
          // Set full days as available
          const availabilityPromises = [];
          
          // For each date range, create individual availability entries for each day
          dateRanges.forEach(range => {
            // Helper function to get all dates in a range (inclusive)
            const getDatesInRange = (startStr, endStr) => {
              const dates = [];
              const [startYear, startMonth, startDay] = startStr.split('-').map(Number);
              const [endYear, endMonth, endDay] = endStr.split('-').map(Number);
              
              // Create start and end dates with local timezone
              const start = new Date(startYear, startMonth - 1, startDay);
              const end = new Date(endYear, endMonth - 1, endDay);
              
              // Loop through each day and format as YYYY-MM-DD
              const current = new Date(start);
              while (current <= end) {
                const year = current.getFullYear();
                const month = String(current.getMonth() + 1).padStart(2, '0');
                const day = String(current.getDate()).padStart(2, '0');
                dates.push(`${year}-${month}-${day}`);
                current.setDate(current.getDate() + 1);
              }
              
              return dates;
            };
            
            // Get all dates in the range
            const datesInRange = getDatesInRange(range.start, range.end);
            
            // Create availability entries for each date
            datesInRange.forEach(dateString => {              
              // Log the exact request we're sending to the API
              const requestData = {
                date: dateString,
                start_time: '00:00',
                end_time: '23:59',
                is_available: true
              };
                            
              // Add promise for this day
              availabilityPromises.push(
                postRequest(`/api/hosts/listings/${selectedListing.id}/availability`, requestData)
              );
            });
          });
          
          const responses = await Promise.all(availabilityPromises);
          
          // Check if all requests were successful
          const allSuccessful = responses.every(response => response.status === 'success');
          
          if (allSuccessful) {
            // Reset and refresh
            setBlockReason('');
            setSelectedDates({});
            setStartTime('09:00 AM');
            setEndTime('05:00 PM');
            setUseTimeRange(false);
            setShowBlockModal(false);
            fetchCalendarData();
          } else {
            console.error('Some availability requests failed:', responses);
            Alert.alert(translations[language].static.error, translations[language].static.someDatesCouldNotBeSetAsAvailable);
          }
        }
      }
    } catch (error) {
      console.error('Error managing dates:', error);
      Alert.alert(translations[language].static.error, translations[language].static.failedToUpdateCalendar);
    }
  };
  
  const handleDeleteBlockedDate = async (blockId) => {
    try {
      if (!selectedListing || !blockId) {
        console.warn('Missing selectedListing or blockId for deletion');
        return;
      }
            
      // Use the deleteRequest utility
      const response = await deleteRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates/${blockId}`);
      
      if (response.status === 'success') {
        // Refresh calendar data
        fetchCalendarData();
      } else {
        console.error('Error deleting blocked date:', response.message || response);
        Alert.alert(translations[language].static.error, translations[language].static.failedToDeleteBlockedDate || 'Failed to delete blocked date');
      }
    } catch (error) {
      console.error('Error deleting blocked date:', error);
      Alert.alert(translations[language].static.error, translations[language].static.failedToDeleteBlockedDate || 'Failed to delete blocked date');
    }
  };
  
  const handleDeleteAvailability = async (availabilityId) => {
    try {
      if (!selectedListing || !availabilityId) return;
      
      // Use the deleteRequest utility
      const response = await deleteRequest(`/api/hosts/listings/${selectedListing.id}/availability/${availabilityId}`);
      
      if (response.status === 'success') {
        // Refresh calendar data
        fetchCalendarData();
      } else {
        console.error('Error deleting availability:', response.message);
      }
    } catch (error) {
      console.error('Error deleting availability:', error);
    }
  };

  const renderListingItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.listingItem,
        selectedListing?.id === item.id && styles.selectedListingItem
      ]}
      onPress={() => setSelectedListing(item)}
    >
      <Text
        style={[
          styles.listingName,
          selectedListing?.id === item.id && styles.selectedListingName
        ]}
        numberOfLines={1}
      >
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  const renderEventItem = ({ item }) => {
    return (
      <View style={[
        styles.eventItem,
        item.type === 'reservation' ? styles.reservationEvent : 
        item.type === 'blocked' ? styles.blockedEvent : styles.availableEvent
      ]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <Text style={styles.eventTitle}>{item.title || 'Untitled Event'}</Text>
          {item.type === 'blocked' && (
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteBlockedDate(item.id)}
            >
              <Ionicons name="close-circle" size={20} color="#717171" />
            </TouchableOpacity>
          )}
          {item.type === 'available' && item.id.toString().startsWith('avail_') && (
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteAvailability(item.id.replace('avail_', ''))}
            >
              <Ionicons name="close-circle" size={20} color="#4CAF50" />
            </TouchableOpacity>
          )}
        </View>
        
        <Text style={styles.eventDate}>
          {formatDateRange(item.startDate, item.endDate)}
        </Text>
        
        {item.type === 'reservation' && (
          <View style={styles.eventDetails}>
            <Text style={styles.eventDetail}>
              <Ionicons name="person-outline" size={14} color="#717171" /> 
              {item.guestName || translations[language].static.guestNameNotAvailable}
            </Text>
            <Text style={styles.eventDetail}>
              <Ionicons name="people-outline" size={14} color="#717171" /> 
              {typeof item.guests === 'number' ? `${translations[language].static.guests}: ${item.guests}` : translations[language].static.guestCountNotAvailable}
            </Text>
            <Text style={styles.eventDetail}>
              <Ionicons name="cash-outline" size={14} color="#717171" /> 
              ${item.totalPrice ? item.totalPrice.toFixed(2) : '0.00'}
            </Text>
          </View>
        )}
        
        {(item.type === 'blocked' || item.type === 'available') && (
          <View style={styles.eventDetails}>
                          <Text style={styles.eventDetail}>
              <Ionicons name="time-outline" size={14} color="#717171" /> 
              {formatTimeString(item.startDate)} - {formatTimeString(item.endDate)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const formatDateRange = (startDate, endDate) => {
    // Check if dates are valid
    if (!startDate || !endDate) {
      return translations[language].static.dateNotAvailable;
    }
    
    try {
      // Extract date parts from YYYY-MM-DDTHH:MM:SS format
      const startDatePart = startDate.includes('T') ? startDate.split('T')[0] : startDate;
      const endDatePart = endDate.includes('T') ? endDate.split('T')[0] : endDate;
      
      // Parse dates directly from YYYY-MM-DD format
      const [startYear, startMonth, startDay] = startDatePart.split('-').map(Number);
      const [endYear, endMonth, endDay] = endDatePart.split('-').map(Number);
      
      // Create Date objects with local timezone to avoid shifts
      const start = new Date(startYear, startMonth - 1, startDay);
      const end = new Date(endYear, endMonth - 1, endDay);
      
      // Check if dates are valid
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        console.warn('Invalid date range:', startDate, endDate);
        return translations[language].static.invalidDate;
      }
      
      // Check if dates are on the same day
      const sameDay = startDatePart === endDatePart;
      
      const dateOptions = { month: 'short', day: 'numeric' };
      
      if (sameDay) {
        return start.toLocaleDateString('en-US', dateOptions);
      } else {
        return `${start.toLocaleDateString('en-US', dateOptions)} - ${end.toLocaleDateString('en-US', dateOptions)}`;
      }
    } catch (error) {
      console.error('Error formatting date range:', error, startDate, endDate);
      return translations[language].static.dateFormatError;
    }
  };
  
  const formatTimeString = (dateTimeString) => {
    if (!dateTimeString) {
      return translations[language].static.timeNotAvailable;
    }
    
    try {
      // Extract time part from YYYY-MM-DDTHH:MM:SS format
      if (!dateTimeString.includes('T')) {
        return translations[language].static.timeNotAvailable;
      }
      
      const timePart = dateTimeString.split('T')[1];
      if (!timePart) {
        return translations[language].static.timeNotAvailable;
      }
      
      // Parse time components (HH:MM:SS or HH:MM)
      const timeComponents = timePart.split(':');
      if (timeComponents.length < 2) {
        return translations[language].static.invalidTime;
      }
      
      let hours = parseInt(timeComponents[0], 10);
      const minutes = parseInt(timeComponents[1], 10);
      
      if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        return translations[language].static.invalidTime;
      }
      
      // Convert to 12-hour format
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 should be 12
      
      const formattedMinutes = minutes.toString().padStart(2, '0');
      
      return `${hours}:${formattedMinutes} ${ampm}`;
    } catch (error) {
      console.error('Error formatting time:', error, dateTimeString);
      return translations[language].static.timeFormatError;
    }
  };
  
  // Function to toggle availability mode
  const toggleAvailabilityMode = async (mode) => {
    try {
      if (!selectedListing) return;
            
      // Show loading indicator
      setLoading(true);
      
      // Clear existing data immediately
      setMarkedDates({});
      setEvents([]);
      setSelectedDates({});
      
      const response = await putRequest(`/api/hosts/listings/${selectedListing.id}/availability/mode`, {
        mode: mode
      });
      
      if (response.status === 'success') {        
        // Update mode state
        setAvailabilityMode(mode);
        setShowAvailabilityModal(false);
        
        // Show confirmation to user
        Alert.alert(
          translations[language].static.availabilityModeUpdated,
          mode === 'available-by-default' 
            ? translations[language].static.yourListingIsNowAvailableByDefaultYouCanBlockSpecificDates
            : translations[language].static.yourListingIsNowBlockedByDefaultYouNeedToSetSpecificDatesAsAvailable,
          [{ 
            text: translations[language].static.ok,
            onPress: () => {
              // Force a complete refresh of the calendar data
              fetchCalendarData();
            }
          }]
        );
      } else {
        console.error('Failed to update availability mode:', response);
        Alert.alert(translations[language].static.error, translations[language].static.failedToUpdateAvailabilityMode);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error updating availability mode:', error);
      Alert.alert(translations[language].static.error, translations[language].static.failedToUpdateAvailabilityMode);
      setLoading(false);
    }
  };

  // Update the header component to properly handle RTL
  const header = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  // Update the headerButtons to properly handle RTL
  const headerButtonsStyle = {
    flexDirection: 'row',
    alignItems: 'center',
  };

  // Update modeIndicator to properly handle RTL
  const modeIndicatorStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  };

  // Update checkboxContainer to properly handle RTL
  const checkboxContainerStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  };

  // Update timeInputContainer to properly handle RTL
  const timeInputContainerStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  };

  // Update viewSelector to properly handle RTL
  const viewSelectorStyle = {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  // Update modalHeader to properly handle RTL
  const modalHeaderStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  };

  // Update selectedDatesContainer to properly handle RTL
  const selectedDatesContainerStyle = {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  };

  // Update timeInputField to properly handle RTL
  const timeInputFieldStyle = {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  // Update blockButton to properly handle RTL
  const blockButtonStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF5A5F',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={header}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{translations[language].static.calendar}</Text>
          <View style={modeIndicatorStyle}>
            <Ionicons 
              name={availabilityMode === 'available-by-default' ? "checkmark-circle" : "close-circle"} 
              size={14} 
              color={availabilityMode === 'available-by-default' ? "#4CAF50" : "#FF5A5F"} 
            />
            <Text style={[styles.modeText]}>
              {availabilityMode === 'available-by-default' 
                ? translations[language].static.availableByDefault 
                : translations[language].static.blockedByDefault}
            </Text>
          </View>
        </View>
        <View style={headerButtonsStyle}>
          <TouchableOpacity 
            style={[styles.settingsButton]}
            onPress={() => setShowAvailabilityModal(true)}
          >
            <Ionicons name="settings-outline" size={18} color="#484848" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              blockButtonStyle,
              availabilityMode === 'blocked-by-default' && styles.availableButton
            ]}
            onPress={() => setShowBlockModal(true)}
          >
            <Ionicons 
              name={availabilityMode === 'available-by-default' ? "calendar-outline" : "calendar-sharp"} 
              size={18} 
              color="#FFFFFF" 
            />
            <Text style={[styles.blockButtonText]}>
              {availabilityMode === 'available-by-default' 
                ? translations[language].static.blockDates 
                : translations[language].static.setAvailableDates}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Listings Selector */}
      <View style={styles.listingsContainer}>
        <Text style={styles.sectionTitle}>{translations[language].static.yourListings}</Text>
        {listings.length > 0 ? (
          <FlatList
            data={listings}
            renderItem={renderListingItem}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listingsListContainer}
            inverted={isRTL}
          />
        ) : (
          <Text style={styles.noListingsText}>{translations[language].static.noListingsFound}</Text>
        )}
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : (
        <ScrollView style={styles.calendarContainer}>
          {/* Calendar View Selector */}
          <View style={viewSelectorStyle}>
            <TouchableOpacity
              style={[styles.viewOption, calendarView === 'month' && styles.selectedView]}
              onPress={() => setCalendarView('month')}
            >
              <Text style={[styles.viewText, calendarView === 'month' && styles.selectedViewText]}>
                {translations[language].static.month}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewOption, calendarView === 'list' && styles.selectedView]}
              onPress={() => setCalendarView('list')}
            >
              <Text style={[styles.viewText, calendarView === 'list' && styles.selectedViewText]}>
                {translations[language].static.list}
              </Text>
            </TouchableOpacity>
          </View>
          
          {/* Calendar */}
          {calendarView === 'month' && (
            <Calendar
              markedDates={markedDates}
              onDayPress={handleDayPress}
              monthFormat={'MMMM yyyy'}
              hideExtraDays={true}
              firstDay={1}
              onPressArrowLeft={subtractMonth => subtractMonth()}
              onPressArrowRight={addMonth => addMonth()}
              enableSwipeMonths={true}
              theme={{
                calendarBackground: '#FFFFFF',
                textSectionTitleColor: '#000000',
                selectedDayBackgroundColor: '#FF5A5F',
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: '#FF5A5F',
                dayTextColor: '#484848',
                textDisabledColor: '#BBBBBB',
                dotColor: '#FF5A5F',
                selectedDotColor: '#FFFFFF',
                arrowColor: '#FF5A5F',
                monthTextColor: '#484848',
                indicatorColor: '#FF5A5F',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: 'bold',
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 10,
                directionRTL: isRTL,
              }}
            />
          )}
          
          {/* Events List */}
          <View style={styles.eventsContainer}>
            <Text style={styles.sectionTitle}>
              {calendarView === 'month' ? translations[language].static.upcomingEvents : translations[language].static.allEvents}
            </Text>
            {events.length > 0 ? (
              events.map(event => (
                <View key={`${event.type}-${event.id}`}>
                  {renderEventItem({ item: event })}
                </View>
              ))
            ) : (
              <Text style={styles.noEventsText}>{translations[language].static.noEventsFound}</Text>
            )}
          </View>
        </ScrollView>
      )}
      
      {/* Block/Set Available Dates Modal */}
      <Modal
        visible={showBlockModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBlockModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={modalHeaderStyle}>
              <Text style={styles.modalTitle}>
                {availabilityMode === 'available-by-default' 
                  ? translations[language].static.blockDates 
                  : translations[language].static.setAvailableDates}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowBlockModal(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalLabel}>
              {availabilityMode === 'available-by-default' 
                ? translations[language].static.selectDatesToBlock 
                : translations[language].static.selectDatesToMakeAvailable}
            </Text>
            <Text style={styles.dateRangeText}>
              {Object.keys(selectedDates).length > 0 
                    ? `${translations[language].static.datesSelected}: ${Object.keys(selectedDates).length}`
                : translations[language].static.noDatesSelected}
            </Text>
            {Object.keys(selectedDates).length > 0 && (
              <View style={selectedDatesContainerStyle}>
                {Object.keys(selectedDates)
                  .sort()
                  .slice(0, 3)
                  .map(date => (
                    <Text key={date} style={[styles.selectedDateItem]}>
                      {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  ))}
                {Object.keys(selectedDates).length > 3 && (
                  <Text style={[styles.selectedDateItem]}>
                    +{Object.keys(selectedDates).length - 3} More
                  </Text>
                )}
              </View>
            )}
            
            {/* Time Range Selection */}
            <View style={styles.timeRangeContainer}>
              <View style={checkboxContainerStyle}>
                <TouchableOpacity
                  style={[styles.checkbox]}
                  onPress={() => setUseTimeRange(!useTimeRange)}
                >
                  {useTimeRange && <Ionicons name="checkmark" size={16} color={availabilityMode === 'available-by-default' ? "#FF5A5F" : "#4CAF50"} />}
                </TouchableOpacity>
                <Text style={styles.checkboxLabel}>
                  {availabilityMode === 'available-by-default' 
                    ? translations[language].static.blockSpecificHours 
                    : translations[language].static.setSpecificHoursAvailable}
                </Text>
              </View>
              
              {useTimeRange && (
                <View style={timeInputContainerStyle}>
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>{translations[language].static.startTime}</Text>
                    <TouchableOpacity
                      style={timeInputFieldStyle}
                      onPress={() => {
                        // Here you would normally show a time picker
                        // For simplicity, we'll toggle between common times
                        const times = [
                          '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
                          '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
                          '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
                        ];
                        const currentIndex = times.indexOf(startTime);
                        const nextIndex = (currentIndex + 1) % times.length;
                        setStartTime(times[nextIndex]);
                      }}
                    >
                      <Text style={styles.timeText}>{startTime}</Text>
                      <Ionicons name="chevron-down" size={16} color="#717171" />
                    </TouchableOpacity>
                  </View>
                  
                        <Text style={[styles.timeSeparator]}>
                    {translations[language].static.to}
                  </Text>
                  
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>{translations[language].static.endTime}</Text>
                    <TouchableOpacity
                      style={timeInputFieldStyle}
                      onPress={() => {
                        // Here you would normally show a time picker
                        // For simplicity, we'll toggle between common times
                        const times = [
                          '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
                          '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
                          '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
                        ];
                        const currentIndex = times.indexOf(endTime);
                        const nextIndex = (currentIndex + 1) % times.length;
                        setEndTime(times[nextIndex]);
                      }}
                    >
                      <Text style={styles.timeText}>{endTime}</Text>
                      <Ionicons name="chevron-down" size={16} color="#717171" />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
            
            <Text style={styles.modalLabel}>{translations[language].static.reasonOptional}</Text>
            <TextInput
              style={[styles.input]}
              value={blockReason}
              onChangeText={setBlockReason}
              placeholderTextColor="#BBBBBB"
            />
            
            <TouchableOpacity
              style={[styles.blockDatesButton, Object.keys(selectedDates).length === 0 && styles.disabledButton]}
              onPress={handleBlockDates}
              disabled={Object.keys(selectedDates).length === 0}
            >
              <Text style={styles.blockDatesButtonText}>
                {availabilityMode === 'available-by-default' 
                  ? translations[language].static.blockDates 
                  : translations[language].static.setAsAvailable}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Availability Mode Modal */}
      <Modal
        visible={showAvailabilityModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAvailabilityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={modalHeaderStyle}>
              <Text style={styles.modalTitle}>{translations[language].static.availabilitySettings}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowAvailabilityModal(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalLabel}>{translations[language].static.chooseAvailabilityMode}</Text>
            
            <View style={styles.availabilityOptionContainer}>
              <TouchableOpacity 
                style={[
                  styles.availabilityOption,
                  availabilityMode === 'available-by-default' && styles.selectedAvailabilityOption
                ]}
                onPress={() => toggleAvailabilityMode('available-by-default')}
              >
                <View style={[styles.availabilityOptionHeader]}>
                  <Ionicons 
                    name={availabilityMode === 'available-by-default' ? "radio-button-on" : "radio-button-off"} 
                    size={24} 
                    color={availabilityMode === 'available-by-default' ? "#FF5A5F" : "#717171"} 
                  />
                  <Text style={[styles.availabilityOptionTitle]}>
                    {translations[language].static.availableByDefault}
                  </Text>
                </View>
                <Text style={[styles.availabilityOptionDescription]}>
                      {translations[language].static.availableByDefaultDescription}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.availabilityOption,
                  availabilityMode === 'blocked-by-default' && styles.selectedAvailabilityOption
                ]}
                onPress={() => toggleAvailabilityMode('blocked-by-default')}
              >
                <View style={[styles.availabilityOptionHeader]}>
                  <Ionicons 
                    name={availabilityMode === 'blocked-by-default' ? "radio-button-on" : "radio-button-off"} 
                    size={24} 
                    color={availabilityMode === 'blocked-by-default' ? "#FF5A5F" : "#717171"} 
                  />
                  <Text style={[styles.availabilityOptionTitle]}>
                    {translations[language].static.blockedByDefault}
                  </Text>
                </View>
                <Text style={[styles.availabilityOptionDescription]}>
                    {translations[language].static.blockedByDefaultDescription}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  availabilityOptionContainer: {
    marginTop: 15,
  },
  availabilityOption: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },
  selectedAvailabilityOption: {
    borderColor: '#FF5A5F',
    backgroundColor: '#FFF8F8',
  },
  availabilityOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  availabilityOptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
    marginLeft: 10,
  },
  availabilityOptionDescription: {
    fontSize: 14,
    color: '#717171',
    paddingLeft: 34,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  timeText: {
    fontSize: 16,
    color: '#484848',
  },
  timeRangeContainer: {
    marginBottom: 20,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#484848',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeInput: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  timeInputField: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeSeparator: {
    marginHorizontal: 10,
    color: '#717171',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  headerTitleContainer: {
    flexDirection: 'column',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848'
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  modeText: {
    fontSize: 12,
    color: '#717171',
    marginLeft: 4
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingsButton: {
    padding: 8,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  blockButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF5A5F',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  availableButton: {
    backgroundColor: '#4CAF50',
  },
  blockButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
    fontSize: 14,
    marginLeft: 5
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingsContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
    marginBottom: 10,
    paddingHorizontal: 20
  },
  listingsListContainer: {
    paddingHorizontal: 15,
  },
  listingItem: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginHorizontal: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    backgroundColor: '#FFFFFF',
  },
  selectedListingItem: {
    backgroundColor: '#FF5A5F',
    borderColor: '#FF5A5F',
  },
  listingName: {
    fontSize: 14,
    color: '#484848',
    fontWeight: '500'
  },
  selectedListingName: {
    color: '#FFFFFF',
  },
  noListingsText: {
    fontSize: 14,
    color: '#717171',
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  calendarContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  viewSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  viewOption: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDDDDD',
  },
  selectedView: {
    backgroundColor: '#F7F7F7',
    borderColor: '#BBBBBB',
  },
  viewText: {
    fontSize: 14,
    color: '#484848'
  },
  selectedViewText: {
    fontWeight: '500',
  },
  eventsContainer: {
    padding: 15,
  },
  eventItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  reservationEvent: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF5A5F',
    borderRightWidth: I18nManager.isRTL ? 4 : 0,
    borderRightColor: I18nManager.isRTL ? '#FF5A5F' : 'transparent',
  },
  blockedEvent: {
    borderLeftWidth: 4,
    borderLeftColor: '#717171',
    borderRightWidth: I18nManager.isRTL ? 4 : 0,
    borderRightColor: I18nManager.isRTL ? '#717171' : 'transparent',
  },
  availableEvent: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    borderRightWidth: I18nManager.isRTL ? 4 : 0,
    borderRightColor: I18nManager.isRTL ? '#4CAF50' : 'transparent',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
    flex: 1,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  deleteButton: {
    padding: 5,
  },
  eventDate: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 10,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  eventDetails: {
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
    paddingTop: 10,
    marginTop: 5,
  },
  eventDetail: {
    fontSize: 14,
    color: '#484848',
    marginBottom: 5,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  noEventsText: {
    fontSize: 14,
    color: '#717171',
    padding: 10,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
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
    color: '#484848',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  closeButton: {
    padding: 5,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#717171',
    marginBottom: 8,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  dateRangeText: {
    fontSize: 16,
    color: '#484848',
    marginBottom: 10,
    fontWeight: '500',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  selectedDatesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  selectedDateItem: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    fontSize: 14,
    color: '#484848',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#484848',
    marginBottom: 20,
  },
  blockDatesButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#DDDDDD',
  },
  blockDatesButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});