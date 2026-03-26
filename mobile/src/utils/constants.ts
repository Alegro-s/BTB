export const APP_NAME = 'Barista Tracker';
export const APP_VERSION = '1.0.0';

export const COLORS = {
  primary: '#4CAF50',
  secondary: '#FF9800',
  danger: '#f44336',
  warning: '#ffc107',
  info: '#2196f3',
  success: '#4caf50',
  dark: '#333',
  light: '#f5f5f5',
  white: '#fff',
  black: '#000',
  gray: '#666',
  lightGray: '#999',
  border: '#e0e0e0',
};

export const SHIFT_DURATION_HOURS = 12;
export const LOCATION_UPDATE_INTERVAL = 30000; 
export const BARISTA_REFRESH_INTERVAL = 30000; 

export const MAP_CONFIG = {
  initialLatitude: 55.751244,
  initialLongitude: 37.618423,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  LAST_LOCATION: 'last_location',
};

export const API_ENDPOINTS = {
  AUTH: {
    TELEGRAM: '/auth/telegram',
    ME: '/auth/me',
  },
  USERS: {
    BASE: '/users',
    UPDATE: (id: string) => `/users/${id}`,
    AVATAR: (id: string) => `/users/${id}/avatar`,
  },
  LOCATIONS: {
    ACTIVE_BARISTAS: '/locations/active-baristas',
    UPDATE: '/locations/update',
  },
  SHIFTS: {
    CHECK_IN: '/shifts/check-in',
    CHECK_OUT: '/shifts/check-out',
    ACTIVE: '/shifts/active',
  },
};