'use client';
import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';

interface LyricSegment {
  text: string;
  start: number;
  end: number;
}

interface Props {
  audioUrl: string;
  peaksUrl?: string;
  lyricsData: LyricSegment[];
  onClipRequest: (segments: number[]) => void;
}

export default function AudioEditor({ audioUrl, peaksUrl, lyricsData, onClipRequest }: Props) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const lyricRefs = useRef<(HTMLDivElement | null)[]>([]);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);

  useEffect(() => {
    if (!waveformRef.current) return;

    const regions = RegionsPlugin.create();
    
    wavesurfer.current = WaveSurfer.create({
      container: waveformRef.current,
      waveColor: '#D1D5DB',
      progressColor: '#3B82F6',
      cursorColor: '#EF4444',
      barWidth: 2,
      height: 100,
      plugins: [regions],
    });

    // 如果有 peaks 数据，先加载 peaks 实现秒开
    if (peaksUrl) {
      fetch(peaksUrl)
        .then(res => res.json())
        .then(peaks => {
          wavesurfer.current?.load(audioUrl, [peaks]);
        });
    } else {
      wavesurfer.current.load(audioUrl);
    }

    wavesurfer.current.on('ready', () => {
      lyricsData.forEach((lyric, i) => {
        regions.addRegion({
          start: lyric.start,
          end: lyric.end,
          color: 'rgba(59, 130, 246, 0.2)',
          drag: false,
          resize: false,
        });
      });
    });

    // 高频更新：直接操作 DOM
    wavesurfer.current.on('audioprocess', (time) => {
      const activeIndex = lyricsData.findIndex(
        (l) => time >= l.start && time <= l.end
      );

      if (activeIndex !== -1) {
        lyricRefs.current.forEach((el) => {
          el?.classList.remove('text-blue-600', 'font-bold');
        });
        
        const activeEl = lyricRefs.current[activeIndex];
        if (activeEl) {
          activeEl.classList.add('text-blue-600', 'font-bold');
          activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    });

    wavesurfer.current.on('play', () => setIsPlaying(true));
    wavesurfer.current.on('pause', () => setIsPlaying(false));

    return () => wavesurfer.current?.destroy();
  }, [audioUrl, lyricsData]);

  const togglePlay = () => {
    wavesurfer.current?.playPause();
  };

  const jumpTo = (time: number) => {
    wavesurfer.current?.setTime(time);
    wavesurfer.current?.play();
  };

  const toggleSelect = (index: number) => {
    setSelected(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50">
      {/* 波形区 */}
      <div className="w-full md:w-2/3 p-6">
        <div ref={waveformRef} className="mb-4" />
        <button
          onClick={togglePlay}
          className="bg-blue-500 text-white px-6 py-2 rounded"
        >
          {isPlaying ? '暂停' : '播放'}
        </button>
      </div>

      {/* 歌词区 */}
      <div className="w-full md:w-1/3 p-6 overflow-y-auto">
        <h3 className="text-lg font-bold mb-4">歌词</h3>
        {lyricsData.map((lyric, i) => (
          <div
            key={i}
            ref={(el) => (lyricRefs.current[i] = el)}
            onClick={() => {
              jumpTo(lyric.start);
              toggleSelect(i);
            }}
            className={`p-3 mb-2 rounded cursor-pointer transition ${
              selected.includes(i) ? 'bg-blue-100 border-2 border-blue-500' : 'bg-white'
            }`}
          >
            {lyric.text}
            <span className="text-xs text-gray-500 ml-2">
              {lyric.start.toFixed(1)}s
            </span>
          </div>
        ))}
        
        {selected.length > 0 && (
          <button
            onClick={() => onClipRequest(selected)}
            className="fixed bottom-6 right-6 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg"
          >
            下载选中片段 ({selected.length})
          </button>
        )}
      </div>
    </div>
  );
}

