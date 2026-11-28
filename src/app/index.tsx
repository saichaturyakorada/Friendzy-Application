import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { FriendzySplash } from '@/components/splash/friendzy-splash';

/**
 * App entry point. For now: show the splash briefly, then open onboarding.
 * In Phase 2 this route will check the saved login session instead.
 */
export default function IndexScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 1600);

    return () => clearTimeout(timer);
  }, [router]);

  return <FriendzySplash />;
}
