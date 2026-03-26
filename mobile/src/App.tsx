import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { supabase } from './services/supabase';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [baristas, setBaristas] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBaristas();
  }, []);

  const loadBaristas = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.rpc('get_active_baristas');
      if (error) throw error;
      setBaristas(data || []);
    } catch (err: any) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Загрузка...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>☕ Barista Tracker</Text>
        <Text style={styles.subtitle}>Найди своего любимого бариста</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>Активные бариста:</Text>
        
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Ошибка: {error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadBaristas}>
              <Text style={styles.retryButtonText}>Повторить</Text>
            </TouchableOpacity>
          </View>
        )}

        {baristas.length === 0 && !error && (
          <Text style={styles.emptyText}>Нет активных бариста</Text>
        )}

        {baristas.map((barista, index) => (
          <View key={barista.user_id || index} style={styles.baristaCard}>
            <Text style={styles.baristaName}>{barista.full_name}</Text>
            <Text style={styles.baristaInfo}>⭐ Стаж: {barista.experience_years} лет</Text>
            <Text style={styles.baristaInfo}>📍 {barista.address}</Text>
            <Text style={styles.baristaTime}>
              🕐 Отметка: {new Date(barista.last_seen).toLocaleTimeString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#4CAF50',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  baristaCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  baristaName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  baristaInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  baristaTime: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    marginBottom: 10,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
});