import React from 'react';
import { Text } from 'react-native';

import { useLanguage } from '@/context/LanguageContext';
import { useThemeColor } from '@/hooks/useThemeColor';

export function ThemedText(props) {
  const { style, lightColor, darkColor, ...otherProps } = props;
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const { isRTL } = useLanguage();

  return (
    <Text 
      style={[
        { 
          color,
          writingDirection: isRTL ? 'rtl' : 'ltr',
          textAlign: isRTL ? 'right' : 'left',
        }, 
        style
      ]} 
      {...otherProps} 
    />
  );
} 