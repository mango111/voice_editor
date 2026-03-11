'use client';
import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface Props {
  vocalUrl: string;
  instrumentalUrl: string;
}

export default function DualTrackEditor({ vocalUrl, instrumentalUrl }: Props) {
  const vocalRef = useRef<HTMLDivElement>(null);
  const instrumentalRef = useRef<HTMLDivElement>(null);
  const vocalWave = useRef<WaveSurfer | null>(null);
  const instrumentalWave = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!vocalRef.current || !instrumentalRef.current) return;

    // 人声轨道
    vocalWave.current = WaveSurfer.create({
      container: vocalRef.current,
      waveColor: '#00E5FF',
      progressColor: '#00E5FF',
      height: 80,
      backgroundColor: '#0A0A0A',
    });
    vocalWave.current.load(vocalUrl);

    // 伴奏轨道
    instrumentalWave.current = WaveSurfer.create({
      container: instrumentalRef.current,
      waveColor: '#FFB800',
      progressColor: '#FFB800',
      height: 80,
      backgroundColor: '#0A0A0A',
    });
    instrumentalWave.current.load(instrumentalUrl);

    return () => {
      vocalWave.current?.destroy();
      instrumentalWave.current?.destroy();
    };
  }, [vocalUrl, instrumentalUrl]);

  const togglePlay = () => {
    vocalWave.current?.playPause();
    instrumentalWave.current?.playPause();
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="space-y-4 p-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[#00E5FF] text-sm font-medium">人声</span>
        </div>
        <div ref={vocalRef} className="rounded-lg overflow-hidden" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[#FFB800] text-sm font-medium">伴奏</span>
        </div>
        <div ref={instrumentalRef} className="rounded-lg overflow-hidden" />
      </div>

      <button
        onClick={togglePlay}
        className="w-12 h-12 rounded-full bg-[#00E5FF] hover:bg-[#00E5FF]/80 flex items-center justify-center text-black text-xl"
      >
        {isPlaying ? '⏸' : '▶'}
      </button>
    </div>
  );
}
