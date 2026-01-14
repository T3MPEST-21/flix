import React from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';


const TAB_ICONS = {
  index: 'home',
  search: 'search',
  downloads: 'download',
  saved: 'bookmark',
  Profile: 'person',
} as const;

const TAB_LABELS = {
  index: 'Home',
  search: 'Search',
  downloads: 'Downloads',
  saved: 'Saved',
  Profile: 'Profile',
} as const;

type TabName = keyof typeof TAB_ICONS;

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };
        const isKnownTab = (name: string): name is TabName => name in TAB_ICONS;
        const iconName = isKnownTab(route.name) ? TAB_ICONS[route.name] : 'help';
        const label = isKnownTab(route.name) ? TAB_LABELS[route.name] : route.name;
        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            style={styles.tab}
            activeOpacity={0.8}
          >
            {isFocused ? (
              <LinearGradient
                colors={["#b993f7", "#5810deff"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.activeIconBg}
              >
                <Ionicons name={iconName} size={24} color="#fff" />
              </LinearGradient>
            ) : (
              <View style={styles.inactiveIconPlain}>
                <Ionicons name={iconName} size={24} color="#bdbdbd" />
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 5,
    left: 5,
    right: 5, 
    backgroundColor: '#1a0036', // very dark purple
    height: 52,
    borderTopWidth: 0,
    elevation: 10,
    paddingBottom: 5,
    paddingTop: 5,
    justifyContent: 'space-around',
    alignItems: 'center',
    borderRadius: 50,
    paddingHorizontal: 20,
    marginBottom: 3,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  activeIconBg: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  inactiveIconPlain: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  activeLabel: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  // inactiveLabel removed: no label for inactive
});
