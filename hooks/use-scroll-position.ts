// Хук для сохранения позиции скролла

import { useRef, useEffect } from 'react';
import type { FlatList } from 'react-native';

const scrollPositions = new Map<string, number>();

export function useScrollPosition(key: string) {
  const listRef = useRef<FlatList>(null);

  const savePosition = (offset: number) => {
    scrollPositions.set(key, offset);
  };

  const restorePosition = () => {
    const position = scrollPositions.get(key);
    if (position !== undefined && listRef.current) {
      setTimeout(() => {
        listRef.current?.scrollToOffset({ offset: position, animated: false });
      }, 100);
    }
  };

  useEffect(() => {
    return () => {
      // Сохраняем позицию при размонтировании
      // Позиция уже сохранена через onScroll
    };
  }, [key]);

  return {
    listRef,
    savePosition,
    restorePosition,
  };
}
