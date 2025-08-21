import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import SearchModal from '../../components/SearchModal';
import { useAuth } from '../../utils/AuthContext';
import { useLanguage } from '../../utils/languageContext';
import { deleteRequest, getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = 280;

// Memoized components for performance optimization
const MemoizedPropertyItem = memo(PropertyItem);
const MemoizedCategoryItem = memo(CategoryItem);
const MemoizedFixedCategoryItem = memo(FixedCategoryItem);

// Helper function to get price from listing with pricing_options support
const getPriceFromListing = (item) => {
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

// Helper function to get price unit label based on listing
const getPriceUnitLabel = (item, language) => {
  // Check if pricing_options exists and has entries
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

export default function ExploreScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [properties, setProperties] = useState([]);
  const [mainCategories, setMainCategories] = useState([]);
  const [subcategoryListings, setSubcategoryListings] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMainCategory, setSelectedMainCategory] = useState(null);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [error, setError] = useState(null);
  const [wishlistLoadingMap, setWishlistLoadingMap] = useState({});
  const [mainCategoryListings, setMainCategoryListings] = useState({});
  // Get language context values for translations and RTL support
  const { language, isRTL } = useLanguage();


  // Fetch categories from backend
  const fetchCategories = async () => {
    try {
      const response = await getRequest('/api/categories');
      if (response.status === 'success') {
        // Add 'all' category at the beginning
        const allCategory = { 
          id: 'all', 
          name: 'All', 
          icon: 'home-outline' 
        };
        
        // Process categories to create a flat list with parent information
        let processedCategories = [allCategory];
        
        // Find main categories (those with null parent_id)
        const mainCategoriesData = response.data.filter(category => 
          category.parent_id === null
        ).map(mainCategory => ({
          ...mainCategory,
          isMainCategory: true,
          icon: getCategoryIconByType(mainCategory.name)
        }));
        
        // Extract the main 4 categories for prominent display
        // Property, Vehicle, Service, Subscription
        setMainCategories(mainCategoriesData);
        
        // Set initial selected main category
        if (mainCategoriesData.length > 0 && !selectedMainCategory) {
          setSelectedMainCategory(mainCategoriesData[0].id);
        }
        
        // Add main categories to processed categories
        processedCategories = [...processedCategories, ...mainCategoriesData];
        
        // Add subcategories with their parent information
        const subcategories = response.data.filter(category => category.parent_id !== null);
        
        subcategories.forEach(subcategory => {
          const parentCategory = mainCategoriesData.find(
            main => main.id === subcategory.parent_id
          );
          
          if (parentCategory) {
            processedCategories.push({
              ...subcategory,
              parentId: subcategory.parent_id,
              parentName: subcategory.parent_name || parentCategory.name,
              isSubcategory: true,
              icon: getCategoryIconByType(subcategory.name)
            });
          }
        });
        
        setCategories(processedCategories);
        
        // Fetch listings for each main category
        mainCategoriesData.forEach(category => {
          fetchCategoryListings(category.id);
        });
        
      } else {
        setError('Failed to load categories');
      }
    } catch (error) {
        setError('Network Error');
      }
  };

  // Fetch listings for a specific category
  const fetchCategoryListings = async (categoryId) => {
    try {
      const url = `/api/categories/${categoryId}/listings?limit=10&include_subcategories=true`;
      const response = await getRequest(url);
      
      if (response.status === 'success') {
        const listingsWithWishlistStatus = await processWishlistStatus(response.data);
        
        setMainCategoryListings(prev => ({
          ...prev,
          [categoryId]: listingsWithWishlistStatus
        }));
      }
    } catch (error) {
    }
  };

  // Fetch listings from backend with optimized API calls
  const fetchListings = async (categoryId = 'all') => {
    try {
      let url = '/api/listings?limit=20';
      
      if (categoryId !== 'all') {
        const selectedCategory = categories.find(cat => cat.id.toString() === categoryId.toString());
        
        if (selectedCategory) {
          if (selectedCategory.isMainCategory) {
            url = `/api/categories/${categoryId}/listings?limit=20&include_subcategories=true`;
          } else {
            url = `/api/categories/${categoryId}/listings?limit=20`;
          }
        } else {
          url = `/api/categories/${categoryId}/listings?limit=20`;
        }
      }
      
      const response = await getRequest(url);
      if (response.status === 'success') {
        // Process wishlist status in batches for better performance
        const listingsWithWishlistStatus = await processWishlistStatus(response.data);
        setProperties(listingsWithWishlistStatus);
      } else {
        setError('Failed to load listings');
      }
    } catch (error) {
      setError('Network Error');
    }
  };
  
  // Process wishlist status in batches for better performance
  const processWishlistStatus = async (listings) => {
    if (!isAuthenticated()) {
      return listings.map(listing => ({ ...listing, isWishlisted: false }));
    }
    
    // Process in batches of 5 for better performance
    const batchSize = 5;
    const result = [...listings];
    
    for (let i = 0; i < listings.length; i += batchSize) {
      const batch = listings.slice(i, i + batchSize);
      const batchPromises = batch.map(async (listing, index) => {
        try {
          const wishlistResponse = await getRequest(`/api/wishlists/check/${listing.id}`);
          result[i + index].isWishlisted = wishlistResponse.status === 'success' ? 
            wishlistResponse.data.isWishlisted : false;
        } catch (error) {
          result[i + index].isWishlisted = false;
        }
      });
      
      await Promise.all(batchPromises);
    }
    
    return result;
  };
  
  // Fetch listings for subcategories of a main category with optimized batching
  const fetchSubcategoryListings = async (mainCategoryId) => {
    try {
      setSubcategoryListings({});
      
      const mainCategory = categories.find(cat => 
        cat.id.toString() === mainCategoryId.toString() && cat.isMainCategory
      );
      
      if (!mainCategory) return;
      
      // Find subcategories that have this main category as their parent
      const subcategories = categories.filter(cat => 
        cat.isSubcategory && 
        cat.parentId && 
        cat.parentId.toString() === mainCategoryId.toString()
      );
            
      // If no subcategories, fetch main category listings
      if (!subcategories || subcategories.length === 0) {
        await fetchMainCategoryListings(mainCategoryId, mainCategory);
        return;
      }
      
      const subcategoryListingsObj = {};
      
      // Process subcategories in batches for better performance
      const batchSize = 3;
      for (let i = 0; i < subcategories.length; i += batchSize) {
        const batch = subcategories.slice(i, i + batchSize);
        const batchPromises = batch.map(async (subcategory) => {
          try {
            const url = `/api/categories/${subcategory.id}/listings?limit=10`;
            const response = await getRequest(url);
            
            if (response.status === 'success' && response.data.length > 0) {
              const listingsWithWishlistStatus = await processWishlistStatus(response.data);
              
              subcategoryListingsObj[subcategory.id] = {
                subcategory,
                listings: listingsWithWishlistStatus
              };
            }
          } catch (error) {
          }
        });
        
        await Promise.all(batchPromises);
      }
      
      // If no subcategory has listings, fetch main category listings
      if (Object.keys(subcategoryListingsObj).length === 0) {
        await fetchMainCategoryListings(mainCategoryId, mainCategory);
      } else {
        setSubcategoryListings(subcategoryListingsObj);
      }
      
    } catch (error) {
    }
  };
  
  // Helper function to fetch main category listings
  const fetchMainCategoryListings = async (mainCategoryId, mainCategory) => {
    try {
      const url = `/api/categories/${mainCategoryId}/listings?limit=20&include_subcategories=true`;
      const response = await getRequest(url);
      
      if (response.status === 'success' && response.data.length > 0) {
        const listingsWithWishlistStatus = await processWishlistStatus(response.data);
        
        setSubcategoryListings({
          main: {
            subcategory: mainCategory,
            listings: listingsWithWishlistStatus
          }
        });
      }
    } catch (error) {
    }
  };

  // Load data
  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchCategories();
      await fetchListings(selectedCategory);
    } catch (error) {
      setError(isRTL ? 'فشل تحميل البيانات. الرجاء المحاولة مرة أخرى.' : 'Failed to load data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadData();
    } finally {
      setRefreshing(false);
    }
  }, [selectedCategory]);

  // Initial data load
  useEffect(() => {
    loadData();
  }, [isAuthenticated]);

  // When category changes
  useEffect(() => {
    if (!isLoading) {
      fetchListings(selectedCategory);
    }
  }, [selectedCategory]);
  
  // When main category changes, fetch subcategory listings
  useEffect(() => {
    if (selectedMainCategory && !isLoading && mainCategories.length > 0) {
      fetchSubcategoryListings(selectedMainCategory);
    }
  }, [selectedMainCategory, isLoading, mainCategories]);

  // Map category icon names by category type
  const getCategoryIconByType = (categoryName) => {
    const iconMap = {
      // Main categories
      'Property': 'home',
      'Vehicle': 'car',
      'Service': 'cube',
    };
    
    return iconMap[categoryName];
  };
  
  // Get icon for a category item
  const getCategoryIcon = (item) => {
    if (item.icon) {
      return item.icon;
    }
    
    if (item.id === 'all') {
      return 'apps';
    }
    
    return getCategoryIconByType(item.name);
  };

  const toggleWishlist = async (listingId) => {
    // Check if user is authenticated
    if (!isAuthenticated()) {
      Alert.alert(
        translations[language].static.loginRequired,
        translations[language].static.pleaseSignIn,
        [
          {
            text: translations[language].static.cancel,
            style: 'cancel',
          },
          {
            text: translations[language].static.signIn,
            onPress: () => router.push('/auth/login'),
          },
        ]
      );
      return;
    }
    
    // Set loading state for this specific listing
    setWishlistLoadingMap(prev => ({ ...prev, [listingId]: true }));
    
    try {
      // Find if the listing is wishlisted
      const isCurrentlyWishlisted = (() => {
        // Check in main properties list
        const mainProperty = properties.find(p => p.id === listingId);
        if (mainProperty) return mainProperty.isWishlisted;
        
        // Check in subcategory listings
        for (const subcategoryId in subcategoryListings) {
          const listing = subcategoryListings[subcategoryId].listings.find(l => l.id === listingId);
          if (listing) return listing.isWishlisted;
        }
        
        // Check in main category listings
        for (const categoryId in mainCategoryListings) {
          const listing = mainCategoryListings[categoryId].find(l => l.id === listingId);
          if (listing) return listing.isWishlisted;
        }
        
        return false;
      })();
      
      let success = false;
      
      if (isCurrentlyWishlisted) {
        // Remove from wishlist
        const response = await deleteRequest(`/api/wishlists/${listingId}`);
        success = response.status === 'success';
      } else {
        // Add to wishlist
        const response = await postRequest('/api/wishlists', { listingId });
        success = response.status === 'success';
      }
      
      if (success) {
        const newWishlistStatus = !isCurrentlyWishlisted;
        
        // Update in main properties list
        setProperties(prevProperties => 
          prevProperties.map(p => p.id === listingId ? { ...p, isWishlisted: newWishlistStatus } : p)
        );
        
        // Update in subcategory listings
        setSubcategoryListings(prevSubcategoryListings => {
          const updatedSubcategoryListings = { ...prevSubcategoryListings };
          
          for (const subcategoryId in updatedSubcategoryListings) {
            updatedSubcategoryListings[subcategoryId] = {
              ...updatedSubcategoryListings[subcategoryId],
              listings: updatedSubcategoryListings[subcategoryId].listings.map(listing => 
                listing.id === listingId ? { ...listing, isWishlisted: newWishlistStatus } : listing
              )
            };
          }
          
          return updatedSubcategoryListings;
        });
        
        // Update in main category listings
        setMainCategoryListings(prevMainCategoryListings => {
          const updatedMainCategoryListings = { ...prevMainCategoryListings };
          
          for (const categoryId in updatedMainCategoryListings) {
            updatedMainCategoryListings[categoryId] = updatedMainCategoryListings[categoryId].map(listing => 
              listing.id === listingId ? { ...listing, isWishlisted: newWishlistStatus } : listing
            );
          }
          
          return updatedMainCategoryListings;
        });
      }
    } catch (error) {
      // Error handling can be added here if needed
    } finally {
      // Clear loading state for this listing
      setWishlistLoadingMap(prev => ({ ...prev, [listingId]: false }));
    }
  };

  // Render section headers for property listings
  const renderSectionHeader = (title, viewAllAction = null) => {
    return (
      <View style={[
        styles.sectionHeader
      ]}>
        <Text style={[styles.sectionTitle]}>{title}</Text>
        {viewAllAction && (
          <TouchableOpacity 
            onPress={viewAllAction} 
            style={[
              styles.viewAllButton
            ]}
          >
            <Text style={[styles.viewAllText]}>
              {translations[language].static.viewAll}
            </Text>
            <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={16} color="#000" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // Get category display name using language context
  const getCategoryDisplayName = (category) => {
    if (!category) return '';
    
    // Use the current language from context
    if (category.translated_name) {
      if (typeof category.translated_name === 'string') {
        return category.translated_name;
      } else if (category.translated_name[language]) {
        return category.translated_name[language];
      }
    }
    
    // Fallback to name if no translation available
    return category.name;
  };

  // Error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="cloud-offline" size={60} color="#FF385C" style={styles.errorIcon} />
        <Text style={[styles.errorText]}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryButtonText}>
            {translations[language].static.tryAgain}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>      
      {/* Search Bar */}
      <TouchableOpacity 
        style={[styles.searchBar]}
        onPress={() => {
          setSearchModalVisible(true);
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="search" size={20} color="#222" />
        <Text style={[styles.searchText]}>
          {translations[language].static.searchPlaceholder}
        </Text>
        <View style={styles.searchFilterButton}>
          <Ionicons name="options" size={18} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* Fixed Categories Bar */}
      <Animated.View style={[
        styles.fixedCategoriesContainer
      ]}>
        {mainCategories.map((item) => (
          <MemoizedFixedCategoryItem
            key={item.id}
            item={item}
            isSelected={selectedMainCategory === item.id}
            onSelect={() => setSelectedMainCategory(item.id)}
            getCategoryIcon={getCategoryIcon}
            language={language}
          />
        ))}
      </Animated.View>

      {/* Main Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF385C" />
        </View>
      ) : (
        <Animated.FlatList
          data={[{ key: 'listings' }]}
          renderItem={({ item }) => {
            // Render listings sections
            return (
              <View>
                {/* Subcategory Listings */}
                {Object.keys(subcategoryListings).length > 0 && (
                  Object.entries(subcategoryListings).map(([subcategoryId, { subcategory, listings }]) => {
                    if (listings.length === 0) return null;
                    
                    const subcategoryName = getCategoryDisplayName(subcategory);
                    
                    return (
                      <View key={`subcategory-section-${subcategoryId}`} style={styles.sectionContainer}>
                        {renderSectionHeader(
                          subcategoryName, 
                          () => router.push(`/search-results?category=${subcategoryId}`)
                        )}
                        <FlatList
                          data={listings}
                          renderItem={({item}) => (
                            <MemoizedPropertyItem
                              item={item}
                              onPress={() => router.push(`/listing/${item.id}`)}
                              onWishlist={() => toggleWishlist(item.id)}
                              isWishlistLoading={wishlistLoadingMap[item.id] || false}
                              getCategoryIcon={getCategoryIconByType}
                              language={language}
                            />
                          )}
                          keyExtractor={(item) => item.id.toString()}
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={[
                            styles.propertiesList,
                          ]}
                          snapToInterval={CARD_WIDTH + 20}
                          decelerationRate="fast"
                        />
                      </View>
                    );
                  })
                )}

                {/* Main Category Sections (when no main category is selected) */}
                {!selectedMainCategory && mainCategories.map((category) => {
                  const listings = mainCategoryListings[category.id] || [];
                  if (listings.length === 0) return null;
                  
                  const categoryName = getCategoryDisplayName(category);
                  
                  return (
                    <View key={`category-section-${category.id}`} style={styles.sectionContainer}>
                      {renderSectionHeader(
                        categoryName, 
                        () => router.push(`/search-results?category=${category.id}`)
                      )}
                      <FlatList
                        data={listings}
                        renderItem={({item}) => (
                          <MemoizedPropertyItem
                            item={item}
                            onPress={() => router.push(`/listing/${item.id}`)}
                            onWishlist={() => toggleWishlist(item.id)}
                            isWishlistLoading={wishlistLoadingMap[item.id] || false}
                            getCategoryIcon={getCategoryIconByType}
                          />
                        )}
                        keyExtractor={(item) => item.id.toString()}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={[
                          styles.propertiesList,
                        ]}
                        snapToInterval={CARD_WIDTH + 20}
                        decelerationRate="fast"
                        snapToAlignment={isRTL ? "end" : "start"}
                      />
                    </View>
                  );
                })}
              </View>
            );
          }}
          keyExtractor={(item) => item.key}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingTop: 60 }]} // Add padding for fixed categories
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#FF385C"]}
              tintColor="#FF385C"
            />
          }
          scrollEventThrottle={16}
        />
      )}

      {/* Search Modal */}
      <SearchModal 
        visible={searchModalVisible} 
        onClose={() => {
          setSearchModalVisible(false);
        }} 
        navigation={router}
        initialCategory={selectedMainCategory?.toString() || "1"}
      />
    </View>
  );
}

// Memoized Property Item Component for better performance
function PropertyItem({ item, onPress, onWishlist, isWishlistLoading, getCategoryIcon,isRTL,language }) {
  // Extract image URL
  const imageUrl = item.cover_photo
    ? item.cover_photo
    : 'https://via.placeholder.com/300x200?text=No+Image';
  
  // Get category display name
  const categoryName = item.category_name || '';
  const categoryDisplayName = item.category_translated_name ? 
    (typeof item.category_translated_name === 'string' ? item.category_translated_name : 
     (item.category_translated_name[language] || categoryName)) : 
    categoryName;
  
  return (
    <Pressable 
      style={styles.propertyCard}
      onPress={onPress}
      android_ripple={{ color: 'rgba(0,0,0,0.1)' }}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.propertyImage} />
        
        
        {/* Wishlist Button */}
        <TouchableOpacity 
          style={[styles.wishlistButton]} 
          onPress={onWishlist}
          disabled={isWishlistLoading}
        >
          {isWishlistLoading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Ionicons 
              name={item.isWishlisted ? "heart" : "heart-outline"} 
              size={24} 
              color={item.isWishlisted ? "#FF385C" : "white"} 
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Property Details */}
      <View style={styles.propertyDetails}>
        <View style={styles.propertyHeader}>
          <Text style={[styles.propertyTitle]} numberOfLines={1}>
            {item.title || `${item.location || ''}`}
          </Text>
          {item.ratingContainer && item.ratingContainer.length > 0 && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#000" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          )}
        </View>
        
        <Text style={[styles.propertyLocation]} numberOfLines={1}>
          {item.location || ''}
        </Text>
        
        
        <View style={[styles.priceContainer]}>
          <Text style={[styles.propertyPrice]}>
           ₪{getPriceFromListing(item)}
          </Text>
          <Text style={[styles.propertyNight]}>
            {" / " +  getPriceUnitLabel(item, language)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

// Memoized Category Item Component for better performance
function CategoryItem({ item, isSelected, onSelect, getCategoryIcon, isNew, isRTL }) {
  // Get display name - using the same logic as getCategoryDisplayName
  const displayName = item.translated_name ? 
    (typeof item.translated_name === 'string' ? item.translated_name : 
     (item.translated_name[isRTL ? 'ar' : 'en'] || item.name)) : 
    item.name;
  
  return (
    <TouchableOpacity
      style={[styles.categoryItem, isSelected && styles.selectedCategoryItem]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <View style={[styles.categoryIconContainer, isSelected && styles.selectedCategoryIconContainer]}>
        <Ionicons
          name={getCategoryIcon(item)}
          size={24}
          color={isSelected ? '#fff' : '#717171'}
        />
      </View>
      
      <Text style={[
        styles.categoryText, 
        isSelected && styles.selectedCategoryText
      ]}>
        {displayName}
      </Text>
      
      {isNew && (
        <View style={[styles.newBadge]}>
          <Text style={styles.newBadgeText}>
            {isRTL ? 'جديد' : 'NEW'}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// New Fixed Category Item Component with animation
function FixedCategoryItem({ item, isSelected, onSelect, getCategoryIcon, isRTL, iconOpacity, language }) {
  // Get display name - using the same logic as getCategoryDisplayName
  const displayName = item.translated_name ? 
    (typeof item.translated_name === 'string' ? item.translated_name : 
     (item.translated_name[language] || item.name)) : 
    item.name;
  
  return (
    <TouchableOpacity
      style={[styles.fixedCategoryItem, isSelected && styles.selectedFixedCategoryItem]}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <Animated.View 
        style={[
          styles.fixedCategoryIconContainer, 
          isSelected && styles.selectedCategoryIconContainer,
          { opacity: iconOpacity }
        ]}
      >
        <Ionicons
          name={getCategoryIcon(item)}
          size={24}
          color={isSelected ? '#fff' : '#717171'}
        />
      </Animated.View>
      
      <Text style={[
        styles.fixedCategoryText, 
        isSelected && styles.selectedCategoryText
      ]}>
        {displayName}
      </Text>
      
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
  },
  
  // RTL Text
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  
  // Search Bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 50,
    paddingVertical: 12,
    paddingHorizontal: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  searchText: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: 16,
    color: '#222',
  },
  searchFilterButton: {
    backgroundColor: '#FF385C',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Categories
  categoriesContainer: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  categoriesList: {
    paddingHorizontal: 20,
  },
  categoryItem: {
    alignItems: 'center',
    marginHorizontal: 15,
    position: 'relative',
  },
  selectedCategoryItem: {
    borderBottomWidth: 2,
    borderBottomColor: '#000',
    paddingBottom: 5,
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCategoryIconContainer: {
    backgroundColor: '#FF385C',
    borderRadius: 24,
  },
  categoryText: {
    marginTop: 8,
    fontSize: 12,
    color: '#717171',
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: '#000',
    fontWeight: 'bold',
  },
  newBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF385C',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  newBadgeRTL: {
    right: 'auto',
    left: -5,
  },
  newBadgeText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  
  // Selected Category Header
  selectedCategoryHeader: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  selectedCategoryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
  },
  
  // Sections
  scrollContent: {
    paddingBottom: 30,
  },
  sectionContainer: {
    marginTop: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginRight: 4,
  },
  propertiesList: {
    paddingLeft: 20,
    paddingRight: 0,
  },
  
  // Property Card
  propertyCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    height: 180,
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  propertyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  guestFavoriteTag: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  guestFavoriteTagRTL: {
    left: 'auto',
    right: 15,
  },
  guestFavoriteText: {
    color: '#222',
    fontSize: 12,
    fontWeight: '600',
  },
  wishlistButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  wishlistButtonRTL: {
    right: 'auto',
    left: 15,
  },
  propertyDetails: {
    padding: 12,
    flex: 1,
  },
  propertyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    flex: 1,
    marginEnd: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginStart: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
  },
  propertyLocation: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 4,
  },
  propertyDates: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceContainerRTL: {
    flexDirection: 'row-reverse',
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  propertyNight: {
    fontSize: 14,
    color: '#717171',
  },
  
  // Loading and Error States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorIcon: {
    marginBottom: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 20,
    maxWidth: '80%',
  },
  retryButton: {
    backgroundColor: '#FF385C',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  // Fixed Categories
  fixedCategoriesContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight + 70,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#fff',
  },
  fixedCategoryItem: {
    alignItems: 'center',
    marginHorizontal: 15,
    position: 'relative',
    height: '100%',
    justifyContent: 'center',
  },
  fixedCategoryIconContainer: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  fixedCategoryText: {
    fontSize: 12,
    color: '#717171',
    fontWeight: '500',
  },
  selectedFixedCategoryItem: {
    borderBottomWidth: 0,
  },
  selectedCategoryIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#FF385C',
    borderRadius: 1,
  },
});