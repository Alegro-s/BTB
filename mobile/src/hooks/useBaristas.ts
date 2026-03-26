import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { Barista } from '../types';

export const useBaristas = () => {
  const [baristas, setBaristas] = useState<Barista[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBaristas = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: supabaseError } = await supabase
        .rpc('get_active_baristas');
      
      if (supabaseError) throw supabaseError;
      
      setBaristas(data || []);
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки бариста');
      console.error('Failed to fetch baristas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBaristas();
    
    // Обновление каждые 30 секунд
    const interval = setInterval(fetchBaristas, 30000);
    
    return () => clearInterval(interval);
  }, [fetchBaristas]);

  return { baristas, loading, error, refetch: fetchBaristas };
};