import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
<<<<<<< Updated upstream
import { SymbolView } from 'expo-symbols';
import { Pressable, useColorScheme, View, StyleSheet } from 'react-native';
=======
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
>>>>>>> Stashed changes

import { Brand, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { roleName } from '@/utils/domain';

export default function AppTabs() {
  const { user } = useAuth();
  const role = user ? roleName(user.role) : '';
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>Doctors</TabButton>
          </TabTrigger>
          {(role === 'doctor' || role === 'assistant') && (
            <TabTrigger name="profile" href="/profile" asChild>
              <TabButton>{role === 'doctor' ? 'Manage' : 'Doctors'}</TabButton>
            </TabTrigger>
          )}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const { ref: _ref, ...pressableProps } = props;
  return (
    <Pressable {...pressableProps} style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <View style={[styles.tabButtonView, isFocused && styles.selected]}>
        <Text style={[styles.tabContent, isFocused && styles.selectedText]}>{children}</Text>
      </View>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.tabBar}>
      <View style={styles.pill}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
<<<<<<< Updated upstream
  tabListContainer: {
=======
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  tabBar: {
>>>>>>> Stashed changes
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
  },
  pill: {
    width: '100%',
    maxWidth: 420,
    minHeight: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: '#fff',
    shadowColor: '#10201E',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    minWidth: 64,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonView: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 24,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    color: '#51625F',
    fontSize: 12,
    fontWeight: '600',
  },
  selectedText: { color: '#fff' },
  selected: {
    backgroundColor: Brand.primary,
  },
  pressed: {
    opacity: 0.72,
  },
});
