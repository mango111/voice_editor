import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const { taskId } = params;
    const { searchParams } = new URL(request.url);
    const trackType = searchParams.get('track') || 'vocal';

    // 从数据库获取音频 URL
    const audioUrl = await getR2Url(taskId, trackType);
    
    // 调用 Python 脚本生成 peaks
    const peaks = await generatePeaks(audioUrl);

    return NextResponse.json(peaks);
  } catch (error) {
    console.error('Generate peaks error:', error);
    return NextResponse.json({ error: 'Failed to generate peaks' }, { status: 500 });
  }
}

async function generatePeaks(audioUrl: string): Promise<number[]> {
  return new Promise((resolve, reject) => {
    const python = spawn('python3', [
      'scripts/generate_peaks.py',
      audioUrl
    ]);

    let output = '';
    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.on('close', (code) => {
      if (code === 0) {
        try {
          resolve(JSON.parse(output));
        } catch (e) {
          reject(new Error('Invalid peaks data'));
        }
      } else {
        reject(new Error('Python script failed'));
      }
    });
  });
}

async function getR2Url(taskId: string, track: string): Promise<string> {
  // TODO: 从数据库查询
  return `https://your-r2.com/${taskId}/${track}.wav`;
}
