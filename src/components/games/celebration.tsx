import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { FriendzyColors, FriendzyRadius } from '@/constants/friendzy-theme';

const CONFETTI_COLORS = [
  FriendzyColors.primary,
  FriendzyColors.lavender,
  FriendzyColors.success,
  FriendzyColors.warning,
  FriendzyColors.primaryDark,
];

type CelebrationProps = {
  /** Increase this number to replay the burst. */
  burstId: number;
};

/** A short, local confetti pop for streaks and milestones. */
export default function Celebration({ burstId }: CelebrationProps) {
  const animations = useRef(
    Array.from({ length: 14 }, () => ({
      move: new Animated.Value(0),
      // Hidden until a streak triggers a burst (burstId 0 means "never yet").
      fade: new Animated.Value(0),
    })),
  ).current;

  const pieces = useMemo(
    () =>
      animations.map((_, index) => {
        const angle = (Math.PI * 2 * index) / animations.length + Math.random() * 0.4;
        const distance = 70 + Math.random() * 70;
        return {
          color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size: 7 + Math.round(Math.random() * 6),
          delay: Math.random() * 90,
        };
      }),
    [animations, burstId],
  );

  useEffect(() => {
    if (burstId === 0) return;

    animations.forEach((item, index) => {
      item.move.setValue(0);
      item.fade.setValue(1);
      const piece = pieces[index];

      Animated.parallel([
        Animated.timing(item.move, {
          toValue: 1,
          duration: 650,
          delay: piece.delay,
          useNativeDriver: false,
        }),
        Animated.timing(item.fade, {
          toValue: 0,
          duration: 650,
          delay: piece.delay,
          useNativeDriver: false,
        }),
      ]).start();
    });
  }, [animations, burstId, pieces]);

  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none" accessibilityElementsHidden>
      {pieces.map((piece, index) => {
        const animated = animations[index];
        const translateX = animated.move.interpolate({ inputRange: [0, 1], outputRange: [0, piece.x] });
        const translateY = animated.move.interpolate({ inputRange: [0, 1], outputRange: [0, piece.y] });

        return (
          <Animated.View
            key={index}
            style={[
              styles.piece,
              {
                width: piece.size,
                height: piece.size,
                borderRadius: FriendzyRadius.sm,
                backgroundColor: piece.color ?? FriendzyColors.primary,
                opacity: animated.fade,
                transform: [{ translateX }, { translateY }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  piece: {
    position: 'absolute',
  },
});
