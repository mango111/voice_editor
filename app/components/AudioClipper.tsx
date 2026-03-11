'use client';
import { useState } from 'react';

interface LyricSegment {
  text: string;
  start: number;
  end: number;
}

interface Props {
  taskId: string;
  lyricsData: LyricSegment[];
}

export default function AudioClipper({ taskId, lyricsData }: Props) {
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const toggle = (index: number) => {
    setSelected(prev => 
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleClip = async () => {
    if (selected.length === 0) return;
    setLoading(true);

    const segments = selected.map(i => ({
      index: i,
      start: lyricsData[i].start,
      end: lyricsData[i].end,
      text: lyricsData[i].text
    }));

    try {
      const res = await fetch(`/api/tasks/${taskId}/batch-clip`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          tracks: ['vocal', 'instrumental'],
          segments 
        })
      });

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clips_${taskId}.zip`;
      a.click();
    } catch (error) {
      console.error('裁切失败:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-bold mb-4">选择要下载的歌词片段</h3>
      <div className="space-y-2 mb-4">
        {lyricsData.map((lyric, i) => (
          <div
            key={i}
            onClick={() => toggle(i)}
            className={`cursor-pointer p-3 border rounded ${
              selected.includes(i) ? 'bg-blue-100 border-blue-500' : 'bg-white'
            }`}
          >
            {lyric.text}
            <span className="text-xs text-gray-500 ml-2">
              ({lyric.start.toFixed(1)}s - {lyric.end.toFixed(1)}s)
            </span>
          </div>
        ))}
      </div>
      <button
        onClick={handleClip}
        disabled={loading || selected.length === 0}
        className="bg-green-500 text-white px-6 py-2 rounded disabled:opacity-50"
      >
        {loading ? '生成中...' : '生成并下载'}
      </button>
    </div>
  );
}
