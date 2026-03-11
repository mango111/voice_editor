'use client';
import { useState } from 'react';

export default function AudioUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    try {
      const initRes = await fetch('/api/tasks/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, duration: 180 })
      });

      const { task_id, urls } = await initRes.json();

      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        setProgress(Math.round((e.loaded / e.total) * 100));
      };

      await new Promise((resolve, reject) => {
        xhr.open('PUT', urls.input_put);
        xhr.onload = () => resolve(xhr.response);
        xhr.onerror = reject;
        xhr.send(file);
      });

      window.location.href = `/tasks/${task_id}`;
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 shadow-2xl">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">上传音频文件</h2>
          
          <label className="block cursor-pointer group">
            <div className="border-2 border-dashed border-white/30 rounded-2xl p-12 text-center hover:border-purple-400 transition-all duration-300 group-hover:bg-white/5">
              {file ? (
                <div className="space-y-2">
                  <div className="text-4xl">🎵</div>
                  <p className="text-white font-medium">{file.name}</p>
                  <p className="text-gray-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-6xl">📁</div>
                  <p className="text-white font-medium">点击选择文件</p>
                  <p className="text-gray-400 text-sm">支持 MP3, WAV, FLAC 格式</p>
                </div>
              )}
            </div>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          {uploading && (
            <div className="mt-6">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-white mt-2">{progress}%</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 rounded-2xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:scale-[1.02]"
          >
            {uploading ? '上传中...' : '开始处理'}
          </button>
        </div>
      </div>
    </div>
  );
}
