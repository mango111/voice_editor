'use client';
import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function MobileWaveform({ audioUrl }: { audioUrl: string }) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  useEffect(() => {
    if (!waveformRef.current) return;

    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#00E5FF',
      progressColor: '#FFB800',
      height: 120,
      backgroundColor: '#0A0A0A',
      barWidth: 3,
      barGap: 2,
      responsive: true,
    });

    wavesurfer.current.load(audioUrl);

    return () => wavesurfer.current?.destroy();
  }, [audioUrl]);

  return (
    <div className="p-4">
      <div ref={waveformRef} className="rounded-lg overflow-hidden touch-none" />
      <div className="mt-4 flex justify-center gap-4">
        <button
          onClick={() => wavesurfer.current?.playPause()}
          className="w-16 h-16 rounded-full bg-[#00E5FF] flex items-center justify-center text-2xl"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
