import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { getRequest, postRequest } from '../utils/api';

// Create the auth context
export const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(null);
  const [isHostMode, setIsHostMode] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load user data on app start
  useEffect(() => {
    loadUser();
  }, []);

  // Load user from token
  const loadUser = async () => {
    try {
      setLoading(true);
      const storedToken = await AsyncStorage.getItem('userToken');
      
      console.log('AuthContext - loadUser - storedToken:', !!storedToken);
      
      if (!storedToken) {
        console.log('AuthContext - No token found, resetting state');
        setToken(null);
        setUser(null);
        setIsHostMode(false);
        setIsInitialized(true);
        setLoading(false);
        return;
      }
      
      setToken(storedToken);
      
      // Fetch user profile
      const response = await getRequest('/api/users/profile');
      
      if (response.status === 'success') {
        console.log('AuthContext - User profile loaded successfully');
        setUser(response.data);
        
        // Don't change host mode here, let the component handle it
        const storedHostMode = await AsyncStorage.getItem('isHostMode');
        console.log('AuthContext - Current host mode:', storedHostMode);
        setIsHostMode(storedHostMode === 'true');
      } else {
        console.log('AuthContext - Failed to load user profile, resetting state');
        // If token is invalid, remove it
        await AsyncStorage.removeItem('userToken');
        // Don't reset host mode, just remove token
        setToken(null);
        setUser(null);
        setIsHostMode(false);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      await AsyncStorage.removeItem('userToken');
      // Don't reset host mode on error
      setToken(null);
      setUser(null);
      setIsHostMode(false);
    } finally {
      setIsInitialized(true);
      setLoading(false);
    }
  };

  // Login function
  const login = async (identifier, password) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await postRequest('/api/users/login', {
        identifier,
        password
      });
      
      if (response.status === 'success') {
        // Store the token
        const newToken = response.data.token;
        await AsyncStorage.setItem('userToken', newToken);
        setToken(newToken);
        setUser(response.data);
        
        // Reset host mode on login
        await AsyncStorage.setItem('isHostMode', 'false');
        setIsHostMode(false);
        
        return true;
      } else {
        setError(response.message || 'Login failed');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || 'Login failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await postRequest('/api/users/register', userData);
      
      if (response.status === 'success') {
        // Auto login after registration
        return await login(userData.phone || userData.email, userData.password);
      } else {
        setError(response.message || 'Registration failed');
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.message || 'Registration failed. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.setItem('isHostMode', 'false');
      setUser(null);
      setToken(null);
      setIsHostMode(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await postRequest('/api/users/profile', userData);
      
      if (response.status === 'success') {
        setUser(response.data);
        return true;
      } else {
        setError(response.message || 'Failed to update profile');
        return false;
      }
    } catch (error) {
      console.error('Update profile error:', error);
      setError(error.message || 'Failed to update profile. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update user data directly (for use in components)
  const updateUser = (userData) => {
    setUser(prevUser => ({
      ...prevUser,
      ...userData
    }));
  };

  // Become a host - SIMPLIFIED VERSION
  const becomeHost = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        setError('You must be logged in to become a host');
        return false;
      }
      
      // Step 1: Make sure user is a provider
      let updatedUser = {...user};
      if (!user.is_provider) {
        try {
          const response = await postRequest('/api/users/become-host');
          if (response.status === 'success') {
            updatedUser = {...user, is_provider: true};
            setUser(updatedUser);
          } else {
            setError(response.message || 'Failed to become a host');
            return false;
          }
        } catch (error) {
          console.error('API error:', error);
          setError('Failed to update provider status');
          return false;
        }
      }
      
      // Step 2: Set host mode in AsyncStorage
      await AsyncStorage.setItem('isHostMode', 'true');
      
      // Step 3: Update state
      setIsHostMode(true);
      
      // Step 4: Force reload user data to ensure everything is in sync
      await loadUser();
      
      return true;
    } catch (error) {
      console.error('Become host error:', error);
      setError(error.message || 'Failed to become a host. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Switch to guest mode
  const switchToGuestMode = async () => {
    await AsyncStorage.setItem('isHostMode', 'false');
    setIsHostMode(false);
    return true;
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!user;
  };

  // Context value
  const value = {
    user,
    token,
    loading,
    error,
    isHostMode,
    isInitialized,
    login,
    register,
    logout,
    updateProfile,
    updateUser,
    isAuthenticated,
    becomeHost,
    switchToGuestMode,
    loadUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 