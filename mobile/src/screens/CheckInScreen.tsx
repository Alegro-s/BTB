import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  RefreshControl,
} from 'react-native';
import ShiftControl from '../components/ShiftControl';
import { useAuth } from '../hooks/useAuth';

export default function CheckInScreen() {
  const { user } = useAuth();

  if (!user || user.role !== 'barista') {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.noAccessText}>
          Только бариста могут отмечать смены
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Управление сменой</Text>
        <Text style={styles.subtitle}>
          Отмечайте начало и конец рабочего дня
        </Text>
      </View>

      <ShiftControl />

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Информация</Text>
        <Text style={styles.infoText}>
          • Ваше местоположение автоматически определяется при начале смены{'\n'}
          • Клиенты смогут найти вас на карте после начала смены{'\n'}
          • Смена автоматически завершится через 12 часов{'\n'}
          • Вы всегда можете завершить смену досрочно
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    paddingBottom: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  noAccessText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});