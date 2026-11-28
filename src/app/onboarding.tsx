import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FriendzyColors,
  FriendzyFontWeight,
  FriendzyFontSize,
  FriendzyRadius,
  FriendzySpacing,
} from '@/constants/friendzy-theme';
import { FriendzyButton } from '@/components/ui/button';
import { FriendzyCard } from '@/components/ui/card';

// Sample content for the UI phase. No app data is involved yet.
const slides = [
  {
    title: 'Your people, one place',
    description: 'Create a private group for your friends and keep every plan together.',
  },
  {
    title: 'Plan something fun',
    description: 'Vote on outings, discover new places and decide together in seconds.',
  },
  {
    title: 'Split the bill fairly',
    description: 'Track group expenses and see who owes whom without the awkward maths.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [slideIndex, setSlideIndex] = useState(0);

  const slide = slides[slideIndex];
  const isLastSlide = slideIndex === slides.length - 1;

  function handleNext() {
    if (isLastSlide) {
      router.replace('/login');
      return;
    }
    setSlideIndex(slideIndex + 1);
  }

  function handleSkip() {
    router.replace('/login');
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.brand}>FRIENDZY</Text>

      <FriendzyCard style={styles.card}>
        <View style={styles.illustration}>
          <Text style={styles.illustrationText}>{slideIndex + 1}</Text>
        </View>

        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>

        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === slideIndex && styles.activeDot]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <FriendzyButton
            label={isLastSlide ? 'Get started' : 'Next'}
            onPress={handleNext}
            fullWidth
          />
          <FriendzyButton label="Skip" onPress={handleSkip} variant="ghost" fullWidth />
        </View>
      </FriendzyCard>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FriendzyColors.background,
    paddingHorizontal: FriendzySpacing.lg,
    paddingTop: FriendzySpacing.xl,
  },
  brand: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.body,
    fontWeight: FriendzyFontWeight.bold,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: FriendzySpacing.xxl,
  },
  card: {
    flexGrow: 0,
    gap: FriendzySpacing.md,
    padding: FriendzySpacing.xxl,
  },
  illustration: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderRadius: FriendzyRadius.xl,
    backgroundColor: FriendzyColors.primarySoft,
    marginBottom: FriendzySpacing.md,
  },
  illustrationText: {
    color: FriendzyColors.primary,
    fontSize: FriendzyFontSize.display,
    fontWeight: FriendzyFontWeight.bold,
  },
  title: {
    color: FriendzyColors.text,
    fontSize: FriendzyFontSize.title,
    fontWeight: FriendzyFontWeight.semibold,
    textAlign: 'center',
  },
  description: {
    color: FriendzyColors.textSecondary,
    fontSize: FriendzyFontSize.bodyLarge,
    textAlign: 'center',
    lineHeight: 24,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: FriendzySpacing.sm,
    marginVertical: FriendzySpacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: FriendzyRadius.pill,
    backgroundColor: FriendzyColors.border,
  },
  activeDot: {
    width: 20,
    backgroundColor: FriendzyColors.primary,
  },
  actions: {
    gap: FriendzySpacing.sm,
  },
});
