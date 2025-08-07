import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { getRequest } from '../utils/api';

const { width } = Dimensions.get('window');

// Services data
const SERVICES = [
  { id: '1', name: 'تنظيف المنزل', icon: 'home-outline' },
  { id: '2', name: 'صيانة', icon: 'hammer-outline' },
  { id: '3', name: 'مرشد سياحي', icon: 'map-outline' },
  { id: '4', name: 'طبخ', icon: 'restaurant-outline' },
  { id: '5', name: 'تصوير', icon: 'camera-outline' },
  { id: '6', name: 'تدريس', icon: 'book-outline' },
  { id: '7', name: 'حلاقة', icon: 'cut-outline' },
  { id: '8', name: 'تصميم', icon: 'color-palette-outline' },
];

const SearchModal = ({ visible, onClose, isRTL, navigation, initialCategory }) => {
  const [searchStep, setSearchStep] = useState('initial'); // initial, where, when, who, services
  const [searchType, setSearchType] = useState('stays'); // stays or services
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDates, setSelectedDates] = useState({});
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [selectedService, setSelectedService] = useState(null);
  const [recentSearches, setRecentSearches] = useState([]);
  const [suggestedDestinations, setSuggestedDestinations] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('1'); // Default to Property
  const [mainCategories, setMainCategories] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [includeGuestCount, setIncludeGuestCount] = useState(true);
  const [locationPermissionGranted, setLocationPermissionGranted] = useState(false);
  const [categoryIds, setCategoryIds] = useState({
    property: '1',
    vehicle: '2',
    service: '3'
  });
  
  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  
  // Initialize with provided initialCategory when modal becomes visible
  useEffect(() => {
    if (visible) {
      
      // Load data when modal opens
      fetchMainCategories();
      fetchRecentSearches();
      fetchSuggestedDestinations();
      
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  // Handle initialCategory when it changes or when mainCategories load
  useEffect(() => {
    if (initialCategory && visible) {
      setSelectedCategory(initialCategory);
      
      // Set search type based on the category
      if (initialCategory === categoryIds.property || initialCategory === '1') {
        setSearchType('stays');
        setIncludeGuestCount(true);
      } else if (initialCategory === categoryIds.vehicle || initialCategory === '2') {
        setSearchType('vehicles');
        setIncludeGuestCount(false);
      } else if (initialCategory === categoryIds.service || initialCategory === '3') {
        setSearchType('services');
        setIncludeGuestCount(false);
      }
    }
  }, [initialCategory, categoryIds, mainCategories, visible]);

  // Update selected category when search type changes
  useEffect(() => {
    if (searchType === 'stays') {
      setSelectedCategory(categoryIds.property);
    } else if (searchType === 'vehicles') {
      setSelectedCategory(categoryIds.vehicle);
    } else if (searchType === 'services') {
      setSelectedCategory(categoryIds.service);
    }
  }, [searchType, categoryIds]);
  
  // Get user's current location
  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setLocationPermissionGranted(false);
        return;
      }
      
      setLocationPermissionGranted(true);
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced
      });
      
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });
    } catch (error) {
      setLocationPermissionGranted(false);
    }
  };
  
  // Fetch main categories from API
  const fetchMainCategories = async () => {
    try {
      const response = await getRequest('/api/categories');
      
      if (response && response.data) {
        // Filter to get only the first 3 main categories (Property, Vehicle, Service)
        const mainCats = response.data
          .filter(cat => !cat.parent_id)
          .slice(0, 3)
          .map(category => ({
            id: category.id.toString(),
            name: category.name,
            translatedName: category.translated_name,
            // Use default images for now, can be replaced with actual category images
            icon: category.id === 1 ? require('../assets/images/icon.png') : 
                 category.id === 2 ? require('../assets/images/icon.png') : 
                 require('../assets/images/icon.png')
          }));

        // Update categoryIds based on actual API data
        if (mainCats.length >= 3) {
          const newCategoryIds = {
            property: mainCats[0].id,
            vehicle: mainCats[1].id,
            service: mainCats[2].id
          };
          
          setCategoryIds(newCategoryIds);

          // If initialCategory is provided, make sure it's selected
          if (initialCategory) {
            setSelectedCategory(initialCategory);
            
            // Set the search type based on the category
            if (initialCategory === newCategoryIds.property || initialCategory === '1') {
              setSearchType('stays');
            } else if (initialCategory === newCategoryIds.vehicle || initialCategory === '2') {
              setSearchType('vehicles');
            } else if (initialCategory === newCategoryIds.service || initialCategory === '3') {
              setSearchType('services');
            }
          } 
          // Set default selected category if not already set
          else if (!selectedCategory) {
            setSelectedCategory(mainCats[0].id);
          }
        }
          
        setMainCategories(mainCats);
      }
    } catch (error) {
    }
  };
  
  // Fetch recent searches from AsyncStorage
  const fetchRecentSearches = useCallback(async () => {
    try {
      // Get recent searches from AsyncStorage
      const storedSearches = await AsyncStorage.getItem('recentSearches');
      if (storedSearches) {
        const parsedSearches = JSON.parse(storedSearches);
        setRecentSearches(parsedSearches);
      }
    } catch (error) {
    }
  }, []);
  
  // Load recent searches and suggested destinations when component mounts
  useEffect(() => {
    fetchRecentSearches();
    fetchSuggestedDestinations();
  }, [fetchRecentSearches, fetchSuggestedDestinations]);
  
  // Fetch suggested destinations from API
  const fetchSuggestedDestinations = useCallback(async () => {
    try {
      // Set predefined destinations
      setSuggestedDestinations([
        { id: '1', place: 'Nearby', subtext: 'Find what\'s around you', type: 'nearby' },
        { id: '2', place: 'Tulkarm', subtext: 'Popular destination in Palestine', type: 'city' },
        { id: '3', place: 'Jericho', subtext: 'Ancient city with rich history', type: 'city' },
      ]);
    } catch (error) {
    }
  }, []);
  
  // Search listings with filters
  const searchListings = useCallback(async () => {
    try {
      setLoading(true);
      
      // Build filters object
      const apiFilters = { ...filters };
      
      // Set category based on selected category
      if (selectedCategory) {
        apiFilters.main_category_id = selectedCategory;
        apiFilters.include_subcategories = true;
      }
      
      // Add search query as location filter if provided
      if (searchQuery) {
        if (searchQuery === 'Nearby') {
          // For nearby search, check if we have location permission and coordinates
          if (!locationPermissionGranted) {
            // Request location permission if not granted
            await getUserLocation();
          }
          
          if (userLocation) {
            // For nearby search, use coordinates
            apiFilters.latitude = userLocation.latitude;
            apiFilters.longitude = userLocation.longitude;
            apiFilters.radius = 30; // 30km radius
          } else {
            setLoading(false);
            return alert('Location access is required for nearby search.');
          }
        } else {
          // Use search parameter instead of location
          apiFilters.search = searchQuery;
          console.log('Using search parameter instead of location:', searchQuery);
        }
      }
      
      // Add guest count if provided and includeGuestCount is enabled
      if (includeGuestCount && adults + children > 0) {
        apiFilters.max_guests = adults + children;
      }
      
      // Add service type if selected
      if (selectedService) {
        apiFilters.service_type = selectedService.id;
      }
      
      // Add dates if selected
      if (Object.keys(selectedDates).length > 0) {
        const dateKeys = Object.keys(selectedDates);
        if (dateKeys.length >= 2) {
          // Sort dates to ensure start_date is earlier than end_date
          dateKeys.sort();
          apiFilters.start_date = dateKeys[0];
          apiFilters.end_date = dateKeys[dateKeys.length - 1];
        } else if (dateKeys.length === 1) {
          // If only one date is selected, use it for both start and end date
          console.log('Only one date selected, using it for both start and end date:', dateKeys[0]);
          apiFilters.start_date = dateKeys[0];
          apiFilters.end_date = dateKeys[0];
        }
      }

      // Make API request
      const queryString = new URLSearchParams(apiFilters).toString();
      const data = await getRequest(`/api/listings?${queryString}`);
      
      // Handle different response formats
      let resultListings = [];
      if (data && data.data) {
        resultListings = data.data;
      }
      
      setListings(resultListings);
      
      // Save search to recent searches
      if (searchQuery) {
        try {
          // Get existing searches
          const storedSearches = await AsyncStorage.getItem('recentSearches');
          let searches = storedSearches ? JSON.parse(storedSearches) : [];
          
          // Create new search entry
          const newSearch = {
            id: Date.now().toString(),
            place: searchQuery,
            timestamp: new Date().toISOString()
          };
          
          // Add to beginning of array and limit to 10 searches
          searches = [newSearch, ...searches.filter(s => s.place !== searchQuery)]
            .slice(0, 10);
            
          // Save back to AsyncStorage
          await AsyncStorage.setItem('recentSearches', JSON.stringify(searches));
          
          // Update state
          setRecentSearches(searches);
        } catch (error) {
        }
      }
      
      // Close modal first
      onClose();
      
      // Encode the filters properly to prevent issues
      router.push({
        pathname: "search-results",
        params: { filters: queryString }
      });
      
    } catch (error) {
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters, adults, children, selectedDates, selectedService, selectedCategory, userLocation, includeGuestCount, onClose, locationPermissionGranted, getUserLocation]);

  const handleSearch = () => {
    // Use our API search function
    searchListings();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDates({});
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setSelectedService(null);
    setFilters({});
    
    // Show a brief loading animation for better UX
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 300);
  };

  const renderCategoryTabs = () => (
    <View style={[
      styles.categoryTabsContainer,
      isRTL && { flexDirection: 'row-reverse' }
    ]}>
      <View style={[
        styles.categoryTabsInner,
        isRTL && { flexDirection: 'row-reverse' }
      ]}>
        {mainCategories.map((category) => {
          const isSelected = selectedCategory === category.id;
          const categoryName = isRTL && category.translatedName?.ar ? category.translatedName.ar : category.name;

          // Map category to icon
          const getCategoryIcon = () => {
            const iconMap = {
              'Property': 'home',
              'Vehicle': 'car',
              'Service': 'cube',
            };
            return iconMap[category.name] || 'pricetag';
          };

          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryTab,
                isSelected && styles.selectedCategoryTab
              ]}
              onPress={() => {
                setSelectedCategory(category.id);
                // Set search type based on category
                if (category.id === categoryIds.property) {
                  setSearchType('stays');
                  setIncludeGuestCount(true);
                } else if (category.id === categoryIds.vehicle) {
                  setSearchType('vehicles');
                  setIncludeGuestCount(false);
                } else if (category.id === categoryIds.service) {
                  setSearchType('services');
                  setIncludeGuestCount(false);
                }
              }}
            >
              <View style={[
                styles.categoryIconContainer,
                isSelected && styles.selectedCategoryIconContainer
              ]}>
                <Ionicons 
                  name={getCategoryIcon()} 
                  size={24} 
                  color={isSelected ? '#fff' : '#717171'} 
                />
              </View>
              <Text style={[
                styles.categoryText,
                isSelected && styles.selectedCategoryText,
                isRTL && { textAlign: 'right' }
              ]}>
                {categoryName}
              </Text>
              {isSelected && (
                <View style={styles.selectedIndicator} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      <TouchableOpacity style={styles.closeIconContainer} onPress={onClose}>
        <Ionicons name="close" size={24} color="#000" />
      </TouchableOpacity>
    </View>
  );

  const renderSearchInput = () => (
    <View style={styles.searchInputWrapper}>
      <Text style={[styles.searchTitle, isRTL && { textAlign: 'right' }]}>
        {isRTL ? 'أين؟' : 'Where?'}
      </Text>
      <View style={[
        styles.searchInputContainer,
        isRTL && { flexDirection: 'row-reverse' }
      ]}>
        <Ionicons 
          name="search" 
          size={20} 
          color="#717171" 
          style={[styles.searchIcon, isRTL && { marginRight: 0, marginLeft: 15 }]} 
        />
        <TextInput
          style={[styles.searchInput, isRTL && { textAlign: 'right' }]}
          placeholder={isRTL ? "البحث عن الوجهات" : "Search destinations"}
          placeholderTextColor="#717171"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setSearchStep('where')}
        />
      </View>
    </View>
  );

  const renderSuggestedDestinations = () => (
    <View style={styles.suggestedSection}>
      <Text style={[styles.sectionTitle, isRTL && { textAlign: 'right' }]}>
        {isRTL ? 'الوجهات المقترحة' : 'Suggested destinations'}
      </Text>
      
      {/* Nearby option with special styling */}
      <TouchableOpacity 
        style={[styles.nearbyItem, isRTL && { flexDirection: 'row-reverse' }]}
        onPress={async () => {
          // Request location permission if not already granted
          if (!locationPermissionGranted) {
            await getUserLocation();
          }
          
          if (locationPermissionGranted) {
            setSearchQuery('Nearby');
            setSearchStep('when');
          } else {
            alert(isRTL ? 'يلزم الوصول إلى الموقع للبحث بالقرب منك' : 'Location access is required to search nearby');
          }
        }}
      >
        <View style={styles.nearbyIconContainer}>
          <Ionicons name="navigate" size={32} color="#0066CC" />
        </View>
        <View style={[styles.nearbyTextContainer, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.nearbyTitle, isRTL && { textAlign: 'right' }]}>
            {isRTL ? 'بالقرب منك' : 'Nearby'}
          </Text>
          <Text style={[styles.nearbySubtext, isRTL && { textAlign: 'right' }]}>
            {isRTL ? 'اعثر على أماكن قريبة منك' : 'Find places around your current location'}
          </Text>
        </View>
        <Ionicons 
          name={isRTL ? "chevron-back" : "chevron-forward"} 
          size={24} 
          color="#0066CC" 
        />
      </TouchableOpacity>
      
      {/* Tulkarm */}
      <TouchableOpacity 
        style={[styles.destinationItem, isRTL && { flexDirection: 'row-reverse' }]}
        onPress={() => {
          setSearchQuery('Tulkarm');
          setSearchStep('when');
        }}
      >
        <View style={styles.destinationIconContainer}>
          <Ionicons name="location-outline" size={28} color="#0066CC" />
        </View>
        <View style={[styles.destinationTextContainer, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.destinationText, isRTL && { textAlign: 'right' }]}>Tulkarm</Text>
          <Text style={[styles.destinationSubtext, isRTL && { textAlign: 'right' }]}>
            {isRTL ? "وجهة شعبية في فلسطين" : "Popular destination in Palestine"}
          </Text>
        </View>
      </TouchableOpacity>
      
      {/* Jericho */}
      <TouchableOpacity 
        style={[styles.destinationItem, isRTL && { flexDirection: 'row-reverse' }]}
        onPress={() => {
          setSearchQuery('Jericho');
          setSearchStep('when');
        }}
      >
        <View style={styles.destinationIconContainer}>
          <Ionicons name="location-outline" size={28} color="#0066CC" />
        </View>
        <View style={[styles.destinationTextContainer, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.destinationText, isRTL && { textAlign: 'right' }]}>Jericho</Text>
          <Text style={[styles.destinationSubtext, isRTL && { textAlign: 'right' }]}>
            {isRTL ? "مدينة قديمة ذات تاريخ غني" : "Ancient city with rich history"}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderDateSelection = () => (
    <TouchableOpacity 
      style={[styles.dateSelectionButton, isRTL && { flexDirection: 'row-reverse' }]}
      onPress={() => setSearchStep('when')}
    >
      <Text style={[styles.dateSelectionLabel, isRTL && { textAlign: 'right', alignSelf: 'flex-start' }]}>
        {isRTL ? "متى" : "When"}
      </Text>
      <Text style={[styles.dateSelectionText, isRTL && { textAlign: 'right', alignSelf: 'flex-start' }]}>
        {Object.keys(selectedDates).length > 0 
          ? (Object.keys(selectedDates).length === 1 
              ? `${Object.keys(selectedDates)[0]} (${isRTL ? 'البدء والانتهاء' : 'check-in & out'})` 
              : `${Object.keys(selectedDates).sort()[0]} - ${Object.keys(selectedDates).sort()[Object.keys(selectedDates).length - 1]}`)
          : (isRTL ? "أضف تواريخ" : "Add dates")}
      </Text>
    </TouchableOpacity>
  );

  const renderGuestSelection = () => (
    <View>
      <TouchableOpacity 
        style={[styles.guestSelectionButton, isRTL && { flexDirection: 'row-reverse' }]}
        onPress={() => setSearchStep('who')}
      >
        <Text style={[styles.guestSelectionLabel, isRTL && { textAlign: 'right', alignSelf: 'flex-start' }]}>
          {isRTL ? "من" : "Who"}
        </Text>
        <Text style={[styles.guestSelectionText, isRTL && { textAlign: 'right', alignSelf: 'flex-start' }]}>
          {adults + children + infants > 0 
            ? `${adults + children + infants} ${isRTL ? "ضيوف" : "guests"}` 
            : (isRTL ? "أضف ضيوفا" : "Add guests")}
        </Text>
      </TouchableOpacity>
      
      <View style={[styles.switchContainer, isRTL && { flexDirection: 'row-reverse' }]}>
        <Text style={[styles.switchLabel, isRTL && { textAlign: 'right' }]}>
          {isRTL ? "تضمين عدد الضيوف في البحث" : "Include guest count in search"}
        </Text>
        <TouchableOpacity
          style={[
            styles.switchButton,
            includeGuestCount && styles.switchButtonActive,
            isRTL && { transform: [{ scaleX: -1 }] }
          ]}
          onPress={() => setIncludeGuestCount(!includeGuestCount)}
        >
          <View style={[
            styles.switchThumb,
            includeGuestCount && styles.switchThumbActive,
            isRTL && { transform: [{ scaleX: -1 }] }
          ]} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSearchButton = () => (
    <TouchableOpacity 
      style={styles.searchButton} 
      onPress={handleSearch}
      disabled={loading}
    >
      <View style={[styles.searchButtonInner, isRTL && { flexDirection: 'row-reverse' }]}>
        <Ionicons name="search" size={22} color="#fff" />
        <Text style={[styles.searchButtonText, isRTL && { marginRight: 8, marginLeft: 0 }]}>
          {isRTL ? 'بحث' : 'Search'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderClearButton = () => (
    <TouchableOpacity 
      style={styles.clearButton} 
      onPress={resetFilters}
      disabled={loading}
    >
      <Text style={styles.clearButtonText}>{isRTL ? 'مسح الكل' : 'Clear all'}</Text>
    </TouchableOpacity>
  );

  const renderInitialContent = () => (
    <View style={styles.contentContainer}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {renderSearchInput()}
          {renderSuggestedDestinations()}
          {renderDateSelection()}
          {includeGuestCount && renderGuestSelection()}
        </View>
      </ScrollView>
      <View style={styles.fixedButtonContainer}>
        {(searchQuery || Object.keys(selectedDates).length > 0 || adults + children + infants > 1) && renderClearButton()}
        {renderSearchButton()}
      </View>
    </View>
  );

  const renderWhereContent = () => (
    <View style={styles.contentContainer}>
      <View style={[
        styles.searchInputContainer,
        isRTL && { flexDirection: 'row-reverse' }
      ]}>
        <Ionicons 
          name="search" 
          size={20} 
          color="#717171" 
          style={[styles.searchIcon, isRTL && { marginRight: 0, marginLeft: 15 }]} 
        />
        <TextInput
          style={[styles.searchInput, isRTL && { textAlign: 'right' }]}
          placeholder={isRTL ? "البحث عن وجهات" : "Search destinations"}
          placeholderTextColor="#717171"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
          onSubmitEditing={() => setSearchStep('when')}
          returnKeyType="next"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#717171" />
          </TouchableOpacity>
        )}
      </View>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Recent searches section */}
          {recentSearches.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{isRTL ? "عمليات البحث الأخيرة" : "Recent searches"}</Text>
              {loading ? (
                <ActivityIndicator size="small" color="#FF5A5F" />
              ) : (
                <View>
                  {recentSearches.slice(0, 5).map(item => (
                    <TouchableOpacity 
                      key={item.id}
                      style={styles.listItem}
                      onPress={() => {
                        setSearchQuery(item.place);
                        setSearchStep('when');
                      }}
                    >
                      <View style={styles.iconContainer}>
                        <Ionicons name="time-outline" size={24} color="#717171" />
                      </View>
                      <Text style={styles.listItemText}>{item.place}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}
          
          {/* Suggested destinations section - no FlatList here */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{isRTL ? "الوجهات المقترحة" : "Suggested destinations"}</Text>
            {loading ? (
              <ActivityIndicator size="small" color="#FF5A5F" />
            ) : (
              <View>
                {/* Nearby option */}
                <TouchableOpacity 
                  style={[styles.listItem, isRTL && { flexDirection: 'row-reverse' }]}
                  onPress={async () => {
                    if (!locationPermissionGranted) {
                      await getUserLocation();
                    }
                    
                    if (locationPermissionGranted || userLocation) {
                      setSearchQuery('Nearby');
                      setSearchStep('when');
                    } else {
                      alert(isRTL ? "يجب السماح بالوصول إلى الموقع للبحث في المناطق القريبة" : "Location permission is required for nearby search");
                    }
                  }}
                >
                  <View style={[styles.iconContainer, isRTL && { marginRight: 0, marginLeft: 18 }]}>
                    <Ionicons name="navigate-outline" size={24} color="#717171" />
                  </View>
                  <View style={isRTL && { alignItems: 'flex-end' }}>
                    <Text style={[styles.listItemText, isRTL && { textAlign: 'right' }]}>
                      {isRTL ? "بالقرب مني" : "Nearby"}
                    </Text>
                    <Text style={[styles.listItemSubtext, isRTL && { textAlign: 'right' }]}>
                      {isRTL ? "العثور على ما حولك" : "Find what's around you"}
                    </Text>
                  </View>
                </TouchableOpacity>
                
                {/* Tulkarm */}
                <TouchableOpacity 
                  style={styles.listItem}
                  onPress={() => {
                    setSearchQuery('Tulkarm');
                    setSearchStep('when');
                  }}
                >
                  <View style={styles.iconContainer}>
                    <Ionicons name="location-outline" size={24} color="#717171" />
                  </View>
                  <View>
                    <Text style={styles.listItemText}>Tulkarm</Text>
                    <Text style={styles.listItemSubtext}>{isRTL ? "وجهة شعبية في فلسطين" : "Popular destination in Palestine"}</Text>
                  </View>
                </TouchableOpacity>
                
                {/* Jericho */}
                <TouchableOpacity 
                  style={styles.listItem}
                  onPress={() => {
                    setSearchQuery('Jericho');
                    setSearchStep('when');
                  }}
                >
                  <View style={styles.iconContainer}>
                    <Ionicons name="location-outline" size={24} color="#717171" />
                  </View>
                  <View>
                    <Text style={styles.listItemText}>Jericho</Text>
                    <Text style={styles.listItemSubtext}>{isRTL ? "مدينة قديمة ذات تاريخ غني" : "Ancient city with rich history"}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );

  const renderWhenContent = () => (
    <View style={styles.contentContainer}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.dateSelectionInstructions}>
            {isRTL 
              ? 'حدد تاريخ البدء والانتهاء للحجز' 
              : 'Select check-in and check-out dates'}
          </Text>
          
          <Calendar
            onDayPress={(day) => {
              const selected = {...selectedDates};
              
              // If we already have 2 dates selected, clear all and select this one
              if (Object.keys(selected).length >= 2) {
                setSelectedDates({ [day.dateString]: {selected: true, color: '#FF5A5F'} });
                return;
              }

              // If selecting first date or updating dates
              if (selected[day.dateString]) {
                delete selected[day.dateString];
              } else {
                selected[day.dateString] = {selected: true, color: '#FF5A5F'};
                
                // If we have 2 dates now, mark all dates in between
                const dates = Object.keys(selected).sort();
                if (dates.length === 2) {
                  const startDate = new Date(dates[0]);
                  const endDate = new Date(dates[1]);
                  
                  let currentDate = new Date(startDate);
                  while (currentDate <= endDate) {
                    const dateString = currentDate.toISOString().split('T')[0];
                    
                    if (!selected[dateString]) {
                      selected[dateString] = {
                        selected: true,
                        color: '#FF5A5F'
                      };
                    }
                    
                    // Move to next day
                    currentDate.setDate(currentDate.getDate() + 1);
                  }
                  
                  // Mark start and end dates
                  selected[dates[0]] = { 
                    selected: true, 
                    color: '#FF5A5F', 
                    startingDay: true 
                  };
                  selected[dates[1]] = { 
                    selected: true, 
                    color: '#FF5A5F', 
                    endingDay: true 
                  };
                }
              }
              
              setSelectedDates(selected);
            }}
            markedDates={selectedDates}
            markingType={'period'}
            minDate={new Date().toISOString().split('T')[0]}
            enableSwipeMonths={true}
            hideExtraDays={false}
            theme={{
              todayTextColor: '#FF5A5F',
              selectedDayBackgroundColor: '#FF5A5F',
              selectedDayTextColor: '#ffffff',
              arrowColor: '#FF5A5F',
              calendarBackground: '#FFFFFF',
              textSectionTitleColor: '#222222',
              textSectionTitleDisabledColor: '#d9e1e8',
              dayTextColor: '#222222',
              dotColor: '#FF5A5F',
              selectedDotColor: '#ffffff',
              monthTextColor: '#222222',
              indicatorColor: '#FF5A5F',
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
              textDayFontSize: 16,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 14,
              'stylesheet.calendar.header': {
                header: {
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingLeft: 10,
                  paddingRight: 10,
                  marginTop: 10,
                  marginBottom: 10,
                  alignItems: 'center',
                },
              },
            }}
          />
          
          <View style={styles.dateSelectionInfo}>
            {Object.keys(selectedDates).length === 0 ? (
              <Text style={styles.dateSelectionTitle}>
                {isRTL ? 'اختر تاريخ البدء والانتهاء' : 'Select start and end dates'}
              </Text>
            ) : Object.keys(selectedDates).length === 1 ? (
              <View>
                <Text style={styles.dateSelectionTitle}>
                  {isRTL ? 'اختر تاريخ انتهاء أو استخدم هذا التاريخ للبدء والانتهاء' : 'Select end date or use this date for both'}
                </Text>
                <Text style={styles.dateRangeText}>
                  {`${Object.keys(selectedDates)[0]} (${isRTL ? 'تاريخ البدء والانتهاء' : 'check-in & check-out'})`}
                </Text>
              </View>
            ) : (
              <View>
                <Text style={styles.dateSelectionTitle}>
                  {isRTL 
                    ? `تم اختيار ${Object.keys(selectedDates).length} أيام` 
                    : `${Object.keys(selectedDates).length} days selected`}
                </Text>
                <Text style={styles.dateRangeText}>
                  {`${Object.keys(selectedDates).sort()[0]} → ${Object.keys(selectedDates).sort()[Object.keys(selectedDates).length-1]}`}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.fixedButtonContainer}>
        <View style={{flex: 1}}>
          <TouchableOpacity 
            style={[styles.applyButton, Object.keys(selectedDates).length < 1 && styles.disabledButton]} 
            onPress={() => setSearchStep('initial')}
            disabled={Object.keys(selectedDates).length < 1}
          >
            <Text style={styles.applyButtonText}>{isRTL ? 'تطبيق' : 'Apply'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderWhoContent = () => (
    <View style={styles.contentContainer}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.guestSection}>
            <View style={styles.guestType}>
              <View>
                <Text style={styles.guestTypeTitle}>{isRTL ? 'بالغين' : 'Adults'}</Text>
                <Text style={styles.guestTypeSubtitle}>{isRTL ? 'العمر 13 أو أكبر' : 'Ages 13 or above'}</Text>
              </View>
              <View style={styles.guestCounter}>
                <TouchableOpacity 
                  style={[styles.counterButton, adults <= 1 && styles.disabledButton]} 
                  disabled={adults <= 1}
                  onPress={() => setAdults(adults - 1)}
                >
                  <Ionicons name="remove" size={24} color={adults <= 1 ? "#CCCCCC" : "#222222"} />
                </TouchableOpacity>
                <Text style={styles.counterText}>{adults}</Text>
                <TouchableOpacity 
                  style={styles.counterButton} 
                  onPress={() => setAdults(adults + 1)}
                >
                  <Ionicons name="add" size={24} color="#222222" />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.guestType}>
              <View>
                <Text style={styles.guestTypeTitle}>{isRTL ? 'أطفال' : 'Children'}</Text>
                <Text style={styles.guestTypeSubtitle}>{isRTL ? 'العمر 2-12' : 'Ages 2-12'}</Text>
              </View>
              <View style={styles.guestCounter}>
                <TouchableOpacity 
                  style={[styles.counterButton, children <= 0 && styles.disabledButton]} 
                  disabled={children <= 0}
                  onPress={() => setChildren(children - 1)}
                >
                  <Ionicons name="remove" size={24} color={children <= 0 ? "#CCCCCC" : "#222222"} />
                </TouchableOpacity>
                <Text style={styles.counterText}>{children}</Text>
                <TouchableOpacity 
                  style={styles.counterButton} 
                  onPress={() => setChildren(children + 1)}
                >
                  <Ionicons name="add" size={24} color="#222222" />
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.guestType}>
              <View>
                <Text style={styles.guestTypeTitle}>{isRTL ? 'رضع' : 'Infants'}</Text>
                <Text style={styles.guestTypeSubtitle}>{isRTL ? 'أقل من 2' : 'Under 2'}</Text>
              </View>
              <View style={styles.guestCounter}>
                <TouchableOpacity 
                  style={[styles.counterButton, infants <= 0 && styles.disabledButton]} 
                  disabled={infants <= 0}
                  onPress={() => setInfants(infants - 1)}
                >
                  <Ionicons name="remove" size={24} color={infants <= 0 ? "#CCCCCC" : "#222222"} />
                </TouchableOpacity>
                <Text style={styles.counterText}>{infants}</Text>
                <TouchableOpacity 
                  style={styles.counterButton} 
                  onPress={() => setInfants(infants + 1)}
                >
                  <Ionicons name="add" size={24} color="#222222" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.guestSettingsSection}>
              <Text style={styles.guestSettingsTitle}>{isRTL ? 'إعدادات البحث' : 'Search Settings'}</Text>
              <View style={styles.switchOptionContainer}>
                <Text style={styles.switchOptionText}>
                  {isRTL 
                    ? 'تضمين عدد الضيوف في البحث' 
                    : 'Include guest count in search'}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.switchButton,
                    includeGuestCount && styles.switchButtonActive
                  ]}
                  onPress={() => setIncludeGuestCount(!includeGuestCount)}
                >
                  <View style={[
                    styles.switchThumb,
                    includeGuestCount && styles.switchThumbActive
                  ]} />
                </TouchableOpacity>
              </View>
              
              {searchType === 'stays' && (
                <Text style={styles.guestCountInfo}>
                  {isRTL 
                    ? 'يساعد تحديد عدد الضيوف في العثور على الأماكن التي تتسع لمجموعتك.' 
                    : 'Specifying guest count helps find places with enough capacity for your group.'}
                </Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.fixedButtonContainer}>
        <View style={{flex: 1}}>
          <TouchableOpacity 
            style={styles.applyButton} 
            onPress={() => setSearchStep('initial')}
          >
            <Text style={styles.applyButtonText}>{isRTL ? 'تطبيق' : 'Apply'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderServicesContent = () => (
    <View style={styles.contentContainer}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={[styles.sectionTitle, {marginBottom: 25}]}>
            {isRTL ? 'اختر نوع الخدمة' : 'Choose a service type'}
          </Text>
          
          <View style={styles.servicesGrid}>
            {SERVICES.map((item) => (
              <TouchableOpacity 
                key={item.id}
                style={[
                  styles.serviceItem, 
                  selectedService?.id === item.id && styles.selectedServiceItem
                ]}
                onPress={() => {
                  setSelectedService(item);
                  setSearchStep('initial');
                }}
              >
                <View style={[
                  styles.serviceIconContainer,
                  selectedService?.id === item.id && styles.selectedServiceIconContainer
                ]}>
                  <Ionicons 
                    name={item.icon} 
                    size={32} 
                    color={selectedService?.id === item.id ? "#FF5A5F" : "#717171"} 
                  />
                </View>
                <Text style={[
                  styles.serviceItemText,
                  selectedService?.id === item.id && styles.selectedServiceText
                ]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
      
      <View style={styles.fixedButtonContainer}>
        <View style={{flex: 1}}>
          <TouchableOpacity 
            style={styles.applyButton} 
            onPress={() => setSearchStep('initial')}
          >
            <Text style={styles.applyButtonText}>{isRTL ? 'تطبيق' : 'Apply'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    switch(searchStep) {
      case 'where':
        return renderWhereContent();
      case 'when':
        return renderWhenContent();
      case 'who':
        return renderWhoContent();
      case 'services':
        return renderServicesContent();
      default:
        return renderInitialContent();
    }
  };

  const renderHeader = () => {
    if (searchStep !== 'initial') {
      return (
        <View style={[styles.header, isRTL && { flexDirection: 'row-reverse' }]}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => setSearchStep('initial')}
          >
            <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, isRTL && { textAlign: 'right' }]}>
            {searchStep === 'where' ? (isRTL ? 'إلى أين؟' : 'Where to?') : 
             searchStep === 'when' ? (isRTL ? 'متى ستكون هناك؟' : 'When will you be there?') : 
             searchStep === 'who' ? (isRTL ? 'من سيأتي؟' : 'Who\'s coming?') : 
             searchStep === 'services' ? (isRTL ? 'ما هي الخدمة التي تحتاجها؟' : 'What service do you need?') : ''}
          </Text>
          <View style={{width: 40}} />
        </View>
      );
    }
    return null;
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={onClose}
    >
      <Animated.View 
        style={[
          styles.modalContainer,
          { opacity: fadeAnim }
        ]}
      >
        <BlurView intensity={80} style={styles.blurContainer}>
          <View style={styles.modalContent}>
            {searchStep === 'initial' ? renderCategoryTabs() : renderHeader()}
            {renderContent()}
          </View>
        </BlurView>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  blurContainer: {
    flex: 1,
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 50,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  categoryTabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    position: 'relative',
    paddingHorizontal: 15,
  },
  categoryTabsInner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flex: 1,
  },
  categoryTab: {
    alignItems: 'center',
    paddingHorizontal: 15,
    position: 'relative',
  },
  selectedCategoryTab: {
    borderBottomColor: '#000',
  },
  categoryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCategoryIconContainer: {
    backgroundColor: '#FF385C',
    borderRadius: 24,
  },
  categoryIcon: {
    width: 28,
    height: 28,
    marginBottom: 8,
  },
  categoryText: {
    marginTop: 8,
    fontSize: 12,
    color: '#717171',
  },
  selectedCategoryText: {
    color: '#000',
    fontWeight: '600',
  },
  selectedIndicator: {
    position: 'absolute',
    bottom: -15,
    height: 2,
    width: '100%',
    backgroundColor: '#000',
  },
  closeIconContainer: {
    padding: 5,
    borderRadius: 50,
    marginLeft: 10,
  },
  contentContainer: {
    flex: 1,
    position: 'relative',
  },
  content: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 80, // Add padding at bottom to account for fixed buttons
  },
  fixedButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingTop: 10,
  },
  searchInputWrapper: {
    marginBottom: 30,
  },
  searchTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#222',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 30,
    paddingHorizontal: 18,
    height: 60,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginHorizontal: 20,
    marginVertical: 15,
  },
  searchIcon: {
    marginRight: 15,
    color: '#717171',
  },
  searchInput: {
    flex: 1,
    fontSize: 17,
    color: '#333',
  },
  suggestedSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#222',
  },
  destinationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap:10
  },
  destinationIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#F0F7FF',
    justifyContent: 'center',
    alignItems: 'center'
  },
  destinationTextContainer: {
    flex: 1,
  },
  destinationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  destinationSubtext: {
    fontSize: 14,
    color: '#717171',
  },
  dateSelectionButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap:10
  },
  dateSelectionLabel: {
    fontSize: 12,
    color: '#717171',
    marginBottom: 5,
  },
  dateSelectionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  guestSelectionButton: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap:10
  },
  guestSelectionLabel: {
    fontSize: 12,
    color: '#717171',
    marginBottom: 5,
  },
  guestSelectionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  switchLabel: {
    fontSize: 16,
    color: '#222',
  },
  switchButton: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    padding: 2,
  },
  switchButtonActive: {
    backgroundColor: '#FF385C',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'white',
  },
  switchThumbActive: {
    transform: [{ translateX: 20 }],
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  searchButton: {
    backgroundColor: '#FF385C',
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  searchButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  clearButton: {
    paddingVertical: 15,
    paddingHorizontal: 15,
  },
  clearButtonText: {
    color: '#222',
    fontSize: 16,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 8,
    borderRadius: 50,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  section: {
    marginBottom: 30,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  listItemText: {
    fontSize: 16,
    color: '#222222',
    fontWeight: '500',
  },
  listItemSubtext: {
    fontSize: 14,
    color: '#717171',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 15,
    color: '#717171',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  applyButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    width: '100%',
    marginTop: 20,
  },
  applyButton: {
    backgroundColor: '#FF385C',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  guestSection: {
    paddingBottom: 80,
  },
  guestType: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  guestTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222222',
  },
  guestTypeSubtitle: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
  guestCounter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  counterText: {
    fontSize: 16,
    marginHorizontal: 15,
    fontWeight: '600',
    color: '#222222',
  },
  guestSettingsSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  guestSettingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 15,
  },
  switchOptionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  switchOptionText: {
    fontSize: 16,
    color: '#222',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 80,
  },
  serviceItem: {
    width: (width - 60) / 2,
    height: 130,
    margin: 10,
    borderRadius: 15,
    backgroundColor: '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  selectedServiceItem: {
    backgroundColor: '#FFE4E6',
    borderWidth: 1,
    borderColor: '#FF385C',
  },
  serviceIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectedServiceIconContainer: {
    backgroundColor: '#FFE4E6',
  },
  serviceItemText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    color: '#222222',
  },
  selectedServiceText: {
    color: '#FF385C',
    fontWeight: 'bold',
  },
  dateSelectionInfo: {
    marginTop: 20,
    marginBottom: 10,
    padding: 15,
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    alignItems: 'center',
  },
  dateSelectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222222',
    textAlign: 'center',
  },
  dateRangeText: {
    fontSize: 14,
    color: '#717171',
    marginTop: 5,
  },
  dateSelectionInstructions: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 15,
    textAlign: 'center',
  },
  nearbyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap:10
  },
  nearbyIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nearbyTextContainer: {
    flex: 1,
  },
  nearbyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  nearbySubtext: {
    fontSize: 14,
    color: '#717171',
  },
  guestCountInfo: {
    fontSize: 14,
    color: '#717171',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default SearchModal;