import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import translations, { getText } from '../utils/translations';

// Create the language context
const LanguageContext = createContext();

// Language options
export const LANGUAGES = {
  ar: {
    code: 'ar',
    name: 'العربية',
    isRTL: true,
  },
  en: {
    code: 'en',
    name: 'English',
    isRTL: false,
  },
  he: {
    code: 'he',
    name: 'עברית',
    isRTL: true,
  },
};

// Default language
const DEFAULT_LANGUAGE = LANGUAGES.ar;

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved language on app start
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguageCode = await AsyncStorage.getItem('language');
        if (savedLanguageCode && LANGUAGES[savedLanguageCode]) {
          setLanguage(LANGUAGES[savedLanguageCode]);
        }
      } catch (error) {
        console.error('Failed to load language setting:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguage();
  }, []);

  // Change language function
  const changeLanguage = async (languageCode) => {
    try {
      if (LANGUAGES[languageCode]) {
        setLanguage(LANGUAGES[languageCode]);
        await AsyncStorage.setItem('language', languageCode);
        await AsyncStorage.setItem('isRTL', LANGUAGES[languageCode].isRTL ? 'true' : 'false');
        
        // Handle RTL layout
        // Note: This approach has limitations and may require app restart
        // For a complete solution, consider using a library like react-native-localize
        try {
          I18nManager.allowRTL(LANGUAGES[languageCode].isRTL);
          I18nManager.forceRTL(LANGUAGES[languageCode].isRTL);
          
          // If RTL setting changed, we should ideally reload the app
          if (I18nManager.isRTL !== LANGUAGES[languageCode].isRTL) {
            console.log('RTL direction changed - app should reload');
            // In a real app, you might want to reload the app here
            // RNRestart.Restart();
          }
        } catch (rtlError) {
          console.error('Failed to set RTL direction:', rtlError);
        }
      }
    } catch (error) {
      console.error('Failed to save language setting:', error);
    }
  };

  // Translation function
  const t = (key, params = {}) => {
    return getText(key, language.code, params);
  };

  // Context value
  const contextValue = {
    language,
    isRTL: language.isRTL,
    changeLanguage,
    isLoading,
    t,
    translations
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

// Custom hook for using the language context
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
} 