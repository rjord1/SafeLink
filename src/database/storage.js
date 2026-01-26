/**
 * Storage Service
 * Handles AsyncStorage for simple key-value data
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  CURRENT_USER: '@safelink:current_user',
  USER_PREFERENCES: '@safelink:user_preferences',
  APP_SETTINGS: '@safelink:app_settings',
  LAST_SYNC: '@safelink:last_sync',
};

/**
 * Get a value from AsyncStorage
 */
export async function getStorageItem(key) {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Error getting ${key}:`, error);
    return null;
  }
}

/**
 * Set a value in AsyncStorage
 */
export async function setStorageItem(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error setting ${key}:`, error);
    return false;
  }
}

/**
 * Remove a value from AsyncStorage
 */
export async function removeStorageItem(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
    return false;
  }
}

/**
 * Clear all AsyncStorage data
 */
export async function clearStorage() {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    return false;
  }
}

// Convenience functions for common storage operations
export const storage = {
  // Current user
  getCurrentUser: () => getStorageItem(STORAGE_KEYS.CURRENT_USER),
  setCurrentUser: (user) => setStorageItem(STORAGE_KEYS.CURRENT_USER, user),
  clearCurrentUser: () => removeStorageItem(STORAGE_KEYS.CURRENT_USER),
  
  // User preferences
  getUserPreferences: () => getStorageItem(STORAGE_KEYS.USER_PREFERENCES),
  setUserPreferences: (prefs) => setStorageItem(STORAGE_KEYS.USER_PREFERENCES, prefs),
  
  // App settings
  getAppSettings: () => getStorageItem(STORAGE_KEYS.APP_SETTINGS),
  setAppSettings: (settings) => setStorageItem(STORAGE_KEYS.APP_SETTINGS, settings),
  
  // Last sync timestamp
  getLastSync: () => getStorageItem(STORAGE_KEYS.LAST_SYNC),
  setLastSync: (timestamp) => setStorageItem(STORAGE_KEYS.LAST_SYNC, timestamp),
};

export { STORAGE_KEYS };
