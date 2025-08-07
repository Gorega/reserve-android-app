import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from './config';

/**
 * Gets the current language from AsyncStorage
 * @returns {Promise<string>} - The current language code (ar, en, he)
 */
export const getCurrentLanguage = async () => {
  try {
    const language = await AsyncStorage.getItem('language');
    return language || 'ar'; // Default to Arabic if no language is set
  } catch (error) {
    console.error('Failed to get current language:', error);
    return 'ar'; // Default to Arabic on error
  }
};

/**
 * Safely parses JSON response, handling non-JSON responses
 * @param {Response} response - The fetch response
 * @returns {Promise<any>} - The parsed data or error object
 */
const safelyParseJSON = async (response) => {
  try {
    const text = await response.text();
    if (!text) return {};
    
    try {
      return JSON.parse(text);
    } catch (e) {
      // If it's not valid JSON, return an error object with the text
      console.warn('Invalid JSON response:', text.substring(0, 100) + '...');
      return {
        status: 'error',
        message: 'Invalid server response',
        rawText: text.substring(0, 100) + '...'
      };
    }
  } catch (error) {
    console.error('Error reading response:', error);
    return { status: 'error', message: 'Failed to read server response' };
  }
};

/**
 * Performs a GET request to the API
 * @param {string} url - The URL endpoint to fetch
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const getRequest = async (url, language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Make the API request
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Accept-Language': language,
        'Cookie': token ? `token=${token}` : '',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    });
    
    // Parse the response
    const data = await safelyParseJSON(res);
    
    // Return the data even if response is not OK, let the caller handle the error
    if (!res.ok) {
      console.warn(`API error: ${res.status}`, data);
      return {
        status: 'error',
        statusCode: res.status,
        message: data.message || res.statusText,
        data: data.data || null
      };
    }
    
    return data;
  } catch (err) {
    console.error('API GET request error:', err);
    return {
      status: 'error',
      message: err.message || 'Network error',
      error: err
    };
  }
};

/**
 * Performs a POST request to the API
 * @param {string} url - The URL endpoint to fetch
 * @param {object|FormData} body - The request body (object or FormData)
 * @param {boolean} isFormData - Whether the body is FormData
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const postRequest = async (url, body, isFormData = false, language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Prepare headers based on content type
    const headers = {
      'Accept': 'application/json',
      'Accept-Language': language,
      'Cookie': token ? `token=${token}` : '',
      'Authorization': token ? `Bearer ${token}` : ''
    };
    
    // Only set Content-Type for JSON requests, not for FormData
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    
    // Make the API request
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      credentials: 'include',
      headers: headers,
      body: isFormData ? body : JSON.stringify(body)
    });
    
    // Parse the response
    const data = await safelyParseJSON(res);
    
    // Return the data even if response is not OK, let the caller handle the error
    if (!res.ok) {
      console.warn(`API error: ${res.status}`, data);
      return {
        status: 'error',
        statusCode: res.status,
        message: data.message || res.statusText,
        data: data.data || null
      };
    }
    
    return data;
  } catch (err) {
    console.error('API POST request error:', err);
    return {
      status: 'error',
      message: err.message || 'Network error',
      error: err
    };
  }
};

/**
 * Performs a PUT request to the API
 * @param {string} url - The URL endpoint to fetch
 * @param {object} body - The request body
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const putRequest = async (url, body, language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Make the API request
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Accept-Language': language,
        'Cookie': token ? `token=${token}` : '',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify(body)
    });
    
    // Parse the response
    const data = await safelyParseJSON(res);
    
    // Check if response is ok
    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${data.message || res.statusText}`);
    }
    
    return data;
  } catch (err) {
    console.error('API PUT request error:', err);
    throw err;
  }
};

/**
 * Performs a DELETE request to the API
 * @param {string} url - The URL endpoint to fetch
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const deleteRequest = async (url, language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Make the API request
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Accept-Language': language,
        'Cookie': token ? `token=${token}` : '',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    });
    
    // Parse the response
    const data = await safelyParseJSON(res);
    
    // Check if response is ok
    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${data.message || res.statusText}`);
    }
    
    return data;
  } catch (err) {
    console.error('API DELETE request error:', err);
    throw err;
  }
};

/**
 * Uploads files with FormData to the API
 * @param {string} url - The URL endpoint to fetch
 * @param {object} data - The form data object
 * @param {Array} files - Array of file objects with uri, name, and type
 * @param {string} fileField - The field name for the files
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const uploadFiles = async (url, data = {}, files = [], fileField = 'photos', language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Create FormData instance
    const formData = new FormData();
    
    // Add regular data to FormData
    Object.keys(data).forEach(key => {
      // Skip photos array if it exists in data
      if (key !== 'photos') {
        // Convert objects to JSON strings
        if (typeof data[key] === 'object' && data[key] !== null) {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      }
    });
    
    console.log(`Preparing to upload ${files.length} files to ${url}`);
    
    // Add files to FormData
    files.forEach((file, index) => {
      // Validate file object
      if (!file || (!file.uri && typeof file !== 'string')) {
        console.warn(`Skipping invalid file at index ${index}`, file);
        return;
      }
      
      // Extract filename from URI
      const fileUri = file.uri || file;
      const uriParts = fileUri.split('/');
      const fileName = file.name || uriParts[uriParts.length - 1];
      
      // Create file object
      const fileObj = {
        uri: fileUri,
        name: fileName,
        type: file.type || 'image/jpeg'
      };
      
      console.log(`Adding file ${index + 1}/${files.length}:`, {
        name: fileObj.name,
        type: fileObj.type,
        uri: fileObj.uri.substring(0, 50) + '...' // Truncate URI for logging
      });
      
      formData.append(fileField, fileObj);
    });
    
    // For debugging
    const formDataEntries = [];
    for (let [key, value] of formData._parts) {
      if (typeof value === 'object' && value.uri) {
        formDataEntries.push(`${key}: [File object: ${value.name}]`);
      } else {
        formDataEntries.push(`${key}: ${value}`);
      }
    }
    console.log('FormData entries:', formDataEntries);
    
    console.log(`Sending POST request to ${API_BASE_URL}${url}`);
    
    // Make the API request
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        // Don't set Content-Type here, it will be set automatically with the boundary
        'Accept-Language': language,
        'Cookie': token ? `token=${token}` : '',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: formData
    });
    
    console.log(`Response status: ${res.status}`);
    
    // Parse the response
    const responseData = await safelyParseJSON(res);
    
    // Check if response is ok
    if (!res.ok) {
      console.error(`API error: ${res.status}`, responseData);
      throw new Error(`API error: ${res.status} ${responseData.message || res.statusText}`);
    }
    
    return responseData;
  } catch (err) {
    console.error('API file upload error:', err);
    throw err;
  }
};

/**
 * Updates a resource with files using FormData and PUT method
 * @param {string} url - The URL endpoint to fetch
 * @param {object} data - The form data object
 * @param {Array} files - Array of file objects with uri, name, and type
 * @param {string} fileField - The field name for the files
 * @param {string} language - The language code (ar, en, he)
 * @returns {Promise<any>} - The response data
 */
export const updateWithFiles = async (url, data = {}, files = [], fileField = 'photos', language = 'ar') => {
  try {
    // Get authentication token if available
    const token = await AsyncStorage.getItem('userToken');
    
    // Create FormData instance
    const formData = new FormData();
    
    // Add regular data to FormData
    Object.keys(data).forEach(key => {
      // Skip photos array if it exists in data
      if (key !== 'photos') {
        // Convert objects to JSON strings
        if (typeof data[key] === 'object' && data[key] !== null) {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      }
    });
    
    console.log(`Preparing to update with ${files.length} files to ${url}`);
    
    // Add files to FormData
    files.forEach((file, index) => {
      // Skip files that are already on the server (URLs)
      if (file.uri && file.uri.startsWith('http')) {
        console.log(`Skipping existing file: ${file.uri}`);
        return;
      }
      
      // Validate file object
      if (!file || (!file.uri && typeof file !== 'string')) {
        console.warn(`Skipping invalid file at index ${index}`, file);
        return;
      }
      
      // Extract filename from URI
      const fileUri = file.uri || file;
      const uriParts = fileUri.split('/');
      const fileName = file.name || uriParts[uriParts.length - 1];
      
      // Create file object
      const fileObj = {
        uri: fileUri,
        name: fileName,
        type: file.type || 'image/jpeg'
      };
      
      console.log(`Adding file ${index + 1}/${files.length}:`, {
        name: fileObj.name,
        type: fileObj.type,
        uri: fileObj.uri.substring(0, 50) + '...' // Truncate URI for logging
      });
      
      formData.append(fileField, fileObj);
    });
    
    // For debugging
    const formDataEntries = [];
    for (let [key, value] of formData._parts) {
      if (typeof value === 'object' && value.uri) {
        formDataEntries.push(`${key}: [File object: ${value.name}]`);
      } else {
        formDataEntries.push(`${key}: ${value}`);
      }
    }
    console.log('FormData entries:', formDataEntries);
    
    // Since we can't directly use PUT with FormData in many APIs,
    // we'll use POST with a _method field to simulate PUT
    formData.append('_method', 'PUT');
    
    console.log(`Sending POST request with _method=PUT to ${API_BASE_URL}${url}`);
    
    // Make the API request with POST method but simulate PUT
    const res = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST', // Use POST but simulate PUT with _method field
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        // Don't set Content-Type here, it will be set automatically with the boundary
        'Accept-Language': language,
        'Cookie': token ? `token=${token}` : '',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: formData
    });
    
    console.log(`Response status: ${res.status}`);
    
    // Parse the response
    const responseData = await safelyParseJSON(res);
    
    // Check if response is ok
    if (!res.ok) {
      console.error(`API error: ${res.status}`, responseData);
      throw new Error(`API error: ${res.status} ${responseData.message || res.statusText}`);
    }
    
    return responseData;
  } catch (err) {
    console.error('API update with files error:', err);
    throw err;
  }
}; 