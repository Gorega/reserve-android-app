import * as SecureStore from "expo-secure-store";

export const saveToken = async (key, value) => {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    throw error;
  }
};

export const getToken = async (key) => {
  try {
    const result = await SecureStore.getItemAsync(key);
    return result;
  } catch (error) {
    throw error;
  }
};

export const deleteToken = async (key) => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    throw error;
  }
};

// User-specific storage (keeping for backward compatibility)
export const saveUserData = async (userId, key, value) => {
  try {
    const userKey = `user_${userId}_${key}`;
    await SecureStore.setItemAsync(userKey, value);
  } catch (error) {
    throw error;
  }
};

export const getUserData = async (userId, key) => {
  try {
    const userKey = `user_${userId}_${key}`;
    const result = await SecureStore.getItemAsync(userKey);
    return result;
  } catch (error) {
    throw error;
  }
};

export const deleteUserData = async (userId, key) => {
  try {
    const userKey = `user_${userId}_${key}`;
    await SecureStore.deleteItemAsync(userKey);
  } catch (error) {
    throw error;
  }
};