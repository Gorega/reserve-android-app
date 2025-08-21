import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColorScheme } from '../hooks/useColorScheme';
import { getRequest } from '../utils/api';
import { useLanguage } from '../utils/languageContext';
import { translations } from '../utils/languageContext';


export default function SearchResults() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const hasInitiallyFetched = useRef(false);
  const currentFiltersRef = useRef('');
  const { isRTL, language } = useLanguage();
  
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [guests, setGuests] = useState(0);
  const [error, setError] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  // Fetch category name when category ID is provided
  const fetchCategoryName = async (categoryId) => {
    try {
      const response = await getRequest(`/api/categories/${categoryId}`);
      if (response.status === 'success' && response.data) {
        const category = response.data;
        // Handle translated names
        let displayName = category.name;
        
        if (category.translated_name) {
          if (typeof category.translated_name === 'string') {
            displayName = category.translated_name;
          } else if (category.translated_name[language]) {
            displayName = category.translated_name[language];
          }
        }
        
        setCategoryName(displayName);
      }
    } catch (err) {
      console.error('Error fetching category name:', err);
    }
  };

  // Parse and process the filters when component mounts or params change
  useEffect(() => {
    // Prevent infinite loops by checking if we've already fetched with these params
    if (params?.filters) {
      // If we already processed these exact filters, don't re-fetch
      if (currentFiltersRef.current === params.filters) {
        return;
      }
      
      // Update our ref with the current filters
      currentFiltersRef.current = params.filters;
      
      try {        
        // Parse the filters from URL params
        const parsedFilters = {};
        const urlParams = new URLSearchParams(params.filters);
        
        // Convert URL params to object with more detailed logging
        for (const [key, value] of urlParams.entries()) {
          parsedFilters[key] = value;
        }
                
        // Set the filters state
        setFilters(parsedFilters);
        
        // Extract specific filter values for display
        if (parsedFilters.search) {
          // Add debugging to see the actual values          
          // Try to decode any URL-encoded values
          const decodedSearch = parsedFilters.search ? decodeURIComponent(parsedFilters.search) : '';
                    
          if (decodedSearch.trim()) {
            setSearchQuery(decodedSearch);
          }
        } else if (parsedFilters.title || parsedFilters.location) {
          
          // Try to decode any URL-encoded values
          const decodedTitle = parsedFilters.title ? decodeURIComponent(parsedFilters.title) : '';
          const decodedLocation = parsedFilters.location ? decodeURIComponent(parsedFilters.location) : '';
          
          // Use the first non-empty value, preferring title over location
          if (decodedTitle.trim()) {
            setSearchQuery(decodedTitle);
          } else if (decodedLocation.trim()) {
            setSearchQuery(decodedLocation);
          }
        }
        
        if (parsedFilters.start_date) {
          setStartDate(parsedFilters.start_date);
        }
        
        if (parsedFilters.end_date) {
          setEndDate(parsedFilters.end_date);
        }
        
        // if (parsedFilters.max_guests) {
        //   setGuests(parseInt(parsedFilters.max_guests));
        // }
        
        // Check if we have a category filter and fetch the category name
        if (parsedFilters.category) {
          fetchCategoryName(parsedFilters.category);
        }
        
        // Fetch listings with the parsed filters
        fetchListings(parsedFilters);
      } catch (err) {
        console.error('Error parsing filters:', err);
        setError(translations[language].static.somethingWentWrong);
        setLoading(false);
      }
    } else if (params?.category) {
      // Handle direct category parameter in URL
      const categoryFilters = { category: params.category };
      setFilters(categoryFilters);
      fetchListings(categoryFilters);
      // Fetch category name to display in header
      fetchCategoryName(params.category);
      hasInitiallyFetched.current = true;
    } else if (!hasInitiallyFetched.current) {
      // If no filters provided, fetch all listings (only once)
      fetchListings({});
      hasInitiallyFetched.current = true;
    }
    }, [params?.filters, params?.category]); // Add params?.category to dependencies

  const fetchListings = async (apiFilters) => {
    try {
      setLoading(true);
      setError(null);
            
      // Build the query string
      const queryParams = new URLSearchParams();
      
      // Add all filters to query params
      Object.keys(apiFilters).forEach(key => {
        // Make sure we're using the search parameter correctly
        if (apiFilters[key] !== undefined && apiFilters[key] !== null && apiFilters[key] !== '') {
          // For search parameter, use it directly and prioritize it
          if (key === 'search') {
            queryParams.append('search', apiFilters[key]);
          } 
          // Skip title/location if search is present
          else if ((key === 'title' || key === 'location') && apiFilters['search']) {
          }
          // Make sure category parameter is properly handled
          else if (key === 'category') {
            queryParams.append('category_id', apiFilters[key]);
          }
          // For all other parameters, add them as usual
          else {
            queryParams.append(key, apiFilters[key]);
          }
        }
      });
      
      const queryString = queryParams.toString();      
      // For testing, if no filters are provided, add a simple filter to get some results
      let apiUrl = `/api/listings?${queryString}`;
      if (!queryString) {
        apiUrl = '/api/listings';
      }
      
      // If we have a category filter directly in the URL but not in the queryString
      if (!queryString && params?.category) {
        apiUrl = `/api/listings?category_id=${params.category}`;
      }
            
      // Make the API request
      const data = await getRequest(apiUrl);
      
      // Handle different response formats
      let resultListings = [];
      if (data && data.data) {
        resultListings = data.data;
      }
      
      setListings(resultListings);
    } catch (error) {
      setError(translations[language].static.networkError);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Function to manually refresh the search
  const refreshSearch = () => {
    fetchListings(filters);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    } catch (e) {
      console.error('Error formatting date:', e);
      return dateString;
    }
  };

  // Function to render price display based on pricing_details or legacy pricing fields
  const renderPriceDisplay = (item) => {
    // Check if pricing_details exists and has entries
    if (item.pricing_details && Array.isArray(item.pricing_details) && item.pricing_details.length > 0) {
      // Use the first pricing option as the default display
      const primaryPricing = item.pricing_details[0];
      return (
        <>
          <Text style={styles.priceValue}>${parseFloat(primaryPricing.price).toFixed(0)}</Text>
          {' '}{getPriceLabel(primaryPricing.unit_type, primaryPricing.duration)}
        </>
      );
    } else {
      // Fallback to legacy pricing fields
      let price = 0;
      let unitType = 'night';
      
      if (item.price_per_day) {
        price = item.price_per_day;
        unitType = 'day';
      } else if (item.price_per_half_night) {
        price = item.price_per_half_night;
        unitType = 'night';
      } else if (item.price_per_hour) {
        price = item.price_per_hour;
        unitType = 'hour';
      }
      
      return (
        <>
          <Text style={styles.priceValue}>${parseFloat(price).toFixed(0)}</Text>
          {' '}{getPriceLabel(unitType, 1)}
        </>
      );
    }
  };
  
  // Helper function to get appropriate price label based on unit type and duration
  const getPriceLabel = (unitType, duration) => {
    if (unitType === 'hour') {
      return duration > 1 ? `${duration} ${translations[language].static.hours}` : translations[language].static.perHour;
    } else if (unitType === 'day') {
      return duration > 1 ? `${duration} ${translations[language].static.days}` : translations[language].static.perDay;
    } else if (unitType === 'night') {
      return duration > 1 ? `${duration} ${translations[language].static.nights}` : translations[language].static.perNight;
    } else {
      return `${unitType}`;
    }
  };

  const renderHeader = () => (
    <View style={[styles.header]}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={[styles.searchBar
        ]}
        onPress={() => router.push('/(tabs)')}
      >
        <View style={[styles.searchInfo]}>
          {/* Debug the searchQuery value */}
          <Text style={[styles.searchQuery]} numberOfLines={1}>
            {searchQuery || (categoryName ? categoryName : 'Search')}
          </Text>
          
          {categoryName && !searchQuery && (
            <Text style={[styles.categoryLabel]}>
              {translations[language].static.categoryResults}
            </Text>
          )}
          
          {(startDate || endDate || guests > 0) && (
            <Text style={[styles.searchDetails]} numberOfLines={1}>
              {startDate && endDate ? `${formatDate(startDate)} - ${formatDate(endDate)}` : ''}
              {/* {guests > 0 ? ` · ${guests} Guests` : ''} */}
            </Text>
          )}
        </View>
        <View style={styles.searchIcon}>
          <Ionicons name="search" size={22} color="#FF5A5F" />
        </View>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.filterButton}
        onPress={refreshSearch}
      >
        <Ionicons name="refresh-outline" size={22} color="#000" />
      </TouchableOpacity>
    </View>
  );

  const renderListingItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.listingCard}
      onPress={() => router.push(`/listing/${item.id}`)}
    >
      {/* Image Carousel */}
      <View style={styles.imageContainer}>
        {item.cover_photo ? (
          <Image 
            source={{ uri: item.cover_photo }} 
            style={styles.listingImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.listingImage, styles.placeholderImage]}>
            <Ionicons name="image-outline" size={40} color="#CCCCCC" />
          </View>
        )}
        
        <TouchableOpacity style={[styles.favoriteButton, isRTL && { right: 'auto', left: 15 }]}>
          <Ionicons name="heart-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>
      
      {/* Listing Details */}
      <View style={styles.listingDetails}>
        <View style={[styles.listingHeader]}>
          <Text style={[styles.listingTitle]} numberOfLines={1}>{item.title}</Text>
          {item.rating && (
            <View style={[styles.ratingContainer]}>
              <Ionicons name="star" size={16} color="#FF5A5F" />
              <Text style={[styles.ratingText]}>{item.rating}</Text>
            </View>
          )}
        </View>
        
        <Text style={[styles.listingLocation]} numberOfLines={1}>
          {item.location || translations[language].static.noLocation}
        </Text>
        
        <View style={[styles.listingFooter]}>
          <Text style={[styles.listingPrice]}>
            {renderPriceDisplay(item)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons 
        name={error ? "alert-circle-outline" : "search-outline"} 
        size={80} 
        color={error ? "#FF5A5F" : "#CCCCCC"} 
      />
      <Text style={styles.emptyTitle}>
        {error ? translations[language].static.error : translations[language].static.noListingsFound}
      </Text>
      <Text style={styles.emptyText}>
        {error 
          ? error 
          : translations[language].static.tryAdjustingFilters
        }
      </Text>
      <View style={[styles.buttonContainer]}>
        <TouchableOpacity 
          style={styles.resetButton}
          onPress={refreshSearch}
        >
          <Text style={styles.resetButtonText}>{translations[language].static.tryAgain}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.resetButton, styles.secondaryButton]}
          onPress={() => router.push('/(tabs)')}
        >
          <Text style={styles.resetButtonText}>{translations[language].static.goBack}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
          <Text style={styles.loadingText}>{translations[language].static.searching}</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={renderListingItem}
          ListEmptyComponent={renderEmptyList}
          contentContainerStyle={[
            styles.listContainer,
            listings.length === 0 && { flexGrow: 1, justifyContent: 'center' }
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 60,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 5,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  searchInfo: {
    flex: 1,
  },
  searchQuery: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
  },
  searchDetails: {
    fontSize: 13,
    color: '#717171',
    marginTop: 2,
  },
  searchIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#717171',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  listingCard: {
    marginBottom: 25,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    overflow: 'hidden',
  },
  listingImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#F7F7F7',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listingDetails: {
    padding: 15,
  },
  listingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  listingTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222222',
    marginRight: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 16,
    fontWeight: '600',
    color: '#222222',
  },
  listingLocation: {
    fontSize: 15,
    color: '#717171',
    marginBottom: 10,
  },
  listingFooter: {
    marginTop: 5,
  },
  listingPrice: {
    fontSize: 15,
    color: '#222222',
  },
  priceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222222',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
    marginTop: 50,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 25,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginTop: 10,
  },
  resetButton: {
    backgroundColor: '#FF5A5F',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 10,
    marginHorizontal: 5,
    minWidth: 120,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#717171',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  categoryLabel: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
}); 