import React, { useRef } from 'react';
import { Animated, PanResponder, Platform, Text, View } from 'react-native';

/** Drag a card to the right to confirm an action (used to mark an activity done). */
export function SwipeRow({ children, onSwipe, label, color = '#95f888', radius = 24 }: {
  children: React.ReactNode; onSwipe: () => void; label: string; color?: string; radius?: number;
}) {
  const x = useRef(new Animated.Value(0)).current;
  const width = useRef(320);
  const cb = useRef(onSwipe);
  cb.current = onSwipe;

  const pan = useRef(PanResponder.create({
    // Take over only for a clearly horizontal drag, so vertical scrolling still works.
    onMoveShouldSetPanResponder: (_, g) => g.dx > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6,
    onPanResponderMove: (_, g) => x.setValue(Math.max(0, g.dx)),
    onPanResponderRelease: (_, g) => {
      if (g.dx > Math.min(110, width.current * 0.32)) {
        Animated.timing(x, { toValue: width.current + 40, duration: 180, useNativeDriver: false })
          .start(() => { cb.current(); x.setValue(0); });
      } else {
        Animated.spring(x, { toValue: 0, useNativeDriver: false, bounciness: 6 }).start();
      }
    },
    onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(),
  })).current;

  return (
    <View
      onLayout={(e) => { width.current = e.nativeEvent.layout.width; }}
      style={{ borderRadius: radius, overflow: 'hidden', backgroundColor: color }}
    >
      <View style={{ position: 'absolute', left: 22, top: 0, bottom: 0, justifyContent: 'center' }} pointerEvents="none">
        <Text style={{ color: '#19191d', fontWeight: '800', fontSize: 15 }}>✓  {label}</Text>
      </View>
      <Animated.View
        {...pan.panHandlers}
        style={[{ transform: [{ translateX: x }] }, Platform.OS === 'web' ? ({ touchAction: 'pan-y' } as object) : null]}
      >
        {children}
      </Animated.View>
    </View>
  );
}
