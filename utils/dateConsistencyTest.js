/**
 * Date Consistency Test Utility
 * 
 * This file provides functions to test date handling consistency across the application.
 * Run this in a development environment to verify that dates are handled consistently.
 */

import { 
  toUTCDateString,
  createUTCDateTime,
  extractTimeFromDateTime,
  extractDateFromDateTime,
  startOfDay,
  endOfDay,
  ensureUTCDate,
  formatDate,
  formatTime
} from './dateUtils';

/**
 * Tests date handling consistency
 */
export const runDateConsistencyTests = () => {
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  // Helper function to run a test
  const runTest = (name, test) => {
    try {
      const result = test();
      if (result === true) {
        results.passed++;
        results.tests.push({ name, passed: true });
        console.log(`✅ PASSED: ${name}`);
      } else {
        results.failed++;
        results.tests.push({ name, passed: false, error: result || 'Test failed' });
        console.error(`❌ FAILED: ${name} - ${result || 'Test failed'}`);
      }
    } catch (error) {
      results.failed++;
      results.tests.push({ name, passed: false, error: error.message });
      console.error(`❌ FAILED: ${name} - ${error.message}`);
    }
  };

  // Test toUTCDateString
  runTest('toUTCDateString handles Date objects correctly', () => {
    const date = new Date('2023-08-18T12:00:00Z');
    const result = toUTCDateString(date);
    return result === '2023-08-18' || `Expected '2023-08-18', got '${result}'`;
  });

  runTest('toUTCDateString handles date strings correctly', () => {
    const result = toUTCDateString('2023-08-18T12:00:00Z');
    return result === '2023-08-18' || `Expected '2023-08-18', got '${result}'`;
  });

  // Test createUTCDateTime
  runTest('createUTCDateTime combines date and time correctly', () => {
    const result = createUTCDateTime('2023-08-18', '14:30:00');
    return result.includes('2023-08-18T14:30:00') || `Expected to include '2023-08-18T14:30:00', got '${result}'`;
  });

  // Test extractTimeFromDateTime
  runTest('extractTimeFromDateTime extracts time correctly', () => {
    const result = extractTimeFromDateTime('2023-08-18T14:30:45Z');
    return result === '14:30:45' || `Expected '14:30:45', got '${result}'`;
  });

  // Test extractDateFromDateTime
  runTest('extractDateFromDateTime extracts date correctly', () => {
    const result = extractDateFromDateTime('2023-08-18T14:30:45Z');
    return result === '2023-08-18' || `Expected '2023-08-18', got '${result}'`;
  });

  // Test startOfDay
  runTest('startOfDay sets time to beginning of day', () => {
    const date = new Date('2023-08-18T14:30:45Z');
    const result = startOfDay(date);
    return result.getHours() === 0 && 
           result.getMinutes() === 0 && 
           result.getSeconds() === 0 && 
           result.getMilliseconds() === 0 || 
           `Expected time to be 00:00:00.000, got ${result.getHours()}:${result.getMinutes()}:${result.getSeconds()}.${result.getMilliseconds()}`;
  });

  // Test endOfDay
  runTest('endOfDay sets time to end of day', () => {
    const date = new Date('2023-08-18T14:30:45Z');
    const result = endOfDay(date);
    return result.getHours() === 23 && 
           result.getMinutes() === 59 && 
           result.getSeconds() === 59 && 
           result.getMilliseconds() === 999 || 
           `Expected time to be 23:59:59.999, got ${result.getHours()}:${result.getMinutes()}:${result.getSeconds()}.${result.getMilliseconds()}`;
  });

  // Test ensureUTCDate
  runTest('ensureUTCDate handles date strings correctly', () => {
    const result = ensureUTCDate('2023-08-18');
    return result instanceof Date && !isNaN(result.getTime()) || 
           `Expected valid Date object, got ${result}`;
  });

  // Test formatDate
  runTest('formatDate formats dates consistently', () => {
    const date = new Date('2023-08-18T12:00:00Z');
    const result = formatDate(date);
    return typeof result === 'string' && result.includes('2023') || 
           `Expected formatted date string including year 2023, got ${result}`;
  });

  // Test formatTime
  runTest('formatTime formats times consistently', () => {
    const date = new Date('2023-08-18T14:30:00Z');
    const result = formatTime(date);
    return typeof result === 'string' && 
           (result.includes('2:30') || result.includes('14:30')) || 
           `Expected formatted time string including '2:30' or '14:30', got ${result}`;
  });

  // Test cross-component consistency
  runTest('Date handling is consistent between components', () => {
    // Create a date string as it would come from the backend
    const backendDateStr = '2023-08-18T14:30:00Z';
    
    // Process it as it would be in AvailabilityCalendar.js
    const availCalDate = ensureUTCDate(backendDateStr);
    const availCalDateStr = toUTCDateString(availCalDate);
    
    // Process it as it would be in calendar.js
    const hostCalDate = ensureUTCDate(backendDateStr);
    const hostCalDateStr = toUTCDateString(hostCalDate);
    
    // Process it as it would be in reserve/[id].js
    const reserveDate = ensureUTCDate(backendDateStr);
    const reserveDateStr = toUTCDateString(reserveDate);
    
    // All should produce the same date string
    return availCalDateStr === hostCalDateStr && 
           hostCalDateStr === reserveDateStr && 
           reserveDateStr === '2023-08-18' || 
           `Expected all components to produce '2023-08-18', got: AvailabilityCalendar=${availCalDateStr}, calendar.js=${hostCalDateStr}, reserve/[id].js=${reserveDateStr}`;
  });

  // Print summary
  console.log(`\n📊 TEST SUMMARY: ${results.passed} passed, ${results.failed} failed`);
  
  return results;
};

// Export a function to run the tests on demand
export default runDateConsistencyTests;
