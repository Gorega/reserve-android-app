/**
 * Date utilities for consistent date handling across the application
 */

/**
 * Converts a date string or Date object to a date string in YYYY-MM-DD format
 * preserving the local date regardless of timezone
 * @param {Date|string} date - Date object or date string
 * @returns {string} Date string in YYYY-MM-DD format
 */
export const toUTCDateString = (date) => {
  if (!date) return null;
  
  let dateObj;
  if (typeof date === 'string') {
    // If it's just a date string without time (YYYY-MM-DD), use it directly
    if (date.length === 10 && date.includes('-') && !date.includes('T')) {
      return date;
    }
    dateObj = new Date(date);
  } else {
    dateObj = date;
  }
  
  if (isNaN(dateObj.getTime())) {
    throw new Error('Invalid date');
  }
  
  // Use local date components to avoid timezone shifts
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};

/**
 * Converts a date string and time string to a datetime string
 * preserving the local date and time regardless of timezone
 * @param {string} dateStr - Date string in YYYY-MM-DD format
 * @param {string} timeStr - Time string in HH:MM:SS or HH:MM format
 * @returns {string} Datetime string in YYYY-MM-DDThh:mm:ss format
 */
export const createUTCDateTime = (dateStr, timeStr) => {
  if (!dateStr) return null;
  
  // Clean the date string to ensure it's in YYYY-MM-DD format
  const cleanDateStr = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
  
  // Ensure time has seconds
  const normalizedTime = timeStr && !timeStr.includes(':') 
    ? `${timeStr}:00:00` 
    : (timeStr || '00:00:00');
  
  // Ensure time has seconds if only hours and minutes are provided
  const timeWithSeconds = normalizedTime.split(':').length === 2 
    ? `${normalizedTime}:00` 
    : normalizedTime;
  
  // Create datetime string in YYYY-MM-DDThh:mm:ss format
  const dateTimeStr = `${cleanDateStr}T${timeWithSeconds}`;
  
  try {
    // Parse the date parts and time parts separately to avoid timezone issues
    const [year, month, day] = cleanDateStr.split('-').map(Number);
    const [hours, minutes, seconds] = timeWithSeconds.split(':').map(Number);
    
    // Create a new Date object with local timezone
    const dateObj = new Date(year, month - 1, day, hours, minutes, seconds);
    
    if (isNaN(dateObj.getTime())) {
      throw new Error(`Invalid date or time: ${dateTimeStr}`);
    }
    
    // Format the date back to YYYY-MM-DDThh:mm:ss
    const formattedYear = dateObj.getFullYear();
    const formattedMonth = String(dateObj.getMonth() + 1).padStart(2, '0');
    const formattedDay = String(dateObj.getDate()).padStart(2, '0');
    const formattedHours = String(dateObj.getHours()).padStart(2, '0');
    const formattedMinutes = String(dateObj.getMinutes()).padStart(2, '0');
    const formattedSeconds = String(dateObj.getSeconds()).padStart(2, '0');
    
    return `${formattedYear}-${formattedMonth}-${formattedDay}T${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
  } catch (error) {
    console.error('Error creating datetime:', error);
    throw new Error(`Invalid date or time: ${dateTimeStr}`);
  }
};

/**
 * Extracts time from a datetime string in HH:MM:SS format
 * @param {string} dateTimeStr - Datetime string
 * @returns {string} Time string in HH:MM:SS format
 */
export const extractTimeFromDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return null;
  
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return null;
    
    return date.toISOString().split('T')[1].substring(0, 8);
  } catch (error) {
    return null;
  }
};

/**
 * Extracts date from a datetime string in YYYY-MM-DD format
 * @param {string} dateTimeStr - Datetime string
 * @returns {string} Date string in YYYY-MM-DD format
 */
export const extractDateFromDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return null;
  
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return null;
    
    return date.toISOString().split('T')[0];
  } catch (error) {
    return null;
  }
};

/**
 * Checks if two date ranges overlap
 * @param {string|Date} start1 - Start of first range
 * @param {string|Date} end1 - End of first range
 * @param {string|Date} start2 - Start of second range
 * @param {string|Date} end2 - End of second range
 * @returns {boolean} True if ranges overlap
 */
export const doDateRangesOverlap = (start1, end1, start2, end2) => {
  const s1 = new Date(start1).getTime();
  const e1 = new Date(end1).getTime();
  const s2 = new Date(start2).getTime();
  const e2 = new Date(end2).getTime();
  
  return (s1 <= e2 && e1 >= s2);
};

/**
 * Creates a date object with time set to start of day (00:00:00)
 * preserving the local date
 * @param {string|Date} date - Date to set to start of day
 * @returns {Date} Date object set to start of day
 */
export const startOfDay = (date) => {
  // Use ensureUTCDate to properly parse the date with local timezone handling
  const dateObj = ensureUTCDate(date);
  if (!dateObj) return null;
  
  dateObj.setHours(0, 0, 0, 0);
  return dateObj;
};

/**
 * Creates a date object with time set to end of day (23:59:59.999)
 * preserving the local date
 * @param {string|Date} date - Date to set to end of day
 * @returns {Date} Date object set to end of day
 */
export const endOfDay = (date) => {
  // Use ensureUTCDate to properly parse the date with local timezone handling
  const dateObj = ensureUTCDate(date);
  if (!dateObj) return null;
  
  dateObj.setHours(23, 59, 59, 999);
  return dateObj;
};

/**
 * Formats a date for display with consistent timezone handling
 * @param {Date|string} date - Date to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date string
 */
export const formatDate = (date, options = {}) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  const defaultOptions = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric'
  };
  
  return new Intl.DateTimeFormat('en-US', { ...defaultOptions, ...options }).format(dateObj);
};

/**
 * Formats a time for display with consistent timezone handling
 * @param {Date|string} date - Date with time to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted time string
 */
export const formatTime = (date, options = {}) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) {
    return '';
  }
  
  const defaultOptions = { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true
  };
  
  return new Intl.DateTimeFormat('en-US', { ...defaultOptions, ...options }).format(dateObj);
};

/**
 * Ensures a date is properly parsed, preserving the local date regardless of timezone
 * @param {Date|string} date - Date to convert
 * @returns {Date} Date object
 */
export const ensureUTCDate = (date) => {
  if (!date) return null;
  
  // If it's a string, parse it
  if (typeof date === 'string') {
    // Handle the malformed date format with double T separators
    if (date.includes('T') && date.split('T').length > 2) {
      // Fix the format by taking only the first part up to the first T
      const parts = date.split('T');
      const fixedDateStr = `${parts[0]}T${parts[1].split('T')[0]}`;
      
      // Parse the fixed date string preserving local time
      const [datePart, timePart] = fixedDateStr.split('T');
      const [year, month, day] = datePart.split('-').map(Number);
      
      if (timePart) {
        const [hours, minutes, seconds] = timePart.split(':').map(Number);
        return new Date(year, month - 1, day, hours || 0, minutes || 0, seconds || 0);
      } else {
        return new Date(year, month - 1, day);
      }
    }
    
    // If it's a date-only string (YYYY-MM-DD)
    if (date.length === 10 && date.includes('-')) {
      const [year, month, day] = date.split('-').map(Number);
      return new Date(year, month - 1, day);
    }
    
    // If it has a time component (YYYY-MM-DDThh:mm:ss)
    if (date.includes('T')) {
      const [datePart, timePart] = date.split('T');
      const [year, month, day] = datePart.split('-').map(Number);
      
      if (timePart) {
        const [hours, minutes, seconds] = timePart.split(':').map(Number);
        return new Date(year, month - 1, day, hours || 0, minutes || 0, seconds || 0);
      } else {
        return new Date(year, month - 1, day);
      }
    }
    
    // Default case - let JavaScript handle it
    return new Date(date);
  }
  
  // If it's already a Date object
  return date;
};
