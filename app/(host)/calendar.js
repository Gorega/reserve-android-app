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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { deleteRequest, getRequest, postRequest, putRequest } from '../../utils/api';

const { width } = Dimensions.get('window');

export default function CalendarScreen() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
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
    console.log(`Availability mode changed to: ${availabilityMode}`);
    
    // Force re-render of the modal content if it's open
    if (showBlockModal) {
      setShowBlockModal(false);
      setTimeout(() => setShowBlockModal(true), 100);
    }
    
    // Refresh calendar data when mode changes
    if (selectedListing) {
      console.log('Refreshing calendar data due to mode change');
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
      console.log('Fetching calendar data - clearing existing data first');
      
      // Clear existing data
      setMarkedDates({});
      setEvents([]);
      setSelectedDates({});
      
      // Fetch reservations
      console.log(`Fetching reservations for listing ${selectedListing.id}`);
      const reservationsResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/reservations`);
      
      // Fetch blocked dates
      console.log(`Fetching blocked dates for listing ${selectedListing.id}`);
      const blockedDatesResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates`);
      
      // Fetch availability settings and availability data
      console.log(`Fetching availability data for listing ${selectedListing.id}`);
      const availabilityResponse = await getRequest(`/api/hosts/listings/${selectedListing.id}/availability`);
      
      // Get availability mode from response
      let currentMode = availabilityMode;
      if (availabilityResponse.status === 'success') {
        const mode = availabilityResponse.data.mode || 'available-by-default';
        currentMode = mode;
        setAvailabilityMode(mode);
        console.log(`Calendar: Setting availability mode to ${mode}`);
      }
      
      const newMarkedDates = {};
      const newEvents = [];
      
      // Store availability data for reference
      const availabilityData = availabilityResponse.status === 'success' ? 
        availabilityResponse.data.availability || [] : [];
      
      console.log(`Processing data with availability mode: ${availabilityMode}`);
      console.log(`Found ${availabilityData.length} availability records`);
      
      // Process reservations
      if (reservationsResponse.status === 'success') {
        reservationsResponse.data.forEach(reservation => {
          // Validate reservation data
          if (!reservation.check_in_date || !reservation.check_out_date) {
            console.warn('Reservation missing dates:', reservation.id);
            return; // Skip this reservation
          }
          
          const startDate = new Date(reservation.check_in_date);
          const endDate = new Date(reservation.check_out_date);
          
          // Validate dates
          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            console.warn('Reservation has invalid dates:', reservation.id);
            return; // Skip this reservation
          }
          
          // Mark dates in calendar
          let currentDate = new Date(startDate);
          while (currentDate <= endDate) {
            const dateString = currentDate.toISOString().split('T')[0];
            newMarkedDates[dateString] = {
              selected: true,
              selectedColor: '#FF5A5F',
              marked: true,
              dotColor: '#FF5A5F'
            };
            currentDate.setDate(currentDate.getDate() + 1);
          }
          
          // Get guest information safely
          const guestName = reservation.guest && reservation.guest.name ? 
            reservation.guest.name : 'Guest';
          
          // Add to events
          newEvents.push({
            id: reservation.id,
            type: 'reservation',
            startDate: reservation.check_in_date,
            endDate: reservation.check_out_date,
            title: `Reservation: ${guestName}`,
            guestName: guestName,
            guests: reservation.guests_count || reservation.guests || 1,
            totalPrice: reservation.total_price,
            status: reservation.status
          });
        });
      }
      
      // Process blocked dates and available dates based on availability mode
      console.log(`Processing events with current mode: ${currentMode}`);
      
      if (currentMode === 'available-by-default') {
        console.log('Processing in available-by-default mode');
        
        // In available-by-default mode, we show blocked dates
        if (blockedDatesResponse.status === 'success') {
          console.log(`Processing ${blockedDatesResponse.data.length} blocked dates`);
          
          blockedDatesResponse.data.forEach(blockedDate => {
            // Get the correct date fields based on API response format
            const startDateField = blockedDate.startDate || blockedDate.start_date;
            const endDateField = blockedDate.endDate || blockedDate.end_date;
            
            // Validate blocked date data
            if (!startDateField || !endDateField) {
              console.warn('Blocked date missing date fields:', blockedDate.id);
              return; // Skip this blocked date
            }
            
            console.log(`Processing blocked date: ${startDateField} to ${endDateField}`);
            
            const startDate = new Date(startDateField);
            const endDate = new Date(endDateField);
            
            // Validate dates
            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
              console.warn('Blocked date has invalid dates:', blockedDate.id);
              return; // Skip this blocked date
            }
            
            // Check if it's a full day block or just hours
            const isFullDay = 
              startDate.getHours() === 0 && 
              startDate.getMinutes() === 0 && 
              endDate.getHours() === 23 && 
              endDate.getMinutes() === 59;
            
            // Mark dates in calendar
            let currentDate = new Date(startDate);
            currentDate.setHours(0, 0, 0, 0); // Reset time to start of day
            
            const endOfDay = new Date(endDate);
            endOfDay.setHours(23, 59, 59, 999); // Set to end of day
            
            while (currentDate <= endOfDay) {
              const dateString = currentDate.toISOString().split('T')[0];
              console.log(`Marking blocked date: ${dateString}`);
              
              // If it's a partial day block, use a different color/style
              if (!isFullDay) {
                newMarkedDates[dateString] = {
                  selected: true,
                  selectedColor: '#A9A9A9', // Lighter gray for partial blocks
                  marked: true,
                  dotColor: '#A9A9A9'
                };
              } else {
                newMarkedDates[dateString] = {
                  selected: true,
                  selectedColor: '#717171',
                  marked: true,
                  dotColor: '#717171'
                };
              }
              
              currentDate.setDate(currentDate.getDate() + 1);
            }
            
            // Add to events
            const reasonText = blockedDate.reason || 'No reason provided';
            const title = isFullDay ? 
              `Blocked: ${reasonText}` : 
              `Blocked (Partial): ${reasonText}`;
              
            newEvents.push({
              id: blockedDate.id,
              type: 'blocked',
              startDate: startDateField,
              endDate: endDateField,
              title: title,
              reason: blockedDate.reason,
              isFullDay: isFullDay
            });
          });
        }
      } else {
        console.log('Processing in blocked-by-default mode');
        
        // In blocked-by-default mode, we show available dates
        if (availabilityData.length > 0) {
          console.log(`Processing ${availabilityData.length} availability records`);
          
          // Group availability by date
          const availabilityByDate = {};
          
          availabilityData.forEach(avail => {
            if (!avail.is_available) return; // Skip unavailable slots
            
            const dateString = avail.date;
            console.log(`Found available slot for date: ${dateString}`);
            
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
            console.log(`Marking available date: ${dateString} with ${slots.length} slots`);
            
            // Mark the date as available in the calendar
            newMarkedDates[dateString] = {
              selected: true,
              selectedColor: '#4CAF50', // Green for available dates
              marked: true,
              dotColor: '#4CAF50'
            };
            
            // Add each availability slot as an event
            slots.forEach((slot, index) => {
              // Create start and end datetime strings
              const startDateTime = `${dateString}T${slot.start_time}`;
              const endDateTime = `${dateString}T${slot.end_time}`;
              
              console.log(`Adding available slot: ${startDateTime} to ${endDateTime}`);
              
              newEvents.push({
                id: `avail_${slot.id || index}`,
                type: 'available',
                startDate: startDateTime,
                endDate: endDateTime,
                title: `Available: ${slot.start_time} - ${slot.end_time}`,
                isFullDay: false
              });
            });
          });
        } else {
          console.log('No availability records found for blocked-by-default mode');
        }
      }
      
      console.log(`Processed ${newEvents.length} events and ${Object.keys(newMarkedDates).length} marked dates`);
      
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
    console.log(`Selected date: ${dateString}`);
    
    const newSelectedDates = { ...selectedDates };
    
    // Toggle selection of the date
    if (newSelectedDates[dateString]) {
      delete newSelectedDates[dateString];
      console.log(`Removed date from selection: ${dateString}`);
    } else {
      newSelectedDates[dateString] = {
        selected: true,
        selectedColor: '#008489'
      };
      console.log(`Added date to selection: ${dateString}`);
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
      
      // Debug: Log each selected date to understand the format
      console.log("Selected dates before processing:");
      selectedDatesList.forEach(dateStr => {
        console.log(`  Date string: ${dateStr}`);
      });
      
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
      
      console.log(`Managing dates in ${availabilityMode} mode`);
      console.log(`Selected dates: ${selectedDatesList.join(', ')}`);
      
      // If using time range, we need to apply it to each selected date
      if (useTimeRange) {
        if (availabilityMode === 'available-by-default') {
          // Create a separate block for each selected date with the specified time range
          const blockPromises = selectedDatesList.map(async (date) => {
            // Ensure we're using the correct date format without timezone issues
            // The date string from the calendar is already in YYYY-MM-DD format
            const formattedDate = date; // No conversion needed, already in correct format
            
            // Do NOT use Z suffix as it forces UTC interpretation
            const startDateTime = `${formattedDate}T${startTime24}:00`;
            const endDateTime = `${formattedDate}T${endTime24}:00`;
            
            console.log(`Selected date: ${formattedDate}`);
            console.log(`Time range: ${startTime24} to ${endTime24}`);
            console.log(`Full datetime: ${startDateTime} to ${endDateTime}`);
            
            console.log(`Blocking time range: ${startDateTime} to ${endDateTime}`);
            
            // Log the exact request we're sending to the API
            const requestData = {
              start_date: startDateTime,
              end_date: endDateTime,
              reason: blockReason
            };
            console.log(`API request data: ${JSON.stringify(requestData)}`);
            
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
            Alert.alert('Error', 'Some dates could not be blocked. Please try again.');
          }
        } else {
          // Set specific hours as available
          const availabilityPromises = selectedDatesList.map(async (date) => {
            // Ensure we're using the correct date format without timezone issues
            // The date string from the calendar is already in YYYY-MM-DD format
            const formattedDate = date; // No conversion needed, already in correct format
            
            console.log(`Setting available time range: ${formattedDate} ${startTime24} to ${endTime24}`);
            
            // Log the exact request we're sending to the API
            const requestData = {
              date: formattedDate,
              start_time: startTime24,
              end_time: endTime24,
              is_available: true,
              reason: blockReason
            };
            console.log(`API request data: ${JSON.stringify(requestData)}`);
            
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
            Alert.alert('Error', 'Some dates could not be set as available. Please try again.');
          }
        }
      } else {
        // For full day blocks, we can group consecutive dates together
        const dateRanges = [];
        let rangeStart = selectedDatesList[0];
        let rangeEnd = rangeStart;
        
        console.log("Building date ranges:");
        console.log(`  Initial range start: ${rangeStart}`);
        
        // Helper function to get the next day in YYYY-MM-DD format
        const getNextDay = (dateStr) => {
          // Parse the date string (which is in YYYY-MM-DD format)
          const [year, month, day] = dateStr.split('-').map(Number);
          
          // Create a new date with local timezone
          const date = new Date(year, month - 1, day); // Month is 0-indexed in JS Date
          
          // Add one day
          date.setDate(date.getDate() + 1);
          
          // Format back to YYYY-MM-DD
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        };
        
        // Group consecutive dates into ranges
        for (let i = 1; i < selectedDatesList.length; i++) {
          const currentDate = selectedDatesList[i];
          const nextDayAfterRangeEnd = getNextDay(rangeEnd);
          
          console.log(`  Checking: current=${currentDate}, nextAfterEnd=${nextDayAfterRangeEnd}`);
          
          // If dates are consecutive, extend the range
          if (currentDate === nextDayAfterRangeEnd) {
            rangeEnd = currentDate;
            console.log(`  Extended range end to: ${rangeEnd}`);
          } else {
            // Otherwise, save the current range and start a new one
            dateRanges.push({ start: rangeStart, end: rangeEnd });
            console.log(`  Added range: ${rangeStart} to ${rangeEnd}`);
            rangeStart = currentDate;
            rangeEnd = currentDate;
            console.log(`  New range start: ${rangeStart}`);
          }
        }
        
        // Add the last range
        dateRanges.push({ start: rangeStart, end: rangeEnd });
        console.log(`  Added final range: ${rangeStart} to ${rangeEnd}`);
        
        console.log(`Date ranges: ${JSON.stringify(dateRanges)}`);
        
        if (availabilityMode === 'available-by-default') {
          // Block each date range
          const blockPromises = dateRanges.map(async (range) => {
            // Use the date strings directly without conversion to avoid timezone issues
            // Add a specific time but ensure we're not adding timezone information
            // This is critical to prevent the day from shifting
            const startDateTime = `${range.start}T00:00:00`;
            const endDateTime = `${range.end}T23:59:59`;
            
            console.log(`Range start: ${range.start}, Range end: ${range.end}`);
            console.log(`Start datetime: ${startDateTime}, End datetime: ${endDateTime}`);
            
            console.log(`Blocking full day range: ${startDateTime} to ${endDateTime}`);
            
            // Log the exact request we're sending to the API
            const requestData = {
              start_date: startDateTime,
              end_date: endDateTime,
              reason: blockReason
            };
            console.log(`API request data: ${JSON.stringify(requestData)}`);
            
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
            Alert.alert('Error', 'Some dates could not be blocked. Please try again.');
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
              console.log(`Setting full day available: ${dateString}`);
              
              // Log the exact request we're sending to the API
              const requestData = {
                date: dateString,
                start_time: '00:00',
                end_time: '23:59',
                is_available: true
              };
              console.log(`API request data: ${JSON.stringify(requestData)}`);
              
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
            Alert.alert('Error', 'Some dates could not be set as available. Please try again.');
          }
        }
      }
    } catch (error) {
      console.error('Error managing dates:', error);
      Alert.alert('Error', 'Failed to update calendar. Please try again.');
    }
  };
  
  const handleDeleteBlockedDate = async (blockId) => {
    try {
      if (!selectedListing || !blockId) return;
      
      // Use the deleteRequest utility
      const response = await deleteRequest(`/api/hosts/listings/${selectedListing.id}/blocked-dates/${blockId}`);
      
      if (response.status === 'success') {
        // Refresh calendar data
        fetchCalendarData();
      } else {
        console.error('Error deleting blocked date:', response.message);
      }
    } catch (error) {
      console.error('Error deleting blocked date:', error);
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
    const { t, isRTL } = useLanguage();
    
    return (
      <View style={[
        styles.eventItem,
        item.type === 'reservation' ? styles.reservationEvent : 
        item.type === 'blocked' ? styles.blockedEvent : styles.availableEvent
      ]}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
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
              <Ionicons name="person-outline" size={14} color="#717171" style={{ marginRight: isRTL ? 0 : 5, marginLeft: isRTL ? 5 : 0 }} /> 
              {item.guestName || t('calendar.guestNameNotAvailable')}
            </Text>
            <Text style={styles.eventDetail}>
              <Ionicons name="people-outline" size={14} color="#717171" style={{ marginRight: isRTL ? 0 : 5, marginLeft: isRTL ? 5 : 0 }} /> 
              {typeof item.guests === 'number' ? t('calendar.guestsCount', { count: item.guests }) : t('calendar.guestCountNotAvailable')}
            </Text>
            <Text style={styles.eventDetail}>
              <Ionicons name="cash-outline" size={14} color="#717171" style={{ marginRight: isRTL ? 0 : 5, marginLeft: isRTL ? 5 : 0 }} /> 
              ${item.totalPrice ? item.totalPrice.toFixed(2) : '0.00'}
            </Text>
          </View>
        )}
        
        {(item.type === 'blocked' || item.type === 'available') && (
          <View style={styles.eventDetails}>
            <Text style={styles.eventDetail}>
              <Ionicons name="time-outline" size={14} color="#717171" style={{ marginRight: isRTL ? 0 : 5, marginLeft: isRTL ? 5 : 0 }} /> 
              {formatTime(item.startDate)} - {formatTime(item.endDate)}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const formatDateRange = (startDate, endDate) => {
    // Check if dates are valid
    if (!startDate || !endDate) {
      return 'Date not available';
    }
    
    try {
      // Parse dates carefully to avoid timezone issues
      let start, end;
      
      // Helper function to parse date strings consistently
      const parseDate = (dateString) => {
        if (dateString.includes('T')) {
          // Extract date parts
          const [datePart, timePart] = dateString.split('T');
          const [year, month, day] = datePart.split('-').map(Number);
          
          // Extract time parts with defaults
          let hours = 0, minutes = 0, seconds = 0;
          if (timePart) {
            const timeParts = timePart.split(':').map(Number);
            hours = timeParts[0] || 0;
            minutes = timeParts[1] || 0;
            seconds = timeParts[2] || 0;
          }
          
          // Create date using UTC to avoid timezone shifts
          return new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));
        } else {
          // For simple date strings
          const [year, month, day] = dateString.split('-').map(Number);
          return new Date(Date.UTC(year, month - 1, day));
        }
      };
      
      start = parseDate(startDate);
      end = parseDate(endDate);
      
      // Check if dates are valid Date objects
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        console.warn('Invalid date range:', startDate, endDate);
        return 'Invalid date';
      }
      
      // Check if dates are on the same day (using UTC to avoid timezone issues)
      const sameDay = 
        start.getUTCFullYear() === end.getUTCFullYear() && 
        start.getUTCMonth() === end.getUTCMonth() && 
        start.getUTCDate() === end.getUTCDate();
      
      const dateOptions = { month: 'short', day: 'numeric', timeZone: 'UTC' };
      
      if (sameDay) {
        return start.toLocaleDateString('en-US', dateOptions);
      } else {
        return `${start.toLocaleDateString('en-US', dateOptions)} - ${end.toLocaleDateString('en-US', dateOptions)}`;
      }
    } catch (error) {
      console.error('Error formatting date range:', error);
      return 'Date format error';
    }
  };
  
  const formatTime = (dateTimeString) => {
    if (!dateTimeString) {
      return 'Time not available';
    }
    
    try {
      // Parse the date carefully to avoid timezone issues
      let date;
      
      if (dateTimeString.includes('T')) {
        // Extract date and time parts
        const [datePart, timePart] = dateTimeString.split('T');
        const [year, month, day] = datePart.split('-').map(Number);
        
        // Extract time parts with defaults
        let hours = 0, minutes = 0, seconds = 0;
        if (timePart) {
          const timeParts = timePart.split(':').map(Number);
          hours = timeParts[0] || 0;
          minutes = timeParts[1] || 0;
          seconds = timeParts[2] || 0;
        }
        
        // Create date using UTC to avoid timezone shifts
        date = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));
      } else {
        date = new Date(dateTimeString);
      }
      
      if (isNaN(date.getTime())) {
        console.warn('Invalid date/time:', dateTimeString);
        return 'Invalid time';
      }
      
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
    } catch (error) {
      console.error('Error formatting time:', error);
      return 'Time format error';
    }
  };
  
  // Function to toggle availability mode
  const toggleAvailabilityMode = async (mode) => {
    try {
      if (!selectedListing) return;
      
      console.log(`Changing availability mode to: ${mode}`);
      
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
        console.log(`Successfully updated availability mode to: ${mode}`);
        
        // Update mode state
        setAvailabilityMode(mode);
        setShowAvailabilityModal(false);
        
        // Show confirmation to user
        Alert.alert(
          'Availability Mode Updated',
          mode === 'available-by-default' 
            ? 'Your listing is now available by default. You can block specific dates.'
            : 'Your listing is now blocked by default. You need to set specific dates as available.',
          [{ 
            text: 'OK',
            onPress: () => {
              console.log('Alert dismissed, refreshing calendar data');
              // Force a complete refresh of the calendar data
              fetchCalendarData();
            }
          }]
        );
      } else {
        console.error('Failed to update availability mode:', response);
        Alert.alert('Error', 'Failed to update availability mode. Please try again.');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error updating availability mode:', error);
      Alert.alert('Error', 'Failed to update availability mode. Please try again.');
      setLoading(false);
    }
  };

  // Update the header component to properly handle RTL
  const header = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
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
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
  };

  // Update modeIndicator to properly handle RTL
  const modeIndicatorStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginTop: 4,
  };

  // Update checkboxContainer to properly handle RTL
  const checkboxContainerStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginBottom: 10,
  };

  // Update timeInputContainer to properly handle RTL
  const timeInputContainerStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  };

  // Update viewSelector to properly handle RTL
  const viewSelectorStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  // Update modalHeader to properly handle RTL
  const modalHeaderStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  };

  // Update eventHeader to properly handle RTL
  const eventHeaderStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  };

  // Update selectedDatesContainer to properly handle RTL
  const selectedDatesContainerStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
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
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  // Update blockButton to properly handle RTL
  const blockButtonStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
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
          <Text style={styles.headerTitle}>{t('host.calendar')}</Text>
          <View style={modeIndicatorStyle}>
            <Ionicons 
              name={availabilityMode === 'available-by-default' ? "checkmark-circle" : "close-circle"} 
              size={14} 
              color={availabilityMode === 'available-by-default' ? "#4CAF50" : "#FF5A5F"} 
            />
            <Text style={[styles.modeText, { marginLeft: isRTL ? 0 : 4, marginRight: isRTL ? 4 : 0 }]}>
              {availabilityMode === 'available-by-default' 
                ? t('calendar.availableByDefault') 
                : t('calendar.blockedByDefault')}
            </Text>
          </View>
        </View>
        <View style={headerButtonsStyle}>
          <TouchableOpacity 
            style={[styles.settingsButton, { marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }]}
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
            <Text style={[styles.blockButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {availabilityMode === 'available-by-default' 
                ? t('calendar.blockDates') 
                : t('calendar.setAvailableDates')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {/* Listings Selector */}
      <View style={styles.listingsContainer}>
        <Text style={styles.sectionTitle}>{t('calendar.yourListings')}</Text>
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
          <Text style={styles.noListingsText}>{t('calendar.noListingsFound')}</Text>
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
              style={[styles.viewOption, calendarView === 'month' && styles.selectedView, 
                { marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }]}
              onPress={() => setCalendarView('month')}
            >
              <Text style={[styles.viewText, calendarView === 'month' && styles.selectedViewText]}>
                {t('calendar.month')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.viewOption, calendarView === 'list' && styles.selectedView]}
              onPress={() => setCalendarView('list')}
            >
              <Text style={[styles.viewText, calendarView === 'list' && styles.selectedViewText]}>
                {t('calendar.list')}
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
                textSectionTitleColor: '#717171',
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
                textDayHeaderFontWeight: '500',
                textDayFontSize: 16,
                textMonthFontSize: 18,
                textDayHeaderFontSize: 14,
                textAlign: isRTL ? 'right' : 'left',
                directionRTL: isRTL,
              }}
            />
          )}
          
          {/* Events List */}
          <View style={styles.eventsContainer}>
            <Text style={styles.sectionTitle}>
              {calendarView === 'month' ? t('calendar.upcomingEvents') : t('calendar.allEvents')}
            </Text>
            {events.length > 0 ? (
              events.map(event => (
                <View key={`${event.type}-${event.id}`}>
                  {renderEventItem({ item: event })}
                </View>
              ))
            ) : (
              <Text style={styles.noEventsText}>{t('calendar.noEventsFound')}</Text>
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
                  ? t('calendar.blockDates') 
                  : t('calendar.setAvailableDates')}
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
                ? t('calendar.selectDatesToBlock') 
                : t('calendar.selectDatesToMakeAvailable')}
            </Text>
            <Text style={styles.dateRangeText}>
              {Object.keys(selectedDates).length > 0 
                ? t('calendar.datesSelected', { count: Object.keys(selectedDates).length })
                : t('calendar.noDatesSelected')}
            </Text>
            {Object.keys(selectedDates).length > 0 && (
              <View style={selectedDatesContainerStyle}>
                {Object.keys(selectedDates)
                  .sort()
                  .slice(0, 3)
                  .map(date => (
                    <Text key={date} style={[styles.selectedDateItem, 
                      { marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }]}>
                      {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  ))}
                {Object.keys(selectedDates).length > 3 && (
                  <Text style={[styles.selectedDateItem, 
                    { marginRight: isRTL ? 0 : 8, marginLeft: isRTL ? 8 : 0 }]}>
                    +{Object.keys(selectedDates).length - 3} {t('calendar.more')}
                  </Text>
                )}
              </View>
            )}
            
            {/* Time Range Selection */}
            <View style={styles.timeRangeContainer}>
              <View style={checkboxContainerStyle}>
                <TouchableOpacity
                  style={[styles.checkbox, 
                    { marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }]}
                  onPress={() => setUseTimeRange(!useTimeRange)}
                >
                  {useTimeRange && <Ionicons name="checkmark" size={16} color={availabilityMode === 'available-by-default' ? "#FF5A5F" : "#4CAF50"} />}
                </TouchableOpacity>
                <Text style={styles.checkboxLabel}>
                  {availabilityMode === 'available-by-default' 
                    ? t('calendar.blockSpecificHours') 
                    : t('calendar.setSpecificHoursAvailable')}
                </Text>
              </View>
              
              {useTimeRange && (
                <View style={timeInputContainerStyle}>
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>{t('reservations.startTime')}</Text>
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
                  
                  <Text style={[styles.timeSeparator, 
                    { marginHorizontal: 10 }]}>
                    {t('calendar.to')}
                  </Text>
                  
                  <View style={styles.timeInput}>
                    <Text style={styles.timeLabel}>{t('reservations.endTime')}</Text>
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
            
            <Text style={styles.modalLabel}>{t('calendar.reasonOptional')}</Text>
            <TextInput
              style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
              value={blockReason}
              onChangeText={setBlockReason}
              placeholder={t('calendar.reasonPlaceholder')}
              placeholderTextColor="#BBBBBB"
            />
            
            <TouchableOpacity
              style={[styles.blockDatesButton, Object.keys(selectedDates).length === 0 && styles.disabledButton]}
              onPress={handleBlockDates}
              disabled={Object.keys(selectedDates).length === 0}
            >
              <Text style={styles.blockDatesButtonText}>
                {availabilityMode === 'available-by-default' 
                  ? t('calendar.blockDates') 
                  : t('calendar.setAsAvailable')}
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
              <Text style={styles.modalTitle}>{t('calendar.availabilitySettings')}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowAvailabilityModal(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalLabel}>{t('calendar.chooseAvailabilityMode')}</Text>
            
            <View style={styles.availabilityOptionContainer}>
              <TouchableOpacity 
                style={[
                  styles.availabilityOption,
                  availabilityMode === 'available-by-default' && styles.selectedAvailabilityOption
                ]}
                onPress={() => toggleAvailabilityMode('available-by-default')}
              >
                <View style={[styles.availabilityOptionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Ionicons 
                    name={availabilityMode === 'available-by-default' ? "radio-button-on" : "radio-button-off"} 
                    size={24} 
                    color={availabilityMode === 'available-by-default' ? "#FF5A5F" : "#717171"} 
                  />
                  <Text style={[styles.availabilityOptionTitle, 
                    { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>
                    {t('calendar.availableByDefault')}
                  </Text>
                </View>
                <Text style={[styles.availabilityOptionDescription, 
                  { paddingLeft: isRTL ? 0 : 34, paddingRight: isRTL ? 34 : 0 }]}>
                  {t('calendar.availableByDefaultDescription')}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.availabilityOption,
                  availabilityMode === 'blocked-by-default' && styles.selectedAvailabilityOption
                ]}
                onPress={() => toggleAvailabilityMode('blocked-by-default')}
              >
                <View style={[styles.availabilityOptionHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Ionicons 
                    name={availabilityMode === 'blocked-by-default' ? "radio-button-on" : "radio-button-off"} 
                    size={24} 
                    color={availabilityMode === 'blocked-by-default' ? "#FF5A5F" : "#717171"} 
                  />
                  <Text style={[styles.availabilityOptionTitle, 
                    { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>
                    {t('calendar.blockedByDefault')}
                  </Text>
                </View>
                <Text style={[styles.availabilityOptionDescription, 
                  { paddingLeft: isRTL ? 0 : 34, paddingRight: isRTL ? 34 : 0 }]}>
                  {t('calendar.blockedByDefaultDescription')}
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
    color: '#484848',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  modeText: {
    fontSize: 12,
    color: '#717171',
    marginLeft: 4,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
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
    marginLeft: 5,
    marginRight: I18nManager.isRTL ? 5 : 0,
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
    paddingHorizontal: 20,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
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
    fontWeight: '500',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },
  selectedListingName: {
    color: '#FFFFFF',
  },
  noListingsText: {
    fontSize: 14,
    color: '#717171',
    paddingHorizontal: 20,
    paddingVertical: 10,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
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
    color: '#484848',
    textAlign: I18nManager.isRTL ? 'right' : 'left',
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