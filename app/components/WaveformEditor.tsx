'use client';
import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';

interface Props {
  audioUrl: string;
  peaksUrl?: string;
  lyricsData: any[];
  onClipRequest: (segments: number[]) => void;
}

export default function WaveformEditor({ audioUrl, peaksUrl, lyricsData, onClipRequest }: Props) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!waveformRef.current) return;

    const regions = RegionsPlugin.create();
    
    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#00E5FF',
      progressColor: '#FFB800',
      cursorColor: '#00FF88',
      barWidth: 2,
      height: 128,
      plugins: [regions],
      backgroundColor: '#0A0A0A',
    });

    if (peaksUrl) {
      fetch(peaksUrl).then(res => res.json()).then(peaks => {
        wavesurfer.current?.load(audioUrl, [peaks]);
      });
    } else {
      wavesurfer.current.load(audioUrl);
    }

    wavesurfer.current.on('ready', () => {
      setDuration(wavesurfer.current!.getDuration());
    });

    wavesurfer.current.on('audioprocess', (time) => {
      setCurrentTime(time);
    });

    wavesurfer.current.on('play', () => setIsPlaying(true));
    wavesurfer.current.on('pause', () => setIsPlaying(false));

    return () => wavesurfer.current?.destroy();
  }, [audioUrl, peaksUrl]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  };

  return (
    <div className="h-screen bg-[#0A0A0A] flex flex-col">
      {/* 顶栏 */}
      <div className="h-16 bg-[#0D1B2A] border-b border-[#00E5FF]/20 flex items-center justify-between px-6">
        <h1 className="text-xl font-bold text-[#00E5FF]">AudioSlicer Pro</h1>
        <button className="px-6 py-2 bg-[#00E5FF] text-black rounded-lg font-medium hover:bg-[#00E5FF]/80">
          导出
        </button>
      </div>

      <div className="flex-1 flex">
        {/* 左侧工具栏 */}
        <div className="w-16 bg-[#0D1B2A] border-r border-[#00E5FF]/20 flex flex-col items-center py-4 gap-4">
          <button className="w-10 h-10 rounded-lg bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">
            ✂️
          </button>
          <button className="w-10 h-10 rounded-lg bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">
            📍
          </button>
        </div>

        {/* 主编辑区 */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 p-6">
            <div ref={waveformRef} className="rounded-lg overflow-hidden" />
          </div>

          {/* 底部播放控制 */}
          <div className="h-20 bg-[#0D1B2A] border-t border-[#00E5FF]/20 flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => wavesurfer.current?.playPause()}
                className="w-12 h-12 rounded-full bg-[#00E5FF] hover:bg-[#00E5FF]/80 flex items-center justify-center text-black text-xl"
              >
                {isPlaying ? '⏸' : '▶'}
              </button>
              <div className="text-[#00E5FF] font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

