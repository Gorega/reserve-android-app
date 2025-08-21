import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { deleteRequest, getRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';

// Helper function to get price from listing with pricing_details support
const getPriceFromListing = (item) => {
  // Check if pricing_details exists and has entries
  // Check if pricing_options exists and has entries
  if (item.pricing_options && Array.isArray(item.pricing_options) && item.pricing_options.length > 0) {
    // Find default pricing option or use the first one
    const defaultOption = item.pricing_options.find(option => option.is_default) || item.pricing_options[0];
    return parseFloat(defaultOption.price).toFixed(0);
  } else {
    // Fallback to legacy pricing fields
    if (item.price_per_hour) {
      return parseFloat(item.price_per_hour).toFixed(0);
    } else if (item.price_per_day) {
      return parseFloat(item.price_per_day).toFixed(0);
    } else if (item.price_per_half_night) {
      return parseFloat(item.price_per_half_night).toFixed(0);
    } else {
      return '0';
    }
  }
};

// Helper function to get price label based on listing
const getPriceLabelFromListing = (item,language) => {
   // Check if pricing_details exists and has entries
   if (item.pricing_options && Array.isArray(item.pricing_options) && item.pricing_options.length > 0) {
    // Find default pricing option or use the first one
    const defaultOption = item.pricing_options.find(option => option.is_default) || item.pricing_options[0];
    const unitType = defaultOption.unit_type;
    const duration = defaultOption.duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 
        ? `${duration} ${translations[language].static.hours}` 
        : translations[language].static.hour;
    } else if (unitType === 'day') {
      return duration > 1 
        ? `${duration} ${translations[language].static.days}` 
        : translations[language].static.day;
    } else if (unitType === 'night') {
      return duration > 1 
        ? `${duration} ${translations[language].static.nights}` 
        : translations[language].static.night;
    } else {
      return unitType;
    }
  } else if (item.price_duration && item.price_unit_type) {
    // Use price_duration and price_unit_type if available
    const unitType = item.price_unit_type;
    const duration = item.price_duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 
        ? `${duration} ${translations[language].static.hours}` 
        : translations[language].static.hour;
    } else if (unitType === 'day') {
      return duration > 1 
        ? `${duration} ${translations[language].static.days}` 
        : translations[language].static.day;
    } else if (unitType === 'night') {
      return duration > 1 
        ? `${duration} ${translations[language].static.nights}` 
        : translations[language].static.night;
    } else {
      return unitType;
    }
  } else {
    // Fallback to legacy pricing fields
    if (item.unit_type === 'hour') {
      return translations[language].static.hour;
    } else if (item.unit_type === 'day') {
      return translations[language].static.day;
    } else if (item.unit_type === 'night') {
      return translations[language].static.night;
    } else {
      return item.unit_type;
    }
  }
};

export default function WishlistsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isRTL,language } = useLanguage();
  const [activeTab, setActiveTab] = useState('properties'); // Changed default to 'properties'
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch wishlist data
  const fetchWishlistData = async () => {
    try {
      setLoading(true);
      const response = await getRequest('/api/wishlists');
      
      if (response.status === 'success') {
        setWishlistItems(response.data.wishlist);
        setError(null);
      } else {
        setError('Failed to load wishlist');
      }
    } catch (error) {
      console.error('Error fetching wishlist data:', error);
      setError('Error loading wishlist');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (isAuthenticated()) {
      fetchWishlistData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchWishlistData();
  };

  // Remove from wishlist
  const removeFromWishlist = async (listingId) => {
    try {
      const response = await deleteRequest(`/api/wishlists/${listingId}`);
      
      if (response.status === 'success') {
        // Update the local state
        setWishlistItems(wishlistItems.filter(item => item.listing_id !== listingId));
        Alert.alert(translations[language].static.success, translations[language].static.itemRemovedFromWishlist);
      } else {
        Alert.alert(translations[language].static.error, translations[language].static.failedToRemoveItemFromWishlist);
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      Alert.alert(translations[language].static.error, translations[language].static.somethingWentWrong);
    }
  };

  // Navigate to listing details
  const navigateToListing = (listingId) => {
    router.push(`/listing/${listingId}`);
  };

  // Navigate to login screen
  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  // Render saved property item
  const renderSavedPropertyItem = ({ item }) => (
    <Pressable 
      style={[styles.savedPropertyCard]}
      onPress={() => navigateToListing(item.listing_id)}
    >
      <Image 
        source={{ uri: item.cover_image || 'https://via.placeholder.com/80?text=No+Image' }} 
        style={styles.savedPropertyImage} 
      />
      <View style={[styles.savedPropertyDetails]}>
        <View style={[styles.savedPropertyHeader]}>
          <Text style={[styles.savedPropertyTitle]} numberOfLines={1}>
            {item.title}
          </Text>
          {item.rating && (
            <View style={[styles.ratingContainer]}>
              <Ionicons name="star" size={14} color="#FF5A5F" />
              <Text style={[styles.ratingText]}>
                {typeof item.rating === 'number' ? item.rating.toFixed(1) : '0'}
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.savedPropertyLocation]} numberOfLines={1}>
          {item.location}
        </Text>
        <View style={[styles.priceContainer]}>
          <Text style={[styles.savedPropertyPrice]}>
            ₪{getPriceFromListing(item)} /
          </Text>
          <Text style={[styles.savedPropertyNight]}>
            {getPriceLabelFromListing(item,language)}
          </Text>
        </View>
      </View>
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={() => removeFromWishlist(item.listing_id)}
      >
        <Ionicons name="close" size={18} color="#717171" />
      </TouchableOpacity>
    </Pressable>
  );

  // Empty state component
  const EmptyWishlist = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart" size={60} color="#FF5A5F" />
      <Text style={[styles.emptyTitle]}>
        {translations[language].static.noSavedProperties}
      </Text>
      <Text style={[styles.emptySubtitle]}>
        {translations[language].static.savePropertiesYouLikeByTappingTheHeartIcon}
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        onPress={() => router.push('/')}
      >
        <Text style={styles.exploreButtonText}>
          {translations[language].static.exploreProperties}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Not logged in view
  if (!isAuthenticated()) {
    return (
      <View style={styles.notLoggedInContainer}>
        <Image 
          source={require('../../assets/images/logo.png')} 
          style={styles.notLoggedInLogo} 
          resizeMode="contain"
        />
        <Text style={[styles.notLoggedInTitle]}>
          {translations[language].static.wishlists}
        </Text>
        <Text style={[styles.notLoggedInSubtitle]}>
          {translations[language].static.signInToSavePropertiesToYourWishlist}
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={navigateToLogin}
        >
          <Text style={styles.loginButtonText}>
            {translations[language].static.signIn}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle]}>{translations[language].static.wishlists}</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'collections' && styles.activeTab]}
          onPress={() => setActiveTab('collections')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'collections' && styles.activeTabText
            ]}>
            {translations[language].static.collections}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'properties' && styles.activeTab]}
          onPress={() => setActiveTab('properties')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'properties' && styles.activeTabText
            ]}>
            {translations[language].static.savedProperties}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content based on active tab */}
      {activeTab === 'properties' && (
        <>
          {loading && !refreshing ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF5A5F" />
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={50} color="#FF5A5F" />
              <Text style={[styles.errorText]}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={fetchWishlistData}>
                <Text style={styles.retryButtonText}>
                  {translations[language].static.tryAgain}
                </Text>
              </TouchableOpacity>
            </View>
          ) : wishlistItems.length === 0 ? (
            <EmptyWishlist />
          ) : (
            <FlatList
              data={wishlistItems}
              renderItem={renderSavedPropertyItem}
              keyExtractor={(item) => `wishlist-${item.listing_id}`}
              contentContainerStyle={styles.savedPropertiesContainer}
              onRefresh={handleRefresh}
              refreshing={refreshing}
            />
          )}
        </>
      )}

      {/* Collections tab - future implementation */}
      {activeTab === 'collections' && (
        <View style={styles.comingSoonContainer}>
          <Ionicons name="construct-outline" size={50} color="#FF5A5F" />
          <Text style={[styles.comingSoonTitle]}>
            {translations[language].static.comingSoon}
          </Text>
          <Text style={[styles.comingSoonText]}>
            {translations[language].static.collectionsFeatureWillBeAvailableSoon}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  },
  tab: {
    paddingVertical: 15,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#000',
  },
  tabText: {
    fontSize: 16,
    color: '#717171',
  },
  activeTabText: {
    color: '#000',
    fontWeight: '500',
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
  retryButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 30,
    maxWidth: '80%',
  },
  exploreButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
  },
  exploreButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  notLoggedInContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  notLoggedInLogo: {
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  notLoggedInTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  notLoggedInSubtitle: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  loginButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 40,
    width: '100%',
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  savedPropertiesContainer: {
    padding: 20,
  },
  savedPropertyCard: {
    flexDirection: 'row',
    marginBottom: 20,
    borderRadius: 10,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    padding: 10,
  },
  savedPropertyImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  savedPropertyDetails: {
    flex: 1,
    paddingHorizontal: 15,
    justifyContent: 'center',
  },
  savedPropertyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  savedPropertyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: 'bold',
  },
  savedPropertyLocation: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  savedPropertyPrice: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  savedPropertyNight: {
    fontSize: 14,
    color: '#717171',
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  comingSoonContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  comingSoonTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
  },
  comingSoonText: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    maxWidth: '80%',
  },
}); 