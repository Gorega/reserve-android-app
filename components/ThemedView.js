import React from 'react';
import { View } from 'react-native';

import { useLanguage } from '@/context/LanguageContext';
import { useThemeColor } from '@/hooks/useThemeColor';

export function ThemedView(props) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');
  const { isRTL } = useLanguage();

  return (
    <View 
      style={[
        { 
          backgroundColor,
          direction: isRTL ? 'rtl' : 'ltr',
        }, 
        style
      ]} 
      {...otherProps} 
    />
  );
} 