import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { historySeed, profileDefaults } from '../data/dashboard';

const CropDataContext = createContext(null);

function readJSON(key, fallback) {
  if (typeof window === 'undefined') return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function CropDataProvider({ children }) {
  const [history, setHistory] = useState(() => readJSON('cropguard-history', historySeed));
  const [profile, setProfile] = useState(() => readJSON('cropguard-profile', profileDefaults));
  const [lastScan, setLastScan] = useState(() => readJSON('cropguard-last-scan', null));
  const [location, setLocation] = useState(() => readJSON('cropguard-location', {
    latitude: null, longitude: null, district: '', state: '', loading: false, error: null
  }));

  useEffect(() => {
    window.localStorage.setItem('cropguard-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    window.localStorage.setItem('cropguard-profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (lastScan) {
      window.localStorage.setItem('cropguard-last-scan', JSON.stringify(lastScan));
    }
  }, [lastScan]);
  
  useEffect(() => {
    window.localStorage.setItem('cropguard-location', JSON.stringify(location));
  }, [location]);

  const value = useMemo(() => {
    const saveScan = (scan) => {
      setLastScan(scan);
      setHistory((current) => {
        const next = [scan, ...current.filter((item) => item.id !== scan.id)];
        return next.slice(0, 30);
      });
    };

    const removeScan = (id) => {
      setHistory((current) => current.filter((item) => item.id !== id));
    };

    const resetHistory = () => setHistory(historySeed);

    const fetchLocation = () => {
      if (!navigator.geolocation) {
        setLocation((prev) => ({ ...prev, error: 'Geolocation is not supported by your browser' }));
        return;
      }

      setLocation((prev) => ({ ...prev, loading: true, error: null }));

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          try {
            // Reverse geocoding using free Nominatim API
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`);
            const data = await res.json();
            
            const address = data.address || {};
            const state = address.state || '';
            const district = address.state_district || address.county || address.city || address.town || '';

            setLocation({ latitude: lat, longitude: lon, district, state, loading: false, error: null });
          } catch {
            setLocation({ latitude: lat, longitude: lon, district: '', state: '', loading: false, error: 'Failed to fetch location name' });
          }
        },
        () => {
          setLocation((prev) => ({ ...prev, loading: false, error: 'Failed to get coordinates. Please allow location access.' }));
        }
      );
    };

    return {
      history,
      lastScan,
      profile,
      location,
      setProfile,
      saveScan,
      removeScan,
      resetHistory,
      fetchLocation,
    };
  }, [history, lastScan, profile, location]);

  return <CropDataContext.Provider value={value}>{children}</CropDataContext.Provider>;
}

export function useCropData() {
  const context = useContext(CropDataContext);
  if (!context) {
    throw new Error('useCropData must be used within a CropDataProvider');
  }

  return context;
}