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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { deleteRequest, getRequest } from '../../utils/api';

export default function WishlistsScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isRTL, t } = useLanguage();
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
        setError(t('wishlist.failedToLoadWishlist'));
      }
    } catch (error) {
      console.error('Error fetching wishlist data:', error);
      setError(t('wishlist.errorLoadingWishlist'));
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
        Alert.alert(t('common.success'), t('wishlist.itemRemoved'));
      } else {
        Alert.alert(t('common.error'), t('wishlist.failedToRemove'));
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      Alert.alert(t('common.error'), t('common.somethingWentWrong'));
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
      style={[styles.savedPropertyCard, isRTL && { flexDirection: 'row-reverse' }]}
      onPress={() => navigateToListing(item.listing_id)}
    >
      <Image 
        source={{ uri: item.cover_image || 'https://via.placeholder.com/80?text=No+Image' }} 
        style={styles.savedPropertyImage} 
      />
      <View style={[styles.savedPropertyDetails, isRTL && { alignItems: 'flex-end' }]}>
        <View style={[styles.savedPropertyHeader, isRTL && { flexDirection: 'row-reverse' }]}>
          <Text style={[styles.savedPropertyTitle, isRTL && styles.rtlText]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={[styles.ratingContainer, isRTL && { flexDirection: 'row-reverse' }]}>
            <Ionicons name="star" size={14} color="#FF5A5F" />
            <Text style={[styles.ratingText, isRTL && { marginLeft: 0, marginRight: 4 }]}>
              {typeof item.rating === 'number' ? item.rating.toFixed(1) : '0'}
            </Text>
          </View>
        </View>
        <Text style={[styles.savedPropertyLocation, isRTL && styles.rtlText]} numberOfLines={1}>
          {item.location}
        </Text>
        <View style={[styles.priceContainer, isRTL && { flexDirection: 'row-reverse' }]}>
          <Text style={[styles.savedPropertyPrice, isRTL && styles.rtlText]}>
            ₪{item.unit_type === 'hour' ? item.price_per_hour : item.price_per_day}
          </Text>
          <Text style={[styles.savedPropertyNight, isRTL && styles.rtlText]}>
            {item.unit_type === 'hour' ? t('common.perHour') : t('common.perNight')}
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
      <Text style={[styles.emptyTitle, isRTL && styles.rtlText]}>
        {t('wishlist.noSavedProperties')}
      </Text>
      <Text style={[styles.emptySubtitle, isRTL && styles.rtlText]}>
        {t('wishlist.savePropertiesHint')}
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        onPress={() => router.push('/')}
      >
        <Text style={styles.exploreButtonText}>
          {t('wishlist.exploreProperties')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Not logged in view
  if (!isAuthenticated()) {
    return (
      <View style={styles.notLoggedInContainer}>
        <Image 
          source={require('../../assets/images/react-logo.png')} 
          style={styles.notLoggedInLogo} 
          resizeMode="contain"
        />
        <Text style={[styles.notLoggedInTitle, isRTL && styles.rtlText]}>
          {t('wishlist.wishlists')}
        </Text>
        <Text style={[styles.notLoggedInSubtitle, isRTL && styles.rtlText]}>
          {t('wishlist.signInToSaveProperties')}
        </Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={navigateToLogin}
        >
          <Text style={styles.loginButtonText}>
            {t('common.signIn')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>{t('wishlist.wishlists')}</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, isRTL && { flexDirection: 'row-reverse' }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'collections' && styles.activeTab, isRTL && { marginRight: 0, marginLeft: 20 }]}
          onPress={() => setActiveTab('collections')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'collections' && styles.activeTabText,
              isRTL && styles.rtlText,
            ]}>
            {t('wishlist.collections')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'properties' && styles.activeTab]}
          onPress={() => setActiveTab('properties')}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'properties' && styles.activeTabText,
              isRTL && styles.rtlText,
            ]}>
            {t('wishlist.savedProperties')}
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
              <Text style={[styles.errorText, isRTL && styles.rtlText]}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={fetchWishlistData}>
                <Text style={styles.retryButtonText}>
                  {t('common.tryAgain')}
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
          <Text style={[styles.comingSoonTitle, isRTL && styles.rtlText]}>
            {t('common.comingSoon')}
          </Text>
          <Text style={[styles.comingSoonText, isRTL && styles.rtlText]}>
            {t('wishlist.collectionsComingSoon')}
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