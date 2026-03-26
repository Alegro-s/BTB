import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { Shift } from '../types';

export const useShifts = () => {
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchActiveShift = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const shift = await api.getActiveShift();
      setActiveShift(shift);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка загрузки смены');
    } finally {
      setLoading(false);
    }
  }, []);

  const checkIn = useCallback(async (address: string, latitude: number, longitude: number) => {
    try {
      setError(null);
      const result = await api.checkIn(address, latitude, longitude);
      await fetchActiveShift();
      return result;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка начала смены');
      throw err;
    }
  }, [fetchActiveShift]);

  const checkOut = useCallback(async () => {
    try {
      setError(null);
      const result = await api.checkOut();
      await fetchActiveShift();
      return result;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка завершения смены');
      throw err;
    }
  }, [fetchActiveShift]);

  useEffect(() => {
    fetchActiveShift();
  }, [fetchActiveShift]);

  return {
    activeShift,
    loading,
    error,
    checkIn,
    checkOut,
    refetch: fetchActiveShift,
  };
};