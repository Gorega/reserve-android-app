import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { getRequest } from '../utils/api';
import { useLanguage } from '../utils/languageContext';
import { toUTCDateString, createUTCDateTime, extractTimeFromDateTime, extractDateFromDateTime, startOfDay, endOfDay, ensureUTCDate, formatTime } from '../utils/dateUtils';
import { configureCalendarLocale, initializeCalendarLocales } from '../utils/calendarLocalization';


// Translations for calendar interface
const availabilityTranslations = {
  en: {
    availability: 'Availability',
    availableDates: 'Available Dates',
    blockedDates: 'Blocked Dates',
    availableByDefault: 'Available by default',
    blockedByDefault: 'Blocked by default',
    availableDatesCount: 'Available dates',
    loading: 'Loading availability...',
    error: 'Failed to load availability',
    tryAgain: 'Try Again',
    selectDate: 'Select a date to view details',
    noAvailabilityInfo: 'No availability information',
    available: 'Available',
    blocked: 'Blocked',
    specialPricing: 'Special Pricing',
    viewCalendar: 'View Calendar',
    hideCalendar: 'Hide Calendar',
    availableHours: 'Available Hours',
    noAvailableHours: 'No specific hours available',
    from: 'From',
    to: 'To',
    specialPrice: 'Special Price',
    reason: 'Reason',
    disabled: 'Disabled'
  },
  ar: {
    availability: 'التوفر',
    availableDates: 'التواريخ المتاحة',
    blockedDates: 'التواريخ المحجوزة',
    availableByDefault: 'متاح افتراضيًا',
    blockedByDefault: 'محجوز افتراضيًا',
    availableDatesCount: 'التواريخ المتاحة',
    loading: 'جاري تحميل التوفر...',
    error: 'فشل في تحميل التوفر',
    tryAgain: 'حاول مرة أخرى',
    selectDate: 'اختر تاريخًا لعرض التفاصيل',
    noAvailabilityInfo: 'لا توجد معلومات عن التوفر',
    available: 'متاح',
    blocked: 'محجوز',
    specialPricing: 'تسعير خاص',
    viewCalendar: 'عرض التقويم',
    hideCalendar: 'إخفاء التقويم',
    availableHours: 'الساعات المتاحة',
    noAvailableHours: 'لا توجد ساعات محددة متاحة',
    from: 'من',
    to: 'إلى',
    specialPrice: 'سعر خاص',
    reason: 'السبب',
    disabled: 'معطل'
  },
  he: {
    availability: 'זמינות',
    availableDates: 'תאריכים זמינים',
    blockedDates: 'תאריכים חסומים',
    availableByDefault: 'זמין כברירת מחדל',
    blockedByDefault: 'חסום כברירת מחדל',
    availableDatesCount: 'תאריכים זמינים',
    loading: 'טוען זמינות...',
    error: 'נכשל בטעינת הזמינות',
    tryAgain: 'נסה שוב',
    selectDate: 'בחר תאריך להצגת פרטים',
    noAvailabilityInfo: 'אין מידע זמינות',
    available: 'זמין',
    blocked: 'חסום',
    specialPricing: 'תמחור מיוחד',
    viewCalendar: 'הצג לוח שנה',
    hideCalendar: 'הסתר לוח שנה',
    availableHours: 'שעות זמינות',
    noAvailableHours: 'אין שעות ספציפיות זמינות',
    from: 'מ',
    to: 'עד',
    specialPrice: 'מחיר מיוחד',
    reason: 'סיבה',
    disabled: 'מושבת'
  }
};

const AvailabilityCalendar = ({ listingId, onDateSelect, onDateSelection }) => {
  const { language, isRTL } = useLanguage();
  
  // Initialize calendar locales and configure current language
  useEffect(() => {
    initializeCalendarLocales();
    configureCalendarLocale(language);
  }, [language]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [blockedDates, setBlockedDates] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [availabilityMode, setAvailabilityMode] = useState('available-by-default');
  const [showCalendar, setShowCalendar] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableHours, setAvailableHours] = useState([]);
  const [loadingHours, setLoadingHours] = useState(false);
  const [specialPricing, setSpecialPricing] = useState([]);

  // Get translations for the current language
  const t = availabilityTranslations[language] || availabilityTranslations.en;
  
  // Format date for calendar (YYYY-MM-DD) using our utility function
  const formatCalendarDate = (date) => {
    return toUTCDateString(date);
  };

  // Fetch special pricing data
  const fetchSpecialPricing = async () => {
    if (!listingId) return;
    
    try {
      const response = await getRequest(`/api/special-pricing/listing/${listingId}`);
      
      if (response.status === 'success') {
        setSpecialPricing(response.data || []);
      }
    } catch (error) {
      console.log('Failed to load special pricing data:', error);
      // Don't set error state for special pricing as it's optional
    }
  };

  // Fetch availability data
  const fetchAvailability = async () => {
    if (!listingId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await getRequest(`/api/blocked-dates/listings/${listingId}`);
      
      if (response.status === 'success') {
        // Update availability mode from response if available
        if (response.availability_mode) {
          setAvailabilityMode(response.availability_mode);
        }
        
        // Process dates based on availability mode
        const processedDates = response.data.map(date => {
          // Handle dates with missing start/end times
          let startDate, endDate;
          
          if (date.date) {
            // If there's a date field, use it for both start and end
            startDate = ensureUTCDate(date.date);
            endDate = ensureUTCDate(date.date);
          } else if (date.start_datetime || date.start_date) {
            startDate = ensureUTCDate(date.start_datetime || date.start_date);
            endDate = date.end_datetime || date.end_date ? 
                     ensureUTCDate(date.end_datetime || date.end_date) : 
                     startDate; // Use start date as end date if end is missing
          } else {
            // If no date info at all, use current date (this is a fallback)
            const today = new Date();
            startDate = today;
            endDate = today;
          }
          
          // Extract time information for hourly availability
          let hours = null;
          if (startDate && endDate && date.start_datetime && date.end_datetime) {
            hours = {
              start: startDate,
              end: endDate
            };
          }
          
          return {
            id: date.id,
            start: startDate,
            end: endDate,
            reason: date.reason,
            isAvailable: date.is_available === true,
            hours: hours
          };
        });
        
        // Filter based on availability mode
        if (response.availability_mode === 'available-by-default') {
          // In available-by-default mode, we only care about blocked dates
          const blockedOnly = processedDates.filter(date => !date.isAvailable);
          setBlockedDates(blockedOnly);
          setAvailableDates([]);
        } else {
          // In blocked-by-default mode, we only care about available dates
          const availableOnly = processedDates.filter(date => date.isAvailable);
          setAvailableDates(availableOnly);
          setBlockedDates([]);
        }
      }
      
      // Also fetch special pricing data
      await fetchSpecialPricing();
    } catch (error) {
      setError('Failed to load availability data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch availability data on component mount
  useEffect(() => {
    fetchAvailability();
  }, [listingId]);

  // Create marked dates object for calendar
  const getMarkedDates = () => {
    const markedDates = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for comparison
    
    // First, disable all past dates
    const pastDate = new Date(today);
    pastDate.setDate(pastDate.getDate() - 365); // Go back a year
    
    let currentPastDate = new Date(pastDate);
    while (currentPastDate < today) {
      const dateString = formatCalendarDate(currentPastDate);
      markedDates[dateString] = {
        disabled: true,
        disableTouchEvent: true,
        customStyles: {
          container: {
            backgroundColor: '#F5F5F5',
            borderRadius: 16,
            opacity: 0.4
          },
          text: {
            color: '#BDBDBD',
            fontWeight: '400'
          }
        }
      };
      currentPastDate.setDate(currentPastDate.getDate() + 1);
    }
    
    // Handle availability based on mode
    if (availabilityMode === 'available-by-default') {
      // In available-by-default mode, mark future dates as available by default
      const futureDate = new Date(today);
      const sixMonthsLater = new Date(today);
      sixMonthsLater.setMonth(today.getMonth() + 6);
      
      let currentFutureDate = new Date(futureDate);
      while (currentFutureDate <= sixMonthsLater) {
        const dateString = formatCalendarDate(currentFutureDate);
        // Only mark if not already marked as past date
        if (!markedDates[dateString]) {
          markedDates[dateString] = {
            disabled: false,
            disableTouchEvent: false,
            customStyles: {
              container: {
                backgroundColor: '#E8F5E8', // Light green background
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#4CAF50' // Green border
              },
              text: {
                color: '#2E7D32', // Dark green text
                fontWeight: '600'
              }
            }
          };
        }
        currentFutureDate.setDate(currentFutureDate.getDate() + 1);
      }
      
      // Then mark blocked dates as disabled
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
            customStyles: {
              container: {
                backgroundColor: '#FFEBEE', // Light red background for blocked dates
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#F44336' // Red border
              },
              text: {
                color: '#D32F2F', // Dark red text
                fontWeight: '600'
              }
            }
          };
          currentDate.setDate(currentDate.getDate() + 1);
        }
      });
    } else {
      // In blocked-by-default mode, mark all future dates as disabled first
      const sixMonthsLater = new Date(today);
      sixMonthsLater.setMonth(today.getMonth() + 6);
      
      let currentDate = new Date(today);
      while (currentDate <= sixMonthsLater) {
        const dateString = formatCalendarDate(currentDate);
        // Only mark if not already marked as past date
        if (!markedDates[dateString]) {
          markedDates[dateString] = {
            disabled: true,
            disableTouchEvent: true,
            customStyles: {
              container: {
                backgroundColor: '#F5F5F5', // Light gray for disabled dates
                borderRadius: 16,
                opacity: 0.6 // Make disabled dates more visually distinct
              },
              text: {
                color: '#BDBDBD', // Lighter gray text
                fontWeight: '400'
              }
            }
          };
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // Then mark available dates as enabled
     availableDates.forEach(available => {
        if (!available.start) return;

        const dateString = formatCalendarDate(available.start);

        markedDates[dateString] = {
          disabled: false,
          disableTouchEvent: false,
          customStyles: {
            container: {
              backgroundColor: '#E8F5E8', // Light green background
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#4CAF50' // Green border
            },
            text: {
              color: '#2E7D32', // Dark green text
              fontWeight: '600',
            },
          },
        };
      });
    }
    
    // Mark selected date if any
    if (selectedDate) {
      const dateString = formatCalendarDate(new Date(selectedDate));
      markedDates[dateString] = {
        ...markedDates[dateString],
        selected: true,
        customStyles: {
          ...(markedDates[dateString]?.customStyles || {}),
          container: {
            ...(markedDates[dateString]?.customStyles?.container || {}),
            borderWidth: 2,
            borderColor: '#000'
          }
        }
      };
    }
    
    // Mark dates with special pricing
    specialPricing.forEach(pricing => {
      // Handle specific date special pricing
      if (pricing.date) {
        const dateString = formatCalendarDate(new Date(pricing.date));
        
        if (markedDates[dateString]) {
          // Add special pricing indicator to existing marked date
          markedDates[dateString] = {
            ...markedDates[dateString],
            marked: true,
            dotColor: '#FF9800', // Orange dot for special pricing
            customStyles: {
              ...markedDates[dateString].customStyles,
              container: {
                ...markedDates[dateString].customStyles?.container,
                borderWidth: 2,
                borderColor: '#FF9800', // Orange border
                backgroundColor: markedDates[dateString].disabled ? '#FFF3E0' : markedDates[dateString].customStyles?.container?.backgroundColor || '#FFF3E0'
              },
              text: {
                ...markedDates[dateString].customStyles?.text,
                color: markedDates[dateString].disabled ? '#E65100' : markedDates[dateString].customStyles?.text?.color || '#E65100'
              }
            }
          };
        } else {
          // Create new marked date for special pricing
          markedDates[dateString] = {
            marked: true,
            dotColor: '#FF9800',
            customStyles: {
              container: {
                borderWidth: 2,
                borderColor: '#FF9800',
                backgroundColor: '#FFF3E0', // Light orange background
                borderRadius: 16
              },
              text: {
                color: '#E65100', // Dark orange text
                fontWeight: '600'
              }
            }
          };
        }
      }
      
      // Handle recurring day-of-week special pricing
      if (pricing.day_of_week && pricing.is_recurring) {
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const targetDayIndex = dayNames.indexOf(pricing.day_of_week.toLowerCase());
        
        if (targetDayIndex !== -1) {
          // Mark all dates in the visible range that match this day of week
          const today = new Date();
          const sixMonthsLater = new Date();
          sixMonthsLater.setMonth(today.getMonth() + 6);
          
          let currentDate = new Date(today);
          while (currentDate <= sixMonthsLater) {
            if (currentDate.getDay() === targetDayIndex) {
              const dateString = formatCalendarDate(currentDate);
              
              if (markedDates[dateString]) {
                // Add special pricing indicator to existing marked date
                markedDates[dateString] = {
                  ...markedDates[dateString],
                  marked: true,
                  dotColor: '#FF9800',
                  customStyles: {
                    ...markedDates[dateString].customStyles,
                    container: {
                      ...markedDates[dateString].customStyles?.container,
                      borderWidth: 2,
                      borderColor: '#FF9800'
                    }
                  }
                };
              } else {
                // Create new marked date for special pricing
                markedDates[dateString] = {
                  marked: true,
                  dotColor: '#FF9800',
                  customStyles: {
                    container: {
                      borderWidth: 2,
                      borderColor: '#FF9800',
                      backgroundColor: '#FFF3E0',
                      borderRadius: 16
                    },
                    text: {
                      color: '#E65100',
                      fontWeight: '600'
                    }
                  }
                };
              }
            }
            currentDate.setDate(currentDate.getDate() + 1);
          }
        }
      }
    });
    
    // Mark today's date
    const todayString = formatCalendarDate(new Date());
    if (markedDates[todayString]) {
      markedDates[todayString] = {
        ...markedDates[todayString],
        customStyles: {
          ...(markedDates[todayString]?.customStyles || {}),
          text: {
            ...(markedDates[todayString]?.customStyles?.text || {}),
            fontWeight: 'bold'
          }
        }
      };
    }
    
    return markedDates;
  };

  // Fetch available hours for a specific date
  const fetchAvailableHours = async (dateString) => {
    if (!listingId || !dateString) return;
    
    setLoadingHours(true);
    
    try {
      // First check if we already have the data in our local state
      const selectedDateObj = new Date(dateString);
      const formattedDate = formatCalendarDate(selectedDateObj);
      
      // Initialize hours array
      let hoursForDate = [];
      
      if (availabilityMode === 'available-by-default') {
        // In available-by-default mode, check if the date is blocked
        const isDateBlocked = blockedDates.some(blocked => {
          if (!blocked.start || !blocked.end) return false;
          
          const blockStart = new Date(blocked.start);
          const blockEnd = new Date(blocked.end);
          blockStart.setHours(0, 0, 0, 0);
          blockEnd.setHours(23, 59, 59, 999);
          
          const dateToCheck = new Date(dateString);
          return dateToCheck >= blockStart && dateToCheck <= blockEnd;
        });
        
        if (!isDateBlocked) {
          // If not blocked, find any specific hours restrictions
          const hourlyBlocks = blockedDates.filter(blocked => {
            if (!blocked.start || !blocked.end || !blocked.hours) return false;
            
            const blockDate = new Date(blocked.start);
            blockDate.setHours(0, 0, 0, 0);
            
            const dateToCheck = new Date(dateString);
            dateToCheck.setHours(0, 0, 0, 0);
            
            return blockDate.getTime() === dateToCheck.getTime() && blocked.hours;
          });
          
          if (hourlyBlocks.length > 0) {
            // If we have hourly blocks, the available hours are the inverse
            // For simplicity, we'll just show the blocked hours for now
            hoursForDate = hourlyBlocks.map(block => ({
              start: block.hours.start,
              end: block.hours.end,
              isBlocked: true
            }));
          } else {
            // If no hourly blocks, the whole day is available
            const fullDay = {
              start: createUTCDateTime(dateString, '00:00:00'),
              end: createUTCDateTime(dateString, '23:59:59'),
              isBlocked: false
            };
            hoursForDate = [fullDay];
          }
        }
        // If date is blocked, hoursForDate remains empty
      } else {
        // In blocked-by-default mode, find available hours
        const availableSlots = availableDates.filter(available => {
          if (!available.start || !available.hours) return false;
          
          const availDate = new Date(available.start);
          availDate.setHours(0, 0, 0, 0);
          
          const dateToCheck = new Date(dateString);
          dateToCheck.setHours(0, 0, 0, 0);
          
          return availDate.getTime() === dateToCheck.getTime();
        });
        
        if (availableSlots.length > 0) {
          hoursForDate = availableSlots.map(slot => ({
            start: slot.hours?.start || createUTCDateTime(dateString, '00:00:00'),
            end: slot.hours?.end || createUTCDateTime(dateString, '23:59:59'),
            isBlocked: false
          }));
        }
      }
      
      setAvailableHours(hoursForDate);
    } catch (error) {
      console.error('Failed to fetch available hours:', error);
      setAvailableHours([]);
    } finally {
      setLoadingHours(false);
    }
  };

  const handleDayPress = (day) => {
    const dateString = day.dateString;
    
    // Check if the date is disabled
    const markedDates = getMarkedDates();
    const dateInfo = markedDates[dateString];
    
    // Prevent selection of disabled dates
    if (dateInfo && (dateInfo.disabled || dateInfo.disableTouchEvent)) {
      return; // Don't allow selection of disabled dates
    }
    
    setSelectedDate(dateString);
    fetchAvailableHours(dateString);
    
    // Call the onDateSelection prop if provided (for listing page)
    if (onDateSelection) {
      onDateSelection(dateString);
    }
    
    // Call the onDateSelect prop if provided (for other components)
    if (onDateSelect) {
      onDateSelect(dateString);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#FF5A5F" />
        <Text style={styles.loadingText}>{t.loading}</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{t.error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchAvailability}>
          <Text style={styles.retryButtonText}>{t.tryAgain}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.availability}</Text>
        <TouchableOpacity 
          style={styles.toggleButton}
          onPress={() => setShowCalendar(!showCalendar)}
        >
          <Text style={styles.toggleButtonText}>
            {showCalendar ? t.hideCalendar : t.viewCalendar}
          </Text>
          <Ionicons 
            name={showCalendar ? "chevron-up" : "chevron-down"} 
            size={16} 
            color="#FF5A5F" 
          />
        </TouchableOpacity>
      </View>
      
      {/* Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#E8F5E8', borderColor: '#4CAF50', borderWidth: 1, borderRadius: 8 }]} />
          <Text style={styles.legendText}>{t.available}</Text>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FFEBEE', borderColor: '#F44336', borderWidth: 1, borderRadius: 8 }]} />
          <Text style={styles.legendText}>{t.blocked}</Text>
        </View>
        
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#FFF3E0', borderColor: '#FF9800', borderWidth: 2, borderRadius: 8 }]} />
          <Text style={styles.legendText}>{t.specialPricing}</Text>
        </View>
        
      </View>
      
      {/* Availability mode indicator */}
      <View style={styles.modeContainer}>
        <Ionicons 
          name={availabilityMode === 'available-by-default' ? "information-circle-outline" : "alert-circle-outline"} 
          size={18} 
          color={availabilityMode === 'available-by-default' ? "#4CAF50" : "#FF5A5F"} 
        />
        <Text style={styles.modeText}>
          {availabilityMode === 'available-by-default' 
            ? t.availableByDefault 
            : `${t.blockedByDefault} (${availableDates.length} ${t.availableDatesCount})`}
        </Text>
      </View>
      
      {showCalendar && (
        <>
          <Calendar
            current={formatCalendarDate(new Date())}
            minDate={formatCalendarDate(new Date())}
            markingType="custom"
            markedDates={getMarkedDates()}
            onDayPress={handleDayPress}
            hideExtraDays={true}
            enableSwipeMonths={true}
            firstDay={isRTL ? 6 : 0} // Start with Saturday for RTL, Sunday for LTR
            // Apply localization based on selected language
            monthFormat={'MMMM yyyy'}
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
            // Custom day component
            dayComponent={({date, state, marking}) => {
              return (
                <TouchableOpacity
                  style={[
                    styles.dayContainer,
                    marking?.customStyles?.container,
                    marking?.selected && styles.selectedDay
                  ]}
                  onPress={() => handleDayPress({dateString: date.dateString})}
                >
                  <Text style={[
                    styles.dayText,
                    marking?.customStyles?.text,
                    state === 'disabled' && styles.disabledDayText
                  ]}>
                    {date.day}
                  </Text>
                </TouchableOpacity>
              );
            }}
            renderArrow={(direction) => (
              <Ionicons
                name={direction === 'left' ? (isRTL ? 'chevron-forward' : 'chevron-back') : (isRTL ? 'chevron-back' : 'chevron-forward')}
                size={20}
                color="#FF5A5F"
              />
            )}

          />
          
          {selectedDate && (
            <View style={styles.selectedDateInfo}>
              <Text style={styles.selectedDateText}>
                {new Date(selectedDate).toLocaleDateString(
                  language === 'en' ? 'en-US' : language === 'ar' ? 'ar-EG' : 'he-IL',
                  { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
                )}
              </Text>
              <Text style={styles.availabilityStatusText}>
                {availabilityMode === 'available-by-default' 
                  ? (getMarkedDates()[selectedDate]?.disabled ? t.blocked : t.available)
                  : (getMarkedDates()[selectedDate]?.disabled ? t.blocked : t.available)
                }
              </Text>
              
              {/* Special Pricing Section */}
              {(() => {
                // First check for exact date match
                let selectedDateSpecialPricing = specialPricing.find(pricing => 
                  pricing.date && formatCalendarDate(new Date(pricing.date)) === selectedDate
                );
                
                // If no exact date match, check for recurring day-of-week match
                if (!selectedDateSpecialPricing && selectedDate) {
                  const selectedDateObj = new Date(selectedDate);
                  const dayOfWeek = selectedDateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
                  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                  const dayName = dayNames[dayOfWeek];
                  
                  selectedDateSpecialPricing = specialPricing.find(pricing => 
                    pricing.day_of_week === dayName && pricing.is_recurring === true
                  );
                }
                
                if (selectedDateSpecialPricing) {
                  return (
                    <View style={styles.specialPricingInfo}>
                      <Text style={styles.specialPricingTitle}>{t.specialPrice}</Text>
                      <Text style={styles.specialPricingPrice}>
                        ${selectedDateSpecialPricing.price} / {selectedDateSpecialPricing.unit_type}
                      </Text>
                      {selectedDateSpecialPricing.reason && (
                        <Text style={styles.specialPricingReason}>
                          {t.reason}: {selectedDateSpecialPricing.reason}
                        </Text>
                      )}
                    </View>
                  );
                }
                return null;
              })()}
              
              {/* Available Hours Section */}
              {!getMarkedDates()[selectedDate]?.disabled && (
                <View style={styles.availableHoursContainer}>
                  <Text style={styles.availableHoursTitle}>{t.availableHours}</Text>
                  {loadingHours ? (
                    <ActivityIndicator size="small" color="#FF5A5F" style={styles.hoursLoading} />
                  ) : availableHours.length > 0 ? (
                    <View style={styles.hoursList}>
                      {availableHours.map((hourSlot, index) => (
                        <View key={index} style={styles.hourSlot}>
                          <View style={styles.hourRow}>
                            <Text style={styles.hourLabel}>{t.from}:</Text>
                            <Text style={styles.hourValue}>
                              {formatTime(ensureUTCDate(hourSlot.start), {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: language === 'en'
                              })}
                            </Text>
                          </View>
                          <View style={styles.hourRow}>
                            <Text style={styles.hourLabel}>{t.to}:</Text>
                            <Text style={styles.hourValue}>
                              {formatTime(ensureUTCDate(hourSlot.end), {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: language === 'en'
                              })}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.noHoursText}>{t.noAvailableHours}</Text>
                  )}
                </View>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  availableHoursContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  availableHoursTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  hoursLoading: {
    marginVertical: 10,
  },
  hoursList: {
    marginTop: 5,
  },
  hourSlot: {
    backgroundColor: '#f0f8ff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  hourLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  hourValue: {
    fontSize: 14,
    color: '#333',
  },
  noHoursText: {
    fontStyle: 'italic',
    color: '#888',
    marginVertical: 5,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginBottom:30
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleButtonText: {
    color: '#FF5A5F',
    marginRight: 5,
    fontWeight: '600',
  },
  legendContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#666',
  },
  modeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  modeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    color: '#FF5A5F',
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  dayContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  dayText: {
    fontSize: 14,
    textAlign: 'center',
  },
  disabledDayText: {
    color: '#d9e1e8',
  },
  selectedDay: {
    borderWidth: 2,
    borderColor: '#000',
  },
  headerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d4150',
    paddingTop: 6,
    paddingBottom: 10,
    textAlign: 'center',
  },
  selectedDateInfo: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  selectedDateText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  availabilityStatusText: {
    fontSize: 14,
    color: '#666',
  },
  specialPricingInfo: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FFFBF0',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  specialPricingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B8860B',
    marginBottom: 4,
  },
  specialPricingPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#DAA520',
    marginBottom: 4,
  },
  specialPricingReason: {
    fontSize: 12,
    color: '#8B7355',
    fontStyle: 'italic',
  },
});

export default AvailabilityCalendar;
