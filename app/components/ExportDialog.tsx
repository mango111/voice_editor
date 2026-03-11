'use client';
import { useState } from 'react';

interface Props {
  onExport: (options: ExportOptions) => void;
}

interface ExportOptions {
  format: 'mp3' | 'wav' | 'aac' | 'flac';
  bitrate: 128 | 192 | 320;
  quality: 'standard' | 'high' | 'lossless';
}

export default function ExportDialog({ onExport }: Props) {
  const [format, setFormat] = useState<'mp3' | 'wav' | 'aac' | 'flac'>('mp3');
  const [bitrate, setBitrate] = useState<128 | 192 | 320>(192);

  const handleExport = () => {
    const quality = format === 'flac' || format === 'wav' ? 'lossless' : 
                    bitrate === 320 ? 'high' : 'standard';
    onExport({ format, bitrate, quality });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#0D1B2A] rounded-2xl p-6 w-96 border border-[#00E5FF]/20">
        <h3 className="text-xl font-bold text-[#00E5FF] mb-4">导出设置</h3>
        
        {/* 格式选择 */}
        <div className="mb-4">
          <label className="text-sm text-gray-400 mb-2 block">格式</label>
          <div className="grid grid-cols-4 gap-2">
            {(['mp3', 'wav', 'aac', 'flac'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`py-2 rounded-lg text-sm font-medium ${
                  format === f 
                    ? 'bg-[#00E5FF] text-black' 
                    : 'bg-[#00E5FF]/10 text-[#00E5FF] hover:bg-[#00E5FF]/20'
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* 比特率选择 */}
        {(format === 'mp3' || format === 'aac') && (
          <div className="mb-6">
            <label className="text-sm text-gray-400 mb-2 block">比特率</label>
            <div className="grid grid-cols-3 gap-2">
              {([128, 192, 320] as const).map(b => (
                <button
                  key={b}
                  onClick={() => setBitrate(b)}
                  className={`py-2 rounded-lg text-sm ${
                    bitrate === b 
                      ? 'bg-[#FFB800] text-black' 
                      : 'bg-[#FFB800]/10 text-[#FFB800] hover:bg-[#FFB800]/20'
                  }`}
                >
                  {b} kbps
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={handleExport}
          className="w-full py-3 bg-[#00E5FF] text-black rounded-lg font-medium hover:bg-[#00E5FF]/80"
        >
          开始导出
        </button>
      </div>
    </div>
  );
}
