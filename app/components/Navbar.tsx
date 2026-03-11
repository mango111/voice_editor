'use client';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const { user, loading, signOut } = useAuth();

  if (loading) return null;

  return (
    <nav className="bg-slate-900/80 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          <span className="text-white">Audio</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Slicer</span>
        </h1>
        {user && (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-full border border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-sm font-bold">
                {user.email?.[0].toUpperCase()}
              </div>
              <span className="text-sm text-gray-300">{user.email}</span>
            </div>
            <button
              onClick={signOut}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              退出
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
