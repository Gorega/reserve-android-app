import { Colors } from '@/constants/Colors';
import { useColorScheme } from './useColorScheme';

/**
 * Hook to get the theme color for a component
 * @param {object} props - Component props
 * @param {string} props.light - Light theme color
 * @param {string} props.dark - Dark theme color
 * @param {string} colorName - Color name in the Colors object
 * @returns {string} - Theme color
 */
export function useThemeColor(props, colorName) {
  const theme = useColorScheme();
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }
  
  return Colors[theme][colorName];
} 