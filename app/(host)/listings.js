import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getRequest, postRequest } from '../../utils/api';

const { width } = Dimensions.get('window');

export default function ListingsScreen() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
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
          property_type: item.property_type || 'apartment',
          created_at: item.created_at || new Date().toISOString()
        }));
        
        console.log('Formatted listings:', formattedListings);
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
      console.log(`Toggling status for listing ${listingId} from ${currentStatus} to ${!currentStatus}`);
      const response = await postRequest(`/api/hosts/listings/${listingId}/toggle-status`, {
        is_active: !currentStatus
      });
      
      if (response.status === 'success') {
        console.log('Status toggled successfully:', response.data);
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
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const searchContainerStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const searchBarStyle = {
    flex: 1,
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 40,
  };

  const listingHeaderStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  };

  const listingDetailsStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    marginBottom: 15,
  };

  const detailItemStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginRight: isRTL ? 0 : 15,
    marginLeft: isRTL ? 15 : 0,
  };

  const listingStatsStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const actionButtonsStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
  };

  const actionButtonStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  };

  const modalHeaderStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  };

  const sortOptionStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
  };

  const filterOptionStyle = {
    flexDirection: isRTL ? 'row-reverse' : 'row',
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
          <Text style={[styles.listingTitle, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>{item.title}</Text>
          <View style={[
            styles.statusBadge, 
            item.is_active ? styles.activeBadge : styles.inactiveBadge
          ]}>
            <Text style={styles.statusText}>
              {item.is_active ? t('listings.active') : t('listings.inactive')}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.listingLocation, { textAlign: isRTL ? 'right' : 'left' }]}>
          {item.neighborhood ? `${item.neighborhood}, ${item.city || ''}` : item.city || item.location || t('listings.noLocation')}
        </Text>
        
        <View style={listingDetailsStyle}>
          <View style={detailItemStyle}>
            <Ionicons name="bed-outline" size={16} color="#717171" />
            <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {t('listings.beds', { count: item.bedrooms || 0 })}
            </Text>
          </View>
          <View style={detailItemStyle}>
            <Ionicons name="water-outline" size={16} color="#717171" />
            <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {t('listings.baths', { count: item.bathrooms || 0 })}
            </Text>
          </View>
          <View style={detailItemStyle}>
            <Ionicons name="people-outline" size={16} color="#717171" />
            <Text style={[styles.detailText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {t('listings.fits', { count: item.max_guests || 0 })}
            </Text>
          </View>
        </View>
        
        <View style={listingStatsStyle}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>${item.price_per_night || item.price_per_day || 0}</Text>
            <Text style={styles.statLabel}>{t('listings.perNight')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(item.average_rating !== undefined && item.average_rating !== null && !isNaN(parseFloat(item.average_rating))) ? parseFloat(item.average_rating).toFixed(1) : '0.0'}</Text>
            <Text style={styles.statLabel}>{t('listings.rating')}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{item.total_bookings || 0}</Text>
            <Text style={styles.statLabel}>{t('listings.bookings')}</Text>
          </View>
        </View>
        
        <View style={actionButtonsStyle}>
          <TouchableOpacity 
            style={actionButtonStyle}
            onPress={() => router.push(`/listing/${item.id}`)}
          >
            <Ionicons name="eye-outline" size={18} color="#484848" />
            <Text style={[styles.actionButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {t('listings.view')}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={actionButtonStyle}
            onPress={() => router.push(`/edit-listing?id=${item.id}`)}
          >
            <Ionicons name="create-outline" size={18} color="#484848" />
            <Text style={[styles.actionButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {t('listings.edit')}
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
            <Text style={[styles.actionButtonText, { marginLeft: isRTL ? 0 : 5, marginRight: isRTL ? 5 : 0 }]}>
              {item.is_active ? t('listings.deactivate') : t('listings.activate')}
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
      <Text style={[styles.filterOptionText, { textAlign: isRTL ? 'right' : 'left' }]}>{label}</Text>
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
        <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
          {t('listings.yourListings')}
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
            style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} 
          />
          <TextInput
            style={[styles.searchInput, { textAlign: isRTL ? 'right' : 'left' }]}
            placeholder={t('listings.searchListings')}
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
          style={[styles.filterButton, { marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}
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
              <Text style={styles.emptyText}>{t('listings.noListingsFound')}</Text>
              <Text style={styles.emptySubText}>
                {searchQuery || !filterOptions.active || !filterOptions.inactive ? 
                  t('listings.tryAdjustingFilters') : 
                  t('listings.createFirstListing')}
              </Text>
              
              {!searchQuery && filterOptions.active && filterOptions.inactive ? (
                <TouchableOpacity 
                  style={styles.createButton}
                  onPress={() => router.push('/add-listing')}
                >
                  <Text style={styles.createButtonText}>{t('listings.createListing')}</Text>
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
              <Text style={[styles.modalTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('listings.sortAndFilter')}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setFilterModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#484848" />
              </TouchableOpacity>
            </View>
            
            <Text style={[styles.sectionTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('listings.sortBy')}
            </Text>
            <View style={styles.sortOptions}>
              {renderSortOption('newest', t('listings.newestFirst'))}
              {renderSortOption('oldest', t('listings.oldestFirst'))}
              {renderSortOption('price_high', t('listings.priceHighToLow'))}
              {renderSortOption('price_low', t('listings.priceLowToHigh'))}
              {renderSortOption('rating', t('listings.highestRated'))}
            </View>
            
            <View style={styles.divider} />
            
            <Text style={[styles.sectionTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('listings.listingStatus')}
            </Text>
            <View style={styles.filterOptions}>
              {renderFilterOption('active', t('listings.activeListings'))}
              {renderFilterOption('inactive', t('listings.inactiveListings'))}
            </View>
            
            <View style={styles.divider} />
            
            <Text style={[styles.sectionTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('listings.propertyType')}
            </Text>
            <View style={styles.filterOptions}>
              {renderFilterOption('apartment', t('listings.apartments'))}
              {renderFilterOption('house', t('listings.houses'))}
              {renderFilterOption('room', t('listings.privateRooms'))}
            </View>
            
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setFilterModalVisible(false)}
            >
              <Text style={styles.applyButtonText}>{t('listings.apply')}</Text>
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