import AppTabs from '@/components/app-tabs';

/**
 * Screens inside the (app) folder share the bottom tab bar.
 * The parentheses make this a "route group": it organises files without
 * adding a URL segment, so home.tsx is still reachable at /home.
 */
export default function AppLayout() {
  return <AppTabs />;
}
