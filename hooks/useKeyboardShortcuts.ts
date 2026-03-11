'use client';
import { useEffect } from 'react';

interface Shortcut {
  key: string;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const shortcut = shortcuts.find(s => {
        if (s.key.includes('+')) {
          const [modifier, key] = s.key.split('+');
          return (
            ((modifier === 'cmd' && (e.metaKey || e.ctrlKey)) ||
             (modifier === 'shift' && e.shiftKey)) &&
            e.key.toLowerCase() === key.toLowerCase()
          );
        }
        return e.key === s.key;
      });

      if (shortcut) {
        e.preventDefault();
        shortcut.action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}

export function ShortcutTooltip({ shortcut }: { shortcut: string }) {
  return (
    <span className="ml-2 text-xs text-gray-400 font-mono">
      {shortcut}
    </span>
  );
}
