import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../utils/languageContext';
import { getRequest, postRequest } from '../../utils/api';
import { translations } from '../../utils/languageContext';


// Helper function to get price from listing with pricing_details support
const getPriceFromListing = (listing) => {
  // Check if pricing_details exists and has entries
  if (listing.pricing_details && Array.isArray(listing.pricing_details) && listing.pricing_details.length > 0) {
    // Use the first pricing option as the default
    return parseFloat(listing.pricing_details[0].price).toFixed(0);
  } else {
    // Fallback to legacy pricing fields
    if (listing.price_per_hour) {
      return parseFloat(listing.price_per_hour).toFixed(0);
    } else if (listing.price_per_day) {
      return parseFloat(listing.price_per_day).toFixed(0);
    } else if (listing.price_per_half_night) {
      return parseFloat(listing.price_per_half_night).toFixed(0);
    } else if (listing.price) {
      // If there's a generic price field
      return parseFloat(listing.price).toFixed(0);
    } else if (listing.price_per_night) {
      return parseFloat(listing.price_per_night).toFixed(0);
    } else {
      return '0';
    }
  }
};

// Helper function to get price label based on listing
const getPriceLabel = (listing,language) => {
  // Check if pricing_details exists and has entries
  if (listing.pricing_details && Array.isArray(listing.pricing_details) && listing.pricing_details.length > 0) {
    const primaryPricing = listing.pricing_details[0];
    const unitType = primaryPricing.unit_type;
    const duration = primaryPricing.duration || 1;
    
    if (unitType === 'hour') {
      return duration > 1 ? `${duration} ${translations[language].static.hours}` : `${translations[language].static.per} ${translations[language].static.hour}`;
    } else if (unitType === 'day') {
      return duration > 1 ? `${duration} ${translations[language].static.days}` : `${translations[language].static.per} ${translations[language].static.day}`;
    } else if (unitType === 'night') {
      return duration > 1 ? `${duration} ${translations[language].static.nights}` : `${translations[language].static.per} ${translations[language].static.night}`;
    } else {
      return `${unitType.charAt(0).toUpperCase() + unitType.slice(1)}`;
    }
  } else {
    // Determine unit type from available fields
    const unitType = listing.unit_type || 
                     (listing.price_per_hour ? 'hour' : 
                      (listing.price_per_day ? 'day' : 
                       (listing.price_per_half_night || listing.price_per_night ? 'night' : 'night')));
    
    // Return appropriate label with proper capitalization
    return `${unitType.charAt(0).toUpperCase() + unitType.slice(1)}`;
  }
};

export default function ListingsScreen() {
  const { isRTL, language } = useLanguage();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortOption, setSortOption] = useState('newest');
  const [filterOptions, setFilterOptions] = useState({
    active: true,
    inactive: true,
    apartment: true,
    house: true,
    room: true
  });

  useEffect(() => {
    fetchListings();
  }, []);

  useEffect(() => {
    if (listings.length > 0) {
      applyFiltersAndSort();
    }
  }, [searchQuery, sortOption, filterOptions, listings]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await getRequest('/api/hosts/listings');
      if (response.status === 'success') {
        // Map API response to the expected format
        const formattedListings = response.data.map(item => ({
          id: item.id,
          title: item.title,
          location: item.location,
          neighborhood: item.neighborhood || '',
          city: item.city || item.location || '',
          primary_image: item.primary_image,
          price_per_night: item.price_per_day,
          price_per_day: item.price_per_day,
          price_per_hour: item.price_per_hour,
          bedrooms: item.bedrooms || 0,
          bathrooms: item.bathrooms || 0,
          max_guests: item.max_guests || 2,
          average_rating: item.rating,
          total_bookings: item.review_count || 0,
          is_active: item.active !== undefined ? item.active : true,
          property_type: item.property_type || '',
          created_at: item.created_at || new Date().toISOString()
        }));
        
        setListings(formattedListings);
        setFilteredListings(formattedListings);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...listings];
    
    // Apply search query with safer type checking
    if (searchQuery) {
      filtered = filtered.filter(listing => {
        try {
          const query = searchQuery.toLowerCase();
          const title = (listing.title || '').toLowerCase();
          const address = (listing.address || '').toLowerCase();
          const city = (listing.city || '').toLowerCase();
          const location = (listing.location || '').toLowerCase();
          
          return (
            title.includes(query) || 
            address.includes(query) || 
            city.includes(query) ||
            location.includes(query)
          );
        } catch (error) {
          console.error('Error filtering by search query:', error);
          return false;
        }
      });
    }
    
    // Apply status filter
    filtered = filtered.filter(listing => {
      const isActive = listing.is_active !== undefined ? listing.is_active : true;
      return (isActive && filterOptions.active) || (!isActive && filterOptions.inactive);
    });
    
    // Apply property type filter - with safer type checking
    filtered = filtered.filter(listing => {
      // Default to showing the listing if no filters are selected
      if (!filterOptions.apartment && !filterOptions.house && !filterOptions.room) {
        return true;
      }
      
      // Show all listings if property_type is missing
      if (!listing.property_type) {
        return true;
      }
      
      try {
        // Try to safely convert to lowercase
        const type = String(listing.property_type).toLowerCase();
        
        // Check if the type matches any of the selected filters
        return (
          (type.includes('apartment') && filterOptions.apartment) ||
          (type.includes('house') && filterOptions.house) ||
          (type.includes('room') && filterOptions.room)
        );
      } catch (error) {
        // If any error occurs during the check, show the listing
        console.error('Error checking property type:', error);
        return true;
      }
    });
    
    // Apply sorting
    switch (sortOption) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case 'price_high':
        filtered.sort((a, b) => b.price_per_night - a.price_per_night);
        break;
      case 'price_low':
        filtered.sort((a, b) => a.price_per_night - b.price_per_night);
        break;
      case 'rating':
        filtered.sort((a, b) => b.average_rating - a.average_rating);
        break;
    }
    
    setFilteredListings(filtered);
  };

  const toggleListingStatus = async (listingId, currentStatus) => {
    try {
      const response = await postRequest(`/api/hosts/listings/${listingId}/toggle-status`, {
        is_active: !currentStatus
      });
      
      if (response.status === 'success') {
        // Update listings state
        const updatedListings = listings.map(listing => 
          listing.id === listingId 
            ? { ...listing, is_active: !currentStatus } 
            : listing
        );
        setListings(updatedListings);
        setFilteredListings(prev => 
          prev.map(listing => 
            listing.id === listingId 
              ? { ...listing, is_active: !currentStatus } 
              : listing
          )
        );
      }
    } catch (error) {
      console.error('Error toggling listing status:', error);
    }
  };

  // Create dynamic style objects for RTL support
  const headerStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const searchContainerStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const searchBarStyle = {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 40,
  };

  const listingHeaderStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  };

  const listingDetailsStyle = {
    flexDirection: 'row',
    marginBottom: 15,
  };

  const detailItemStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  };

  const listingStatsStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const actionButtonsStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
  };

  const actionButtonStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap:5
  };

  const modalHeaderStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  };

  const sortOptionStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const filterOptionStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
  };

  const renderListingItem = ({ item }) => (
    <View style={styles.listingCard}>
      <Image 
        source={{ uri: item.primary_image || 'https://via.placeholder.com/300x200' }} 
        style={styles.listingImage} 
      />
      
      <View style={styles.listingContent}>
        <View style={listingHeaderStyle}>
          <Text style={[styles.listingTitle]} numberOfLines={1}>{item.title}</Text>
          <View style={[
            styles.statusBadge, 
            item.is_active ? styles.activeBadge : styles.inactiveBadge
          ]}>
            <Text style={styles.statusText}>
              {item.is_active ? translations[language].static.active : translations[language].static.inactive}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.listingLocation]}>
          {item.neighborhood ? `${item.neighborhood}, ${item.city || ''}` : item.city || item.location || translations[language].static.noLocation}
        </Text>
        
        {/* <View style={listingDetailsStyle}>
          <View style={detailItemStyle}>
            <Ionicons name="bed-outline" size={16} color="#717171" />
            <Text style={[styles.detailText]}>
              {item.bedrooms || 0} {translations[language].static.beds}
            </Text>
          </View>
          <View style={detailItemStyle}>
            <Ionicons name="water-outline" size={16} color="#717171" />
            <Text style={[styles.detailText]}>
              {item.bathrooms || 0} {translations[language].static.baths}
            </Text>
          </View>
          <View style={detailItemStyle}>
            <Ionicons name="people-outline" size={16} color="#717171" />
            <Text style={[styles.detailText]}>
              {item.max_guests || 0} {translations[language].static.guests}
            </Text>
          </View>
        </View> */}
        
        <View style={listingStatsStyle}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>₪{getPriceFromListing(item)}</Text>
            <Text style={styles.statLabel}>{getPriceLabel(item,language)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(item.average_rating !== undefined && item.average_rating !== null && !isNaN(parseFloat(item.average_rating))) ? parseFloat(item.average_rating).toFixed(1) : '0.0'}</Text>
            <Text style={styles.statLabel}>{translations[language].static.rating}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.total_bookings || 0}</Text>
            <Text style={styles.statLabel}>{translations[language].static.bookings}</Text>
          </View>
        </View>
        
        <View style={actionButtonsStyle}>
          <TouchableOpacity 
            style={actionButtonStyle}
            onPress={() => router.push(`/listing/${item.id}`)}
          >
            <Ionicons name="eye-outline" size={18} color="#484848" />
            <Text style={[styles.actionButtonText]}>
              {translations[language].static.view}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={actionButtonStyle}
            onPress={() => router.push(`/edit-listing?id=${item.id}`)}
          >
            <Ionicons name="create-outline" size={18} color="#484848" />
            <Text style={[styles.actionButtonText]}>
              {translations[language].static.edit}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={actionButtonStyle}
            onPress={() => toggleListingStatus(item.id, item.is_active)}
          >
            <Ionicons 
              name={item.is_active ? "eye-off-outline" : "eye-outline"} 
              size={18} 
              color="#484848" 
            />
            <Text style={[styles.actionButtonText]}>
                {item.is_active ? translations[language].static.deactivate : translations[language].static.activate}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderSortOption = (option, label) => (
    <TouchableOpacity
      style={[sortOptionStyle, sortOption === option && styles.selectedSortOption]}
      onPress={() => setSortOption(option)}
    >
      <Text style={[styles.sortOptionText, sortOption === option && styles.selectedSortOptionText]}>
        {label}
      </Text>
      {sortOption === option && (
        <Ionicons name="checkmark" size={18} color="#FF5A5F" />
      )}
    </TouchableOpacity>
  );

  const renderFilterOption = (option, label) => (
    <View style={filterOptionStyle}>
          <Text style={[styles.filterOptionText]}>{label}</Text>
      <Switch
        value={filterOptions[option]}
        onValueChange={(value) => setFilterOptions({...filterOptions, [option]: value})}
        trackColor={{ false: '#DDDDDD', true: '#FF5A5F' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={headerStyle}>
        <Text style={[styles.headerTitle]}>
          {translations[language].static.yourListings}
        </Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/add-listing')}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      {/* Search and Filter Bar */}
      <View style={searchContainerStyle}>
        <View style={searchBarStyle}>
          <Ionicons 
            name="search" 
            size={20} 
            color="#717171" 
          />
          <TextInput
            style={[styles.searchInput]}
            placeholder={translations[language].static.searchListings}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#BBBBBB"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#717171" />
            </TouchableOpacity>
          ) : null}
        </View>
        
        <TouchableOpacity 
          style={[styles.filterButton]}
          onPress={() => setFilterModalVisible(true)}
        >
          <Ionicons name="options-outline" size={24} color="#484848" />
        </TouchableOpacity>
      </View>
      
      {/* Listings List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A5F" />
        </View>
      ) : (
        <>
          {filteredListings.length > 0 ? (
            <FlatList
              data={filteredListings}
              renderItem={renderListingItem}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="home-outline" size={60} color="#DDDDDD" />
              <Text style={styles.emptyText}>{translations[language].static.noListingsFound}</Text>
              <Text style={styles.emptySubText}>
                {searchQuery || !filterOptions.active || !filterOptions.inactive ? 
                  translations[language].static.tryAdjustingFilters : 
                  translations[language].static.createFirstListing}
              </Text>
              
              {!searchQuery && filterOptions.active && filterOptions.inactive ? (
                <TouchableOpacity 
                  style={styles.createButton}
                  onPress={() => router.push('/add-listing')}
                >
                  <Text style={styles.createButtonText}>{translations[language].static.createListing}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </>
      )}
      
      {/* Filter Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={modalHeaderStyle}>
              <Text style={[styles.modalTitle]}>
                {translations[language].static.sortAndFilter}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.sortBy}
            </Text>
            <View style={styles.sortOptions}>
              {renderSortOption('newest', translations[language].static.newestFirst)}
              {renderSortOption('oldest', translations[language].static.oldestFirst)}
              {renderSortOption('price_high', translations[language].static.priceHighToLow)}
              {renderSortOption('price_low', translations[language].static.priceLowToHigh)}
              {renderSortOption('rating', translations[language].static.highestRated)}
            </View>
            
            <View style={styles.divider} />
            
            <Text style={[styles.sectionTitle]}>
                  {translations[language].static.listingStatus}
            </Text>
            <View style={styles.filterOptions}>
              {renderFilterOption('active', translations[language].static.activeListings)}
              {renderFilterOption('inactive', translations[language].static.inactiveListings)}
            </View>
            
            <View style={styles.divider} />
            
            <Text style={[styles.sectionTitle]}>
              {translations[language].static.propertyType}
            </Text>
            <View style={styles.filterOptions}>
              {renderFilterOption('apartment', translations[language].static.apartments)}
              {renderFilterOption('house', translations[language].static.houses)}
              {renderFilterOption('room', translations[language].static.privateRooms)}
            </View>
            
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setFilterModalVisible(false)}
            >
                <Text style={styles.applyButtonText}>{translations[language].static.apply}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#484848',
  },
  addButton: {
    backgroundColor: '#FF5A5F',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#484848',
  },
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 15,
  },
  listingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  listingImage: {
    width: '100%',
    height: 180,
  },
  listingContent: {
    padding: 15,
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#484848',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  activeBadge: {
    backgroundColor: '#E6F7ED',
  },
  inactiveBadge: {
    backgroundColor: '#EBEBEB',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listingLocation: {
    fontSize: 14,
    color: '#717171',
    marginBottom: 10,
  },
  detailText: {
    fontSize: 14,
    color: '#717171',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
  },
  statLabel: {
    fontSize: 12,
    color: '#717171',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#484848',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#484848',
    marginTop: 15,
    marginBottom: 5,
  },
  emptySubText: {
    fontSize: 14,
    color: '#717171',
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#FF5A5F',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#484848',
  },
  closeButton: {
    padding: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#484848',
    marginBottom: 15,
  },
  sortOptions: {
    marginBottom: 15,
  },
  selectedSortOption: {
    backgroundColor: '#F7F7F7',
  },
  sortOptionText: {
    fontSize: 16,
    color: '#484848',
  },
  selectedSortOptionText: {
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#EBEBEB',
    marginVertical: 15,
  },
  filterOptions: {
    marginBottom: 15,
  },
  filterOptionText: {
    fontSize: 16,
    color: '#484848',
  },
  applyButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
}); 