// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'magnifyingglass': 'search',
  'heart': 'favorite',
  'calendar': 'event',
  'message': 'chat',
  'person': 'person',
  'star': 'star',
  'star.fill': 'star',
  'location': 'location-on',
  'plus': 'add',
  'minus': 'remove',
  'checkmark': 'check',
  'xmark': 'close',
  'photo': 'photo',
  'camera': 'camera-alt',
  'arrow.left': 'arrow-back',
  'arrow.right': 'arrow-forward',
  'filter': 'filter-list',
  'share': 'share',
};

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight,
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
} 