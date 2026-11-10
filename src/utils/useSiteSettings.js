import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'tarang_site_settings';
const EVENT_NAME = 'tarang_site_settings_changed';

const DEFAULT_SETTINGS = {
  maintenanceMode: false,
  jerseyPurchase: true,
  eventRegistration: true,
  updatedAt: new Date().toISOString()
};

function readStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      maintenanceMode: Boolean(parsed.maintenanceMode),
      jerseyPurchase: parsed.jerseyPurchase !== false,
      eventRegistration: parsed.eventRegistration !== false,
      updatedAt: parsed.updatedAt || new Date().toISOString()
    };
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

function persistSettings(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: data }));
  } catch (e) {
    // Ignore storage quota errors
  }
}

export function useSiteSettings() {
  const [settings, setSettings] = useState(readStoredSettings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && data.settings) {
          const fresh = {
            maintenanceMode: Boolean(data.settings.maintenanceMode),
            jerseyPurchase: data.settings.jerseyPurchase !== false,
            eventRegistration: data.settings.eventRegistration !== false,
            updatedAt: data.settings.updatedAt || new Date().toISOString()
          };
          setSettings(fresh);
          persistSettings(fresh);
          return fresh;
        }
      }
    } catch (err) {
      // Offline / network failure -> retain cached settings
    }
    return null;
  }, []);

  useEffect(() => {
    fetchSettings();

    const handleSync = (e) => {
      if (e.detail) {
        setSettings(e.detail);
      } else {
        setSettings(readStoredSettings());
      }
    };

    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setSettings(readStoredSettings());
      }
    };

    window.addEventListener(EVENT_NAME, handleSync);
    window.addEventListener('storage', handleStorage);

    // Refresh when user switches back to the tab
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchSettings();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener(EVENT_NAME, handleSync);
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [fetchSettings]);

  const updateSetting = useCallback(async (key, value) => {
    setLoading(true);
    setError(null);

    const prev = { ...settings };
    const next = { ...prev, [key]: value, updatedAt: new Date().toISOString() };

    // Optimistic UI update
    setSettings(next);
    persistSettings(next);

    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value })
      });

      if (!res.ok) {
        throw new Error('Failed to update setting on server');
      }

      const data = await res.json();
      if (data && data.settings) {
        const serverUpdated = {
          maintenanceMode: Boolean(data.settings.maintenanceMode),
          jerseyPurchase: data.settings.jerseyPurchase !== false,
          eventRegistration: data.settings.eventRegistration !== false,
          updatedAt: data.settings.updatedAt
        };
        setSettings(serverUpdated);
        persistSettings(serverUpdated);
      }
    } catch (err) {
      console.warn('Could not sync setting to server, kept locally:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [settings]);

  return {
    settings,
    loading,
    error,
    updateSetting,
    refreshSettings: fetchSettings
  };
}
