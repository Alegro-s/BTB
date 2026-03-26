import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useShifts } from '../hooks/useShifts';
import { useLocation } from '../hooks/useLocation';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

export default function ShiftControl() {
  const { activeShift, loading, checkIn, checkOut, refetch } = useShifts();
  const { location, getCurrentLocation } = useLocation();
  const [actionLoading, setActionLoading] = useState(false);

  const handleCheckIn = async () => {
    if (!location) {
      Alert.alert('Ошибка', 'Не удалось определить местоположение');
      return;
    }

    Alert.alert(
      'Начать смену',
      `Вы собираетесь начать смену по адресу:\n${location.address}`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Начать',
          onPress: async () => {
            setActionLoading(true);
            try {
              await checkIn(location.address, location.latitude, location.longitude);
              Alert.alert('Успех', 'Смена начата');
              await refetch();
            } catch (error: any) {
              Alert.alert('Ошибка', error.message || 'Не удалось начать смену');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleCheckOut = async () => {
    Alert.alert(
      'Завершить смену',
      'Вы уверены, что хотите завершить смену?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Завершить',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(true);
            try {
              await checkOut();
              Alert.alert('Успех', 'Смена завершена');
              await refetch();
            } catch (error: any) {
              Alert.alert('Ошибка', error.message || 'Не удалось завершить смену');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '—';
    return format(new Date(dateString), 'HH:mm', { locale: ru });
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (activeShift && activeShift.status === 'checked_in') {
    return (
      <View style={styles.container}>
        <View style={styles.activeCard}>
          <Icon name="timer" size={30} color="#4CAF50" />
          <Text style={styles.activeTitle}>Смена активна</Text>
          <View style={styles.timeInfo}>
            <Text style={styles.timeLabel}>Начало:</Text>
            <Text style={styles.timeValue}>
              {formatTime(activeShift.check_in_time)}
            </Text>
          </View>
          <View style={styles.locationInfo}>
            <Icon name="location-on" size={16} color="#666" />
            <Text style={styles.locationText} numberOfLines={2}>
              {activeShift.location_address}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.checkOutButton}
            onPress={handleCheckOut}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Icon name="logout" size={20} color="#fff" />
                <Text style={styles.buttonText}>Завершить смену</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inactiveCard}>
        <Icon name="coffee" size={50} color="#ddd" />
        <Text style={styles.inactiveTitle}>Смена не начата</Text>
        <Text style={styles.inactiveSubtitle}>
          Нажмите кнопку ниже, чтобы начать рабочую смену
        </Text>
        <TouchableOpacity
          style={styles.checkInButton}
          onPress={handleCheckIn}
          disabled={actionLoading}
        >
          {actionLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Icon name="login" size={20} color="#fff" />
              <Text style={styles.buttonText}>Начать смену</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inactiveCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 10,
  },
  inactiveTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 15,
  },
  inactiveSubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  timeInfo: {
    flexDirection: 'row',
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  locationInfo: {
    flexDirection: 'row',
    marginTop: 15,
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    alignItems: 'center',
  },
  locationText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
  },
  checkInButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    width: '100%',
  },
  checkOutButton: {
    flexDirection: 'row',
    backgroundColor: '#f44336',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});