import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert, Platform } from 'react-native';

interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

export const useLocation = () => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [permission, setPermission] = useState(false);

  const getAddressFromCoords = async (latitude: number, longitude: number): Promise<string> => {
    try {
      const response = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (response[0]) {
        const addr = response[0];
        return `${addr.street || ''} ${addr.streetNumber || ''}, ${addr.city || ''}`.trim();
      }
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    } catch (err) {
      console.error('Reverse geocoding error:', err);
      return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }
  };

  const getCurrentLocation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Нет доступа к геолокации');
        setPermission(false);
        return null;
      }
      setPermission(true);

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = currentLocation.coords;
      const address = await getAddressFromCoords(latitude, longitude);

      const locationData = { latitude, longitude, address };
      setLocation(locationData);
      return locationData;
    } catch (err: any) {
      setError(err.message || 'Ошибка получения местоположения');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  return {
    location,
    error,
    loading,
    permission,
    getCurrentLocation,
  };
};