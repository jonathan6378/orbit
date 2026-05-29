/**
 * Custom Tab Bar Icons
 * 
 * Premium, minimal icon design
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '@/hooks/useTheme';

interface TabIconProps {
  name: 'home' | 'camera' | 'friends' | 'themes' | 'profile';
  color: string;
  focused: boolean;
  isCenter?: boolean;
}

export function TabIcon({ name, color, focused, isCenter }: TabIconProps) {
  const { colors } = useTheme();
  const size = isCenter ? 28 : 22;

  const icons: Record<string, React.ReactNode> = {
    home: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M3 9.5L12 3L21 9.5V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9.5Z"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.1 : 0}
        />
        <Path
          d="M9 22V12H15V22"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    ),
    camera: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle
          cx="12"
          cy="12"
          r="10"
          stroke={color}
          strokeWidth={focused ? 2.5 : 2}
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.15 : 0}
        />
        <Circle
          cx="12"
          cy="12"
          r="4"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.3 : 0}
        />
      </Svg>
    ),
    friends: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle
          cx="9"
          cy="7"
          r="4"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.1 : 0}
        />
        <Path
          d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    ),
    themes: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M4 4H10V10H4V4Z"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.1 : 0}
        />
        <Path
          d="M14 4H20V10H14V4Z"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.15 : 0}
        />
        <Path
          d="M4 14H10V20H4V14Z"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.15 : 0}
        />
        <Path
          d="M14 14H20V20H14V14Z"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.1 : 0}
        />
      </Svg>
    ),
    profile: (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle
          cx="12"
          cy="8"
          r="5"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          fill={focused ? color : 'none'}
          fillOpacity={focused ? 0.1 : 0}
        />
        <Path
          d="M20 21C20 17.134 16.418 14 12 14C7.582 14 4 17.134 4 21"
          stroke={color}
          strokeWidth={focused ? 2 : 1.5}
          strokeLinecap="round"
        />
      </Svg>
    ),
  };

  if (isCenter) {
    return (
      <View style={[styles.centerTab, { backgroundColor: colors.text }]}>
        <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="10" stroke="#FFF" strokeWidth={2} />
          <Circle cx="12" cy="12" r="4" fill="#FFF" />
        </Svg>
      </View>
    );
  }

  return <View>{icons[name]}</View>;
}

const styles = StyleSheet.create({
  centerTab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
});
