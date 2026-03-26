import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../hooks/useAuth';

export default function AuthScreen() {
  const { login, loading, error } = useAuth();
  const [telegramAuth, setTelegramAuth] = useState(false);

  // Для демонстрации используем простую авторизацию
  // В реальном проекте нужно интегрировать Telegram WebApp SDK

  const handleDemoLogin = async () => {
    try {
      // Демо-логин для тестирования
      const demoTelegramId = Math.floor(Math.random() * 1000000);
      await login(demoTelegramId, {
        full_name: 'Тестовый Пользователь',
      });
    } catch (err: any) {
      Alert.alert('Ошибка', err.message || 'Не удалось войти');
    }
  };

  const handleBaristaLogin = async () => {
    try {
      await login(123456, {
        full_name: 'Анна Бариста',
        role: 'barista',
      });
    } catch (err: any) {
      Alert.alert('Ошибка', err.message || 'Не удалось войти');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          defaultSource={require('../../assets/icon.png')}
        />
        <Text style={styles.title}>Barista Tracker</Text>
        <Text style={styles.subtitle}>Найди своего любимого бариста</Text>
      </View>

      <View style={styles.form}>
        {error && (
          <View style={styles.errorContainer}>
            <Icon name="error-outline" size={20} color="#f44336" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.loginButton} onPress={handleDemoLogin}>
          <Icon name="person" size={24} color="#fff" />
          <Text style={styles.loginButtonText}>Войти как пользователь</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.loginButton, styles.baristaButton]}
          onPress={handleBaristaLogin}
        >
          <Icon name="local-cafe" size={24} color="#fff" />
          <Text style={styles.loginButtonText}>Войти как бариста</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>или</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.telegramButton}>
          <Icon name="send" size={24} color="#0088cc" />
          <Text style={styles.telegramButtonText}>Войти через Telegram</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Войдите, чтобы отслеживать любимых бариста и отмечать смены
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    marginLeft: 8,
    color: '#f44336',
    fontSize: 14,
    flex: 1,
  },
  loginButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  baristaButton: {
    backgroundColor: '#FF9800',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  dividerText: {
    marginHorizontal: 10,
    color: '#999',
    fontSize: 12,
  },
  telegramButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#0088cc',
  },
  telegramButtonText: {
    color: '#0088cc',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});