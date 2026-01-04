import * as Location from 'expo-location';

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
}

export async function getCurrentLocation(): Promise<LocationData> {
  try {
    // Request permissions
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission denied');
    }

    // Get current location
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    // Reverse geocode to get address
    let address = 'Unknown location';
    try {
      const [reverseGeocode] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (reverseGeocode) {
        address = [
          reverseGeocode.street,
          reverseGeocode.city,
          reverseGeocode.region,
          reverseGeocode.country,
        ]
          .filter(Boolean)
          .join(', ');
      }
    } catch (error) {
      console.log('Reverse geocoding failed:', error);
    }

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      address,
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get location');
  }
}

