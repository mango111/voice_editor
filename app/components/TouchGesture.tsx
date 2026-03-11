'use client';
import { useEffect, useRef } from 'react';

interface TouchGestureProps {
  onPinch?: (scale: number) => void;
  onSwipe?: (direction: 'left' | 'right') => void;
  children: React.ReactNode;
}

export default function TouchGesture({ onPinch, onSwipe, children }: TouchGestureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const touchStart = useRef({ x: 0, y: 0, distance: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStart.current.distance = Math.sqrt(dx * dx + dy * dy);
      } else {
        touchStart.current.x = e.touches[0].clientX;
        touchStart.current.y = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && onPinch) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const scale = distance / touchStart.current.distance;
        onPinch(scale);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.changedTouches.length === 1 && onSwipe) {
        const dx = e.changedTouches[0].clientX - touchStart.current.x;
        if (Math.abs(dx) > 50) {
          onSwipe(dx > 0 ? 'right' : 'left');
        }
      }
    };

    el.addEventListener('touchstart', handleTouchStart);
    el.addEventListener('touchmove', handleTouchMove);
    el.addEventListener('touchend', handleTouchEnd);

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onPinch, onSwipe]);

  return <div ref={ref}>{children}</div>;
}
