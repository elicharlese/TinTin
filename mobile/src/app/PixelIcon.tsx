import React, { useEffect, useRef } from 'react';
import { Animated, Image, TouchableOpacity } from 'react-native';
import { PixelIconProps, pixelAnimations, shouldReduceMotion } from '@tintin/shared-lib';

export const PixelIcon: React.FC<PixelIconProps> = ({
  src,
  alt,
  state: initialState = 'idle',
  size = 24,
  className,
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [currentState, setCurrentState] = React.useState(initialState);

  const reduceMotion = shouldReduceMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const animation = pixelAnimations[currentState];
    const duration = parseInt(animation.duration);

    // Reset animation
    animatedValue.setValue(0);

    if (animation.iteration === 'infinite') {
      Animated.loop(
        Animated.timing(animatedValue, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        })
      ).start();
    } else {
      Animated.timing(animatedValue, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }).start(() => {
        // Reset to idle after one-shot animations
        if (currentState === 'active' || currentState === 'success' || currentState === 'error') {
          setTimeout(() => setCurrentState('idle'), 200);
        }
      });
    }
  }, [currentState, reduceMotion]);

  const getTransform = () => {
    switch (currentState) {
      case 'idle':
      case 'hover':
        return {
          translateY: animatedValue.interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: [0, -2, 0, -1, 0],
          }),
        };
      case 'active':
        return {
          scale: animatedValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 0.9, 1],
          }),
        };
      case 'loading':
        return {
          rotate: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '360deg'],
          }),
        };
      case 'success':
        return {
          scale: animatedValue.interpolate({
            inputRange: [0, 0.5, 1],
            outputRange: [1, 1.2, 1],
          }),
        };
      case 'error':
        return {
          translateX: animatedValue.interpolate({
            inputRange: [0, 0.25, 0.5, 0.75, 1],
            outputRange: [0, -3, 3, -3, 0],
          }),
        };
      default:
        return {};
    }
  };

  const transform = getTransform();

  return (
    <TouchableOpacity
      onPressIn={() => !reduceMotion && setCurrentState('active')}
      onPressOut={() => !reduceMotion && setCurrentState('idle')}
      accessibilityLabel={alt}
      accessibilityRole="image"
    >
      <Animated.Image
        source={typeof src === 'string' ? { uri: src } : src}
        style={{
          width: size,
          height: size,
          transform: Object.values(transform),
        }}
        resizeMode="nearest" // Pixel-perfect scaling
      />
    </TouchableOpacity>
  );
};

export default PixelIcon;