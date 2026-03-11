'use client';
import { useState, useEffect } from 'react';

const shortcuts = [
  { key: 'Space', action: '播放/暂停' },
  { key: 'I', action: '设置入点' },
  { key: 'O', action: '设置出点' },
  { key: 'Cmd+E', action: '导出' },
  { key: 'Cmd+Z', action: '撤销' },
  { key: '?', action: '显示快捷键' },
];

export default function ShortcutGuide() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '?') {
        e.preventDefault();
        setIsOpen(!isOpen);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setIsOpen(false)}>
      <div className="bg-[#0D1B2A] rounded-2xl p-6 w-96 border border-[#00E5FF]/20" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold text-[#00E5FF] mb-4">快捷键</h3>
        <div className="space-y-2">
          {shortcuts.map(s => (
            <div key={s.key} className="flex justify-between items-center py-2">
              <span className="text-gray-400">{s.action}</span>
              <kbd className="px-3 py-1 bg-[#00E5FF]/10 text-[#00E5FF] rounded font-mono text-sm">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
