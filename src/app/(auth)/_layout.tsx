import { Stack } from 'expo-router';

/**
 * Authentication screens share a simple stack and intentionally have no
 * bottom tabs. Headers are hidden because each screen draws its own title.
 */
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
