import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Text,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useBaristas } from '../hooks/useBaristas';
import BaristaProfileModal from '../components/BaristaProfileModal';
import { Barista } from '../types';

const { width, height } = Dimensions.get('window');

// HTML для отображения карты Leaflet с OpenStreetMap
const getMapHTML = (initialLat: number, initialLng: number): string => {
  return `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
    <title>Barista Map</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <style>
        body { margin: 0; padding: 0; }
        #map { width: 100vw; height: 100vh; }
        .custom-marker {
            background: #4CAF50;
            border: 2px solid white;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .custom-marker span {
            color: white;
            font-size: 16px;
        }
        .user-marker {
            background: #2196F3;
            border: 2px solid white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
        }
    </style>
</head>
<body>
    <div id="map"></div>
    <script>
        var map = L.map('map').setView([${initialLat}, ${initialLng}], 14);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        
        var markers = {};
        var userMarker = null;
        
        window.updateBaristas = function(baristas) {
            Object.keys(markers).forEach(function(id) {
                map.removeLayer(markers[id]);
                delete markers[id];
            });
            
            baristas.forEach(function(barista) {
                var customIcon = L.divIcon({
                    html: '<div class="custom-marker"><span>☕</span></div>',
                    className: 'custom-div-icon',
                    iconSize: [30, 30],
                    popupAnchor: [0, -15]
                });
                
                var marker = L.marker([barista.latitude, barista.longitude], {
                    icon: customIcon
                }).addTo(map);
                
                marker.on('click', function() {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'barista_click',
                        data: barista
                    }));
                });
                
                markers[barista.user_id] = marker;
            });
        };
        
        window.updateUserLocation = function(lat, lng) {
            if (userMarker) {
                map.removeLayer(userMarker);
            }
            
            var userIcon = L.divIcon({
                html: '<div class="user-marker"></div>',
                className: 'user-icon',
                iconSize: [20, 20]
            });
            
            userMarker = L.marker([lat, lng], {
                icon: userIcon
            }).addTo(map);
            
            map.setView([lat, lng], 14);
        };
        
        window.centerOnUser = function(lat, lng) {
            map.setView([lat, lng], 14);
        };
        
        window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'ready'
        }));
    </script>
</body>
</html>
  `;
};

const MapScreen: React.FC = () => {
  const [region, setRegion] = useState({
    latitude: 55.751244,
    longitude: 37.618423,
  });
  const [selectedBarista, setSelectedBarista] = useState<Barista | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [webViewReady, setWebViewReady] = useState(false);
  const [mapHTML, setMapHTML] = useState('');
  const { baristas, loading, error, refetch } = useBaristas();
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Ошибка', 'Нет доступа к геолокации');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setUserLocation({ latitude, longitude });
      setRegion({ latitude, longitude });
      setMapHTML(getMapHTML(latitude, longitude));
    })();
  }, []);

  useEffect(() => {
    if (webViewReady && baristas.length > 0 && webViewRef.current) {
      const baristasData = baristas.map((barista: Barista) => ({
        user_id: barista.user_id,
        full_name: barista.full_name,
        avatar_url: barista.avatar_url,
        experience_years: barista.experience_years,
        latitude: barista.latitude,
        longitude: barista.longitude,
        address: barista.address,
        last_seen: barista.last_seen,
      }));
      
      webViewRef.current.injectJavaScript(`
        window.updateBaristas(${JSON.stringify(baristasData)});
        true;
      `);
    }
  }, [webViewReady, baristas]);

  useEffect(() => {
    if (webViewReady && userLocation && webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        window.updateUserLocation(${userLocation.latitude}, ${userLocation.longitude});
        true;
      `);
    }
  }, [webViewReady, userLocation]);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'barista_click') {
        setSelectedBarista(data.data);
        setModalVisible(true);
      } else if (data.type === 'ready') {
        setWebViewReady(true);
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  };

  const centerOnUser = () => {
    if (userLocation && webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        window.centerOnUser(${userLocation.latitude}, ${userLocation.longitude});
        true;
      `);
    }
  };

  if (loading && baristas.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="error-outline" size={50} color="#f44336" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryButtonText}>Повторить</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!mapHTML) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Загрузка карты...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: mapHTML }}
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        onMessage={handleMessage}
        originWhitelist={['*']}
      />

      <TouchableOpacity style={styles.locationButton} onPress={centerOnUser}>
        <Icon name="my-location" size={24} color="#4CAF50" />
      </TouchableOpacity>

      <BaristaProfileModal
        visible={modalVisible}
        barista={selectedBarista}
        onClose={() => setModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  locationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: 'white',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MapScreen;