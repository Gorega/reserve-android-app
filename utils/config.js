import { Platform } from 'react-native';

/**
 * Application Configuration
 */

// API base URL - adjust this to your backend server address
// For Android emulator, use 10.0.2.2 to access host machine's localhost
// For iOS simulator, use localhost
// For physical devices, use your computer's IP address on the network
export const API_BASE_URL = Platform.OS === 'android' ? 'http://192.168.1.162:8000' : 'http://localhost:8000';
