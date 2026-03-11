interface Marker {
  time: number;
  type: 'silence' | 'peak' | 'beat';
  color: string;
}

export function detectMarkers(audioBuffer: AudioBuffer): Marker[] {
  const markers: Marker[] = [];
  const data = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  
  // 检测静音段
  for (let i = 0; i < data.length; i += sampleRate) {
    const chunk = data.slice(i, i + sampleRate);
    const avg = chunk.reduce((sum, val) => sum + Math.abs(val), 0) / chunk.length;
    
    if (avg < 0.01) {
      markers.push({
        time: i / sampleRate,
        type: 'silence',
        color: '#666666'
      });
    }
  }
  
  // 检测峰值
  for (let i = 0; i < data.length; i += sampleRate * 0.1) {
    const chunk = data.slice(i, i + sampleRate * 0.1);
    const max = Math.max(...chunk.map(Math.abs));
    
    if (max > 0.8) {
      markers.push({
        time: i / sampleRate,
        type: 'peak',
        color: '#FF0088'
      });
    }
  }
  
  return markers;
}
