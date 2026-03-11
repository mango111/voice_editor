import numpy as np
import json
import sys

def generate_peaks(wav_path: str, target_peaks: int = 1000) -> list:
    """生成波形峰值数据"""
    try:
        import torchaudio
        
        # 读取音频
        waveform, sample_rate = torchaudio.load(wav_path)
        
        # 转单声道
        if waveform.shape[0] > 1:
            mono = waveform.mean(dim=0).numpy()
        else:
            mono = waveform.squeeze().numpy()
        
        # 分块降采样
        total = len(mono)
        chunk_size = total // target_peaks
        
        if chunk_size == 0:
            return []
        
        truncated = chunk_size * target_peaks
        reshaped = mono[:truncated].reshape(target_peaks, chunk_size)
        
        # 提取每块的最大绝对值
        peaks = np.max(np.abs(reshaped), axis=1)
        
        # 归一化到 [-1, 1]
        max_val = np.max(peaks)
        if max_val > 0:
            peaks = peaks / max_val
        
        # 精度压缩：保留 2 位小数，减小 JSON 体积
        return [round(float(p), 2) for p in peaks]
    
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        return []

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python generate_peaks.py <audio_file>")
        sys.exit(1)
    
    peaks = generate_peaks(sys.argv[1])
    print(json.dumps(peaks))
