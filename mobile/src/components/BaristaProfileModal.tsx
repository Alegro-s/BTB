import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Barista } from '../types';
import { formatDistanceToNow, format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Props {
  visible: boolean;
  barista: Barista | null;
  onClose: () => void;
}

export default function BaristaProfileModal({ visible, barista, onClose }: Props) {
  if (!barista) return null;

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 1) {
      return formatDistanceToNow(date, { addSuffix: true, locale: ru });
    }
    return format(date, 'HH:mm', { locale: ru });
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.avatarContainer}>
              {barista.avatar_url ? (
                <Image source={{ uri: barista.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Icon name="local-cafe" size={50} color="#fff" />
                </View>
              )}
            </View>

            <Text style={styles.name}>{barista.full_name}</Text>
            <Text style={styles.position}>Профессиональный бариста</Text>

            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Icon name="work" size={20} color="#4CAF50" />
                <Text style={styles.infoText}>
                  Стаж: {barista.experience_years} {getYearsWord(barista.experience_years)}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="location-on" size={20} color="#4CAF50" />
                <Text style={styles.infoText} numberOfLines={2}>
                  {barista.address}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="schedule" size={20} color="#4CAF50" />
                <Text style={styles.infoText}>
                  Отметка: {formatTime(barista.last_seen)}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.infoText}>
                  Статус: Активен сейчас
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.actionButton}>
              <Icon name="chat" size={20} color="#fff" />
              <Text style={styles.actionButtonText}>Написать сообщение</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  function getYearsWord(years: number): string {
    const lastDigit = years % 10;
    const lastTwoDigits = years % 100;
    
    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'лет';
    if (lastDigit === 1) return 'год';
    if (lastDigit >= 2 && lastDigit <= 4) return 'года';
    return 'лет';
  }
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 5,
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: -40,
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#4CAF50',
  },
  avatarPlaceholder: {
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
  },
  position: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 15,
    marginTop: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 10,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
});