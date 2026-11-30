import { usePathname, type Href } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';

type TabIcon = ComponentProps<typeof SymbolView>['name'];

/** The seven main destinations. Names match the files in src/app/(app). */
const tabs: { name: string; href: Href; label: string; icon: TabIcon }[] = [
  {
    name: 'home',
    href: '/home',
    label: 'Home',
    icon: { ios: 'house.fill', android: 'home', web: 'home' },
  },
  {
    name: 'groups',
    href: '/groups',
    label: 'Groups',
    icon: { ios: 'person.3.fill', android: 'groups', web: 'groups' },
  },
  {
    name: 'expenses',
    href: '/expenses',
    label: 'Split',
    icon: { ios: 'receipt.fill', android: 'receipt_long', web: 'receipt_long' },
  },
  {
    name: 'balances',
    href: '/balances',
    label: 'Balances',
    icon: { ios: 'dollarsign.circle.fill', android: 'payments', web: 'payments' },
  },
  {
    name: 'explore',
    href: '/explore',
    label: 'Explore',
    icon: { ios: 'map.fill', android: 'explore', web: 'explore' },
  },
  {
    name: 'games',
    href: '/games',
    label: 'Games',
    icon: { ios: 'gamecontroller.fill', android: 'sports_esports', web: 'sports_esports' },
  },
  {
    name: 'profile',
    href: '/profile',
    label: 'Profile',
    icon: { ios: 'person.crop.circle.fill', android: 'person', web: 'person' },
  },
];

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();

  return (
    <Tabs>
      <TabSlot style={[styles.slot, { paddingBottom: 72 + insets.bottom }]} />
      <TabList style={[styles.tabList, { paddingBottom: Math.max(insets.bottom, FriendzySpacing.sm) }]}>
        {tabs.map((tab) => (
          <TabTrigger
            key={tab.name}
            name={tab.name}
            href={tab.href}
            accessibilityState={{ selected: pathname === tab.href }}
            asChild>
            <TabButton label={tab.label} icon={tab.icon} tabPath={tab.href as string} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<ComponentProps<typeof Pressable>, 'children'> & {
  children?: ReactNode;
  isFocused?: boolean;
  label: string;
  icon: TabIcon;
  /** Kept under a separate name so TabTrigger cannot overwrite it. */
  tabPath: string;
};

function TabButton({ isFocused, label, icon, tabPath, ...props }: TabButtonProps) {
  const pathname = usePathname();
  // Deriving focus from the URL keeps the active tab highlighted reliably on
  // all platforms, including a direct page load.
  const focused = Boolean(isFocused) || pathname === tabPath;
  const color = focused ? FriendzyColors.primaryDark : FriendzyColors.primary;

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      style={[styles.tabButton, focused && styles.activeTab]}>
      <SymbolView name={icon} size={22} tintColor={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
  },
  tabList: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: FriendzySpacing.sm,
    backgroundColor: FriendzyColors.white,
    borderTopWidth: 1,
    borderTopColor: FriendzyColors.border,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 48,
    borderRadius: FriendzyRadius.md,
  },
  activeTab: {
    backgroundColor: FriendzyColors.surface,
  },
  label: {
    fontSize: FriendzyFontSize.caption,
    fontWeight: FriendzyFontWeight.medium,
  },
});
