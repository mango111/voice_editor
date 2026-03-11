'use client';
import { useState } from 'react';

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-[#0A0A0A]">
      {/* 移动端顶栏 */}
      <div className="h-14 bg-[#0D1B2A] border-b border-[#00E5FF]/20 flex items-center justify-between px-4 md:hidden">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-[#00E5FF] text-2xl"
        >
          ☰
        </button>
        <h1 className="text-lg font-bold text-[#00E5FF]">AudioSlicer</h1>
        <button className="text-[#00E5FF] text-xl">⋮</button>
      </div>

      {/* 侧边菜单 */}
      {menuOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 md:hidden" onClick={() => setMenuOpen(false)}>
          <div className="w-64 h-full bg-[#0D1B2A] p-4" onClick={e => e.stopPropagation()}>
            <div className="space-y-4">
              <button className="w-full text-left text-[#00E5FF] py-2">我的项目</button>
              <button className="w-full text-left text-[#00E5FF] py-2">设置</button>
              <button className="w-full text-left text-[#00E5FF] py-2">帮助</button>
            </div>
          </div>
        </div>
      )}

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
