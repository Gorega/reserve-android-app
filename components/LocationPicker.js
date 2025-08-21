import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { translations, useLanguage } from '../utils/languageContext';

const LocationPicker = ({ 
  location = '', 
  onLocationSelect,
  onAddressChange = () => {} // Provide a default empty function
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [mapRegion, setMapRegion] = useState(null);
  const [markerCoordinate, setMarkerCoordinate] = useState(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const mapRef = useRef(null);
  const { language,isRTL } = useLanguage();
  // Initialize map with user's current location or default location
  useEffect(() => {
    // Extract address part from the location string if it contains coordinates
    if (location) {
      if (location.includes('|')) {
        const parts = location.split('|');
        const addressPart = parts[0];
        const coords = parts[1].split(',');
        
        if (coords.length === 2) {
          const lat = parseFloat(coords[0]);
          const lng = parseFloat(coords[1]);
          
          if (!isNaN(lat) && !isNaN(lng)) {
            setAddress(addressPart);
            setMarkerCoordinate({ latitude: lat, longitude: lng });
            setMapRegion({
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.005,
              longitudeDelta: 0.005
            });
            return;
          }
        }
      } else {
        // If location doesn't have coordinates, just use it as address
        setAddress(location);
      }
    }
    
    // Default to a central location if no coordinates are provided
    setMapRegion({
      latitude: 32.0853,  // Default to Jerusalem
      longitude: 34.7818,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05
    });
  }, [location]);

  // Get user's current location
  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(translations[language].static.permissionDenied, translations[language].static.permissionToAccessLocationWasDenied);
        setLoading(false);
        return;
      }
      
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      
      // Update map region and marker
      setMapRegion({
        latitude,
        longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005
      });
      setMarkerCoordinate({ latitude, longitude });
      
      // Try to get address from coordinates, but don't rely on it
      getAddressFromCoordinates(latitude, longitude);
      
      setLoading(false);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(translations[language].static.error, translations[language].static.failedToGetYourCurrentLocation);
      setLoading(false);
    }
  };

  // Safely get address from coordinates
  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      // First try with Expo Location
      const addressResponse = await Location.reverseGeocodeAsync({ 
        latitude, 
        longitude 
      }, { useGoogleMaps: false });
      
      if (addressResponse && addressResponse.length > 0) {
        const addressObj = addressResponse[0];
        const formattedAddress = formatAddress(addressObj);
        setAddress(formattedAddress);
        return;
      }
    } catch (error) {
      console.error('Error getting address:', error);
    }
    
    // If we get here, the first attempt failed - try a different approach
    try {
      // Add a user agent header to prevent HTML responses
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'ReserveApp/1.0',
            'Accept': 'application/json'
          }
        }
      );
      
      // Check if the response is valid JSON
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        
        if (data && data.display_name) {
          setAddress(data.display_name);
          return;
        }
      } else {
        // If not JSON, use a fallback approach
      }
    } catch (error) {
      console.error('Error with OpenStreetMap:', error);
    }
    
    // Final fallback
    setAddress(`${translations[language].static.locationAt} ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
  };

  // Format address from geocode response
  const formatAddress = (addressObj) => {
    try {
      // Create an array of address components that exist
      const addressComponents = [
        addressObj.name,
        addressObj.street,
        addressObj.district,
        addressObj.city,
        addressObj.region,
        addressObj.country
      ].filter(Boolean);
      
      // If we have components, join them with commas
      if (addressComponents.length > 0) {
        return addressComponents.join(', ');
      }
    } catch (error) {
      console.error('Error formatting address:', error);
    }
    
    // Fallback if no components are available
    return translations[language].static.selectedLocation;
  };

  // Handle map press to place marker
  const handleMapPress = async (event) => {
    const { coordinate } = event.nativeEvent;
    setMarkerCoordinate(coordinate);
    
    try {
      setLoading(true);
      
      // Try to get address from coordinates, but don't rely on it
      await getAddressFromCoordinates(coordinate.latitude, coordinate.longitude);
      
      setLoading(false);
    } catch (error) {
      console.error('Error handling map press:', error);
      setLoading(false);
    }
  };

  // Search for address
  const searchAddress = async () => {
    if (!address.trim()) {
      Alert.alert(translations[language].static.error, translations[language].static.pleaseEnterAnAddressToSearch);
      return;
    }
    
    try {
      setLoading(true);
      
      try {
        const geocodeResult = await Location.geocodeAsync(address);
        if (geocodeResult && geocodeResult.length > 0) {
          const { latitude, longitude } = geocodeResult[0];
          
          // Update map region and marker
          setMapRegion({
            latitude,
            longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005
          });
          setMarkerCoordinate({ latitude, longitude });
          
          // Animate map to new location
          mapRef.current?.animateToRegion({
            latitude,
            longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005
          });

          // Try to get a more detailed address from the coordinates
          await getAddressFromCoordinates(latitude, longitude);
        } else {
          Alert.alert(translations[language].static.notFound, translations[language].static.couldNotFindTheSpecifiedAddress);
        }
      } catch (error) {
        console.error('Error geocoding address:', error);
        Alert.alert(translations[language].static.error, translations[language].static.couldNotSearchForThisAddress);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error searching address:', error);
      Alert.alert(translations[language].static.error, translations[language].static.failedToSearchForAddress);
      setLoading(false);
    }
  };

  // Confirm location selection
  const confirmLocation = () => {
    if (!markerCoordinate) {
      Alert.alert(translations[language].static.missingInformation, translations[language].static.pleaseSelectALocationOnTheMap);
      return;
    }
    
    // Ensure coordinates are valid numbers
    const latitude = parseFloat(markerCoordinate.latitude);
    const longitude = parseFloat(markerCoordinate.longitude);
    
    if (isNaN(latitude) || isNaN(longitude) || 
        latitude < -90 || latitude > 90 || 
        longitude < -180 || longitude > 180) {
      Alert.alert(translations[language].static.invalidCoordinates, translations[language].static.theSelectedLocationHasInvalidCoordinatesPleaseTryAgain);
      return;
    }
    
    // Format the location string with address and coordinates
    // Make sure the pipe character is included to separate address and coordinates
    const addressPart = address || `${translations[language].static.locationAt} ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    
    // Create a coordinates object with numeric values
    const coordinates = {
      latitude: latitude,
      longitude: longitude
    };
    
    // Pass back the coordinates
    onLocationSelect(addressPart, coordinates);
    
    // If onAddressChange is provided, call it
    if (typeof onAddressChange === 'function') {
      onAddressChange(addressPart);
    }
    
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.mapButtonFull}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="map-outline" size={24} color="#FF5A5F" style={styles.mapIcon} />
        <Text style={styles.mapButtonText}>{translations[language].static.selectLocationOnMap}</Text>
      </TouchableOpacity>
      
      {markerCoordinate && (
        <Text style={styles.coordinatesText}>
          {translations[language].static.coordinates}: {markerCoordinate.latitude.toFixed(6)}, {markerCoordinate.longitude.toFixed(6)}
        </Text>
      )}
      
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.searchBar}>
            <TextInput
              style={styles.searchInput}
              value={address}
              onChangeText={setAddress}
              placeholder={translations[language].static.searchForALocation}
              placeholderTextColor="#BBBBBB"
            />
            
            <TouchableOpacity
              style={styles.searchButton}
              onPress={searchAddress}
            >
              <Ionicons name="search" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF5A5F" />
            </View>
          )}
          
          {mapRegion && (
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={mapRegion}
              onPress={handleMapPress}
            >
              {markerCoordinate && (
                <Marker
                  coordinate={markerCoordinate}
                  title="Selected Location"
                  description={address}
                  draggable
                  onDragEnd={(e) => handleMapPress(e)}
                />
              )}
            </MapView>
          )}
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.currentLocationButton}
              onPress={getCurrentLocation}
            >
              <Ionicons name="locate" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={confirmLocation}
            >
              <Text style={styles.confirmButtonText}>{translations[language].static.confirmLocation}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="#484848" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#484848',
  },
  mapButton: {
    marginLeft: 10,
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    padding: 12,
  },
  mapButtonFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
  },
  mapIcon: {
    marginRight: 10,
  },
  mapButtonText: {
    fontSize: 16,
    color: '#484848',
  },
  coordinatesText: {
    fontSize: 12,
    color: '#717171',
    marginTop: 5,
    fontStyle: 'italic',
  },
  modalContainer: {
    flex: 1,
    position: 'relative',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EBEBEB',
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    color: '#484848',
    marginRight: 10,
  },
  searchButton: {
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    padding: 10,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    zIndex: 2,
  },
  map: {
    flex: 1,
    width: '100%',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EBEBEB',
  },
  currentLocationButton: {
    backgroundColor: '#4A89F3',
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#FF5A5F',
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 10,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  cancelButton: {
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LocationPicker; 